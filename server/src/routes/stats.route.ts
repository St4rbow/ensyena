import { Router } from "express";
import { byCategory, series, summary } from "../controllers/stats.controller.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { validate } from "../middleware/validate.js";
import { byCategoryQuery, seriesQuery, summaryQuery } from "../lib/schemas.js";

export const statsRouter = Router();

statsRouter.use(requireAuth);
statsRouter.get("/summary", validate("query", summaryQuery), summary);
statsRouter.get("/series", validate("query", seriesQuery), series);
statsRouter.get("/by-category", validate("query", byCategoryQuery), byCategory);
