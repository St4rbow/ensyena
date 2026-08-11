import type { RequestHandler } from "express";
import { isValidObjectId } from "mongoose";
import { Transaction } from "../models/transaction.model.js";
import { Category } from "../models/category.model.js";
import type { TransactionListQuery } from "../lib/schemas.js";

async function ownedCategoryMatchesType(
  userId: string,
  categoryId: string,
  type: string
): Promise<string | null> {
  const category = await Category.findOne({ _id: categoryId, userId }).lean();
  if (!category) return "Category not found";
  if (category.type !== type) return `Category "${category.name}" is not an ${type} category`;
  return null;
}

/** Shared by the list and the export, so a download always matches the screen. */
export function transactionFilter(
  userId: string,
  q: { type?: string; categoryId?: string; from?: Date; to?: Date }
): Record<string, unknown> {
  const filter: Record<string, unknown> = { userId };
  if (q.type) filter.type = q.type;
  if (q.categoryId) filter.categoryId = q.categoryId;
  if (q.from || q.to) {
    filter.date = {
      ...(q.from ? { $gte: q.from } : {}),
      ...(q.to ? { $lte: q.to } : {}),
    };
  }
  return filter;
}

export const listTransactions: RequestHandler = async (req, res) => {
  const q = res.locals.query as TransactionListQuery;
  const filter = transactionFilter(req.userId!, q);

  const [items, total] = await Promise.all([
    Transaction.find(filter)
      .sort({ date: -1, _id: -1 })
      .skip((q.page - 1) * q.limit)
      .limit(q.limit)
      .populate("categoryId", "name type")
      .lean(),
    Transaction.countDocuments(filter),
  ]);

  res.json({ items, page: q.page, limit: q.limit, total });
};

export const createTransaction: RequestHandler = async (req, res) => {
  const body = req.body as {
    type: "income" | "expense";
    amount: number;
    categoryId: string;
    note?: string;
    date: Date;
  };

  const problem = await ownedCategoryMatchesType(req.userId!, body.categoryId, body.type);
  if (problem) {
    res.status(400).json({ error: problem });
    return;
  }

  const transaction = await Transaction.create({ ...body, userId: req.userId });
  const populated = await transaction.populate("categoryId", "name type");
  res.status(201).json(populated.toObject());
};

export const updateTransaction: RequestHandler = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    res.status(404).json({ error: "Transaction not found" });
    return;
  }

  const transaction = await Transaction.findOne({ _id: id, userId: req.userId });
  if (!transaction) {
    res.status(404).json({ error: "Transaction not found" });
    return;
  }

  const patch = req.body as Partial<{
    type: "income" | "expense";
    amount: number;
    categoryId: string;
    note: string;
    date: Date;
  }>;

  const nextType = patch.type ?? transaction.type;
  const nextCategoryId = patch.categoryId ?? transaction.categoryId.toString();
  const problem = await ownedCategoryMatchesType(req.userId!, nextCategoryId, nextType);
  if (problem) {
    res.status(400).json({ error: problem });
    return;
  }

  transaction.set(patch);
  await transaction.save();
  const populated = await transaction.populate("categoryId", "name type");
  res.json(populated.toObject());
};

export const deleteTransaction: RequestHandler = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    res.status(404).json({ error: "Transaction not found" });
    return;
  }
  const deleted = await Transaction.findOneAndDelete({ _id: id, userId: req.userId });
  if (!deleted) {
    res.status(404).json({ error: "Transaction not found" });
    return;
  }
  res.status(204).end();
};
