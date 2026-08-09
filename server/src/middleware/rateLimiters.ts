import rateLimit from "express-rate-limit";
import { env } from "../config/env.js";

const skipInTests = () => env.nodeEnv === "test";

export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: skipInTests,
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: skipInTests,
  message: { error: "Too many attempts, try again later" },
});
