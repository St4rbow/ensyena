import { Router } from "express";
import { accountSummary, deleteAccount } from "../controllers/account.controller.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { validate } from "../middleware/validate.js";
import { authLimiter } from "../middleware/rateLimiters.js";
import { deleteAccountSchema } from "../lib/schemas.js";

export const accountRouter = Router();

accountRouter.use(requireAuth);
accountRouter.get("/summary", accountSummary);
// Password-guarded, so it sits behind the same limiter as sign-in.
accountRouter.delete("/", authLimiter, validate("body", deleteAccountSchema), deleteAccount);
