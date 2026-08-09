import { createHash, randomBytes } from "node:crypto";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export const AUTH_COOKIE = "ensyena_token";

const WEEK_SECONDS = 60 * 60 * 24 * 7;

export function signToken(userId: string): string {
  return jwt.sign({}, env.jwtSecret, { subject: userId, expiresIn: WEEK_SECONDS });
}

export interface TokenClaims {
  userId: string;
  /** Seconds since the epoch, as JWT records it. */
  issuedAt: number;
}

export function verifyToken(token: string): TokenClaims {
  const payload = jwt.verify(token, env.jwtSecret);
  if (typeof payload === "string" || !payload.sub || !payload.iat) {
    throw new Error("Invalid token payload");
  }
  return { userId: payload.sub, issuedAt: payload.iat };
}

/** `iat` is whole seconds, so a token minted in the same second as the change
 *  would otherwise look older than it is. */
const IAT_GRACE_MS = 1_000;

export function wasIssuedBeforePasswordChange(
  issuedAt: number,
  passwordChangedAt: Date | null | undefined
): boolean {
  if (!passwordChangedAt) return false;
  return issuedAt * 1000 + IAT_GRACE_MS < passwordChangedAt.getTime();
}

export const RESET_TOKEN_TTL_MS = 30 * 60 * 1000;

export function createResetToken(): { token: string; hash: string; expiresAt: Date } {
  const token = randomBytes(32).toString("hex");
  return {
    token,
    hash: hashResetToken(token),
    expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
  };
}

export function hashResetToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: env.nodeEnv === "production",
  maxAge: WEEK_SECONDS * 1000,
  path: "/",
} as const;
