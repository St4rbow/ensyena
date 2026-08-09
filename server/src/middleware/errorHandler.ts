import type { ErrorRequestHandler } from "express";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err && typeof err === "object" && "code" in err && err.code === 11000) {
    res.status(409).json({ error: "This value already exists" });
    return;
  }
  console.error("[error]", err);
  res.status(500).json({ error: "Internal server error" });
};
