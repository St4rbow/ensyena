import type { RequestHandler } from "express";
import { User } from "../models/user.model.js";
import { AUTH_COOKIE, verifyToken, wasIssuedBeforePasswordChange } from "../lib/auth.js";

export const requireAuth: RequestHandler = async (req, res, next) => {
  const token = (req.cookies as Record<string, string> | undefined)?.[AUTH_COOKIE];
  if (!token) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }

  let claims;
  try {
    claims = verifyToken(token);
  } catch {
    res.status(401).json({ error: "Session expired or invalid" });
    return;
  }

  // A deleted account or a password change must end the session immediately.
  const user = await User.findById(claims.userId).select("passwordChangedAt").lean();
  if (!user || wasIssuedBeforePasswordChange(claims.issuedAt, user.passwordChangedAt)) {
    res.status(401).json({ error: "Session expired or invalid" });
    return;
  }

  req.userId = claims.userId;
  next();
};
