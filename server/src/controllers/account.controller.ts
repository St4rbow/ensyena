import type { RequestHandler } from "express";
import bcrypt from "bcryptjs";
import { User } from "../models/user.model.js";
import { Category } from "../models/category.model.js";
import { Transaction } from "../models/transaction.model.js";
import { AUTH_COOKIE, cookieOptions } from "../lib/auth.js";

/** What the reader is about to lose, so the UI can say it in plain numbers. */
export const accountSummary: RequestHandler = async (req, res) => {
  const [transactions, categories] = await Promise.all([
    Transaction.countDocuments({ userId: req.userId }),
    Category.countDocuments({ userId: req.userId }),
  ]);
  res.json({ transactions, categories });
};

/** Removes the account and everything belonging to it. There is no undo. */
export const deleteAccount: RequestHandler = async (req, res) => {
  const { password } = req.body as { password: string };

  const user = await User.findById(req.userId).select("passwordHash");
  if (!user) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) {
    res.status(401).json({ error: "That password is incorrect" });
    return;
  }

  await Promise.all([
    Transaction.deleteMany({ userId: req.userId }),
    Category.deleteMany({ userId: req.userId }),
  ]);
  await User.findByIdAndDelete(req.userId);

  res.clearCookie(AUTH_COOKIE, { path: cookieOptions.path });
  res.status(204).end();
};
