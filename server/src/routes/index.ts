import { Router } from "express";
import { healthRouter } from "./health.route.js";
import { authRouter } from "./auth.route.js";
import { profileRouter } from "./profile.route.js";
import { accountRouter } from "./account.route.js";
import { categoryRouter } from "./category.route.js";
import { transactionRouter } from "./transaction.route.js";
import { statsRouter } from "./stats.route.js";
import { rateRouter } from "./rate.route.js";

export const apiRouter = Router();

apiRouter.use("/health", healthRouter);
apiRouter.use("/rate", rateRouter);
apiRouter.use("/auth", authRouter);
apiRouter.use("/profile", profileRouter);
apiRouter.use("/account", accountRouter);
apiRouter.use("/categories", categoryRouter);
apiRouter.use("/transactions", transactionRouter);
apiRouter.use("/stats", statsRouter);
