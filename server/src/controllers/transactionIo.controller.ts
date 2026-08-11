import type { RequestHandler } from "express";
import { Types } from "mongoose";
import { Transaction } from "../models/transaction.model.js";
import { Category } from "../models/category.model.js";
import { transactionFilter } from "./transaction.controller.js";
import { buildWorkbook, readWorkbook, type SheetRow } from "../lib/spreadsheet.js";
import type { TransactionExportQuery } from "../lib/schemas.js";

const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

export const exportTransactions: RequestHandler = async (req, res) => {
  const q = res.locals.query as TransactionExportQuery;

  const items = await Transaction.find(transactionFilter(req.userId!, q))
    .sort({ date: 1, _id: 1 })
    .populate<{ categoryId: { name: string } | null }>("categoryId", "name")
    .lean();

  const workbook = await buildWorkbook(
    items.map((item) => ({
      date: item.date,
      type: item.type,
      category: item.categoryId?.name ?? "Uncategorized",
      note: item.note ?? "",
      amount: item.amount,
    }))
  );

  const stamp = new Date().toISOString().slice(0, 10);
  res.setHeader("Content-Type", XLSX_MIME);
  res.setHeader("Content-Disposition", `attachment; filename="ensyena-transactions-${stamp}.xlsx"`);
  res.send(workbook);
};

const categoryKey = (name: string, type: string) => `${type}:${name.trim().toLowerCase()}`;

export const importTransactions: RequestHandler = async (req, res) => {
  const file = req.file;
  if (!file) {
    res.status(400).json({ error: "Attach an .xlsx file to import" });
    return;
  }

  const { rows, problems } = await readWorkbook(file.buffer);

  // Nothing is written until the whole file is known to be sound.
  if (problems.length > 0) {
    res.status(422).json({
      error: "This file was not imported because some rows need fixing",
      problems,
    });
    return;
  }
  if (rows.length === 0) {
    res.status(422).json({ error: "That file has no transactions in it", problems: [] });
    return;
  }

  const userId = new Types.ObjectId(req.userId);
  const existing = await Category.find({ userId }).select("name type").lean();
  const byKey = new Map(existing.map((c) => [categoryKey(c.name, c.type), c._id]));

  const missing = new Map<string, SheetRow>();
  for (const row of rows) {
    const key = categoryKey(row.category, row.type);
    if (!byKey.has(key) && !missing.has(key)) missing.set(key, row);
  }

  // Ids are minted up front so a failed write can be undone precisely.
  const newCategories = [...missing.values()].map((row) => ({
    _id: new Types.ObjectId(),
    userId,
    name: row.category.trim(),
    type: row.type,
  }));
  const newTransactionIds = rows.map(() => new Types.ObjectId());

  try {
    if (newCategories.length > 0) {
      await Category.insertMany(newCategories);
      for (const category of newCategories) {
        byKey.set(categoryKey(category.name, category.type), category._id);
      }
    }

    await Transaction.insertMany(
      rows.map((row, index) => ({
        _id: newTransactionIds[index],
        userId,
        type: row.type,
        amount: row.amount,
        categoryId: byKey.get(categoryKey(row.category, row.type)),
        note: row.note || undefined,
        date: row.date,
      }))
    );
  } catch (err) {
    // This database runs standalone, so there are no multi-document transactions
    // to roll back. Undo what this import created rather than leave it behind.
    await Promise.all([
      Transaction.deleteMany({ _id: { $in: newTransactionIds } }),
      Category.deleteMany({ _id: { $in: newCategories.map((c) => c._id) } }),
    ]);
    throw err;
  }

  res.status(201).json({
    imported: rows.length,
    categoriesCreated: newCategories.map((c) => c.name),
  });
};
