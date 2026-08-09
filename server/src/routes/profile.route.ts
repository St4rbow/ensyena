import { Router } from "express";
import {
  clearProfileDetails,
  getProfile,
  updateProfile,
} from "../controllers/profile.controller.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { validate } from "../middleware/validate.js";
import { profileUpdateSchema } from "../lib/schemas.js";

export const profileRouter = Router();

profileRouter.use(requireAuth);
profileRouter.get("/", getProfile);
profileRouter.put("/", validate("body", profileUpdateSchema), updateProfile);
profileRouter.delete("/details", clearProfileDetails);
