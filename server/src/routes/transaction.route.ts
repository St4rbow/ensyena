import { Router } from "express";
import {
  createTransaction,
  deleteTransaction,
  listTransactions,
  updateTransaction,
} from "../controllers/transaction.controller.js";
import {
  exportTransactions,
  importTransactions,
} from "../controllers/transactionIo.controller.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { validate } from "../middleware/validate.js";
import { receiveSpreadsheet, uploadErrorHandler } from "../middleware/uploadSpreadsheet.js";
import {
  transactionCreateSchema,
  transactionExportQuery,
  transactionListQuery,
  transactionUpdateSchema,
} from "../lib/schemas.js";

export const transactionRouter = Router();

transactionRouter.use(requireAuth);

// Declared before the parameterised routes so "export" is never read as an id.
transactionRouter.get("/export", validate("query", transactionExportQuery), exportTransactions);
transactionRouter.post("/import", receiveSpreadsheet, uploadErrorHandler, importTransactions);

transactionRouter.get("/", validate("query", transactionListQuery), listTransactions);
transactionRouter.post("/", validate("body", transactionCreateSchema), createTransaction);
transactionRouter.put("/:id", validate("body", transactionUpdateSchema), updateTransaction);
transactionRouter.delete("/:id", deleteTransaction);
