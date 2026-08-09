import { Router } from "express";
import {
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
} from "../controllers/category.controller.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { validate } from "../middleware/validate.js";
import { categoryCreateSchema, categoryUpdateSchema } from "../lib/schemas.js";

export const categoryRouter = Router();

categoryRouter.use(requireAuth);
categoryRouter.get("/", listCategories);
categoryRouter.post("/", validate("body", categoryCreateSchema), createCategory);
categoryRouter.put("/:id", validate("body", categoryUpdateSchema), updateCategory);
categoryRouter.delete("/:id", deleteCategory);
