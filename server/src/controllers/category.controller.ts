import type { RequestHandler } from "express";
import { isValidObjectId } from "mongoose";
import { Category } from "../models/category.model.js";
import { Transaction } from "../models/transaction.model.js";

export const listCategories: RequestHandler = async (req, res) => {
  const categories = await Category.find({ userId: req.userId })
    .sort({ type: 1, name: 1 })
    .select("name type")
    .lean();
  res.json({ items: categories });
};

export const createCategory: RequestHandler = async (req, res) => {
  const { name, type } = req.body as { name: string; type: "income" | "expense" };
  const category = await Category.create({ userId: req.userId, name, type });
  res.status(201).json({ id: category._id, name: category.name, type: category.type });
};

export const updateCategory: RequestHandler = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    res.status(404).json({ error: "Category not found" });
    return;
  }
  const { name } = req.body as { name: string };
  const category = await Category.findOneAndUpdate(
    { _id: id, userId: req.userId },
    { name },
    { returnDocument: "after" }
  );
  if (!category) {
    res.status(404).json({ error: "Category not found" });
    return;
  }
  res.json({ id: category._id, name: category.name, type: category.type });
};

export const deleteCategory: RequestHandler = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    res.status(404).json({ error: "Category not found" });
    return;
  }
  const inUse = await Transaction.exists({ categoryId: id, userId: req.userId });
  if (inUse) {
    res.status(409).json({ error: "Category is in use by transactions" });
    return;
  }
  const deleted = await Category.findOneAndDelete({ _id: id, userId: req.userId });
  if (!deleted) {
    res.status(404).json({ error: "Category not found" });
    return;
  }
  res.status(204).end();
};
