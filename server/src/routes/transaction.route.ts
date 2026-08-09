import { Router } from "express";
import {
  createTransaction,
  deleteTransaction,
  listTransactions,
  updateTransaction,
} from "../controllers/transaction.controller.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { validate } from "../middleware/validate.js";
import {
  transactionCreateSchema,
  transactionListQuery,
  transactionUpdateSchema,
} from "../lib/schemas.js";

export const transactionRouter = Router();

transactionRouter.use(requireAuth);
transactionRouter.get("/", validate("query", transactionListQuery), listTransactions);
transactionRouter.post("/", validate("body", transactionCreateSchema), createTransaction);
transactionRouter.put("/:id", validate("body", transactionUpdateSchema), updateTransaction);
transactionRouter.delete("/:id", deleteTransaction);
