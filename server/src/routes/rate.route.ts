import { Router } from "express";
import { getRate } from "../lib/exchangeRate.js";

export const rateRouter = Router();

// Public: an exchange rate is not user data, and the sign-in screen renders
// before a session exists.
rateRouter.get("/", async (_req, res) => {
  res.json(await getRate());
});
