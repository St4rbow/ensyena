import { Router } from "express";
import { login, logout, me, register } from "../controllers/auth.controller.js";
import {
  changePassword,
  forgotPassword,
  resetPassword,
} from "../controllers/password.controller.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { authLimiter } from "../middleware/rateLimiters.js";
import { validate } from "../middleware/validate.js";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from "../lib/schemas.js";

export const authRouter = Router();

authRouter.post("/register", authLimiter, validate("body", registerSchema), register);
authRouter.post("/login", authLimiter, validate("body", loginSchema), login);
authRouter.post("/logout", requireAuth, logout);
authRouter.get("/me", requireAuth, me);

authRouter.post(
  "/change-password",
  requireAuth,
  authLimiter,
  validate("body", changePasswordSchema),
  changePassword
);
authRouter.post(
  "/forgot-password",
  authLimiter,
  validate("body", forgotPasswordSchema),
  forgotPassword
);
authRouter.post(
  "/reset-password",
  authLimiter,
  validate("body", resetPasswordSchema),
  resetPassword
);
