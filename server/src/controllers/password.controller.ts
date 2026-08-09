import type { RequestHandler } from "express";
import bcrypt from "bcryptjs";
import { User } from "../models/user.model.js";
import {
  AUTH_COOKIE,
  cookieOptions,
  createResetToken,
  hashResetToken,
  signToken,
} from "../lib/auth.js";
import { sendMail } from "../lib/mailer.js";
import { env } from "../config/env.js";

const HASH_ROUNDS = 12;

/** Same reply whether or not the email is registered, so this endpoint cannot
 *  be used to discover who has an account. */
const FORGOT_REPLY = {
  message: "If that email has an account, a reset link is on its way.",
};

export const changePassword: RequestHandler = async (req, res) => {
  const { currentPassword, newPassword } = req.body as {
    currentPassword: string;
    newPassword: string;
  };

  const user = await User.findById(req.userId).select("passwordHash");
  if (!user) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }

  const matches = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!matches) {
    res.status(401).json({ error: "That password is incorrect" });
    return;
  }

  if (await bcrypt.compare(newPassword, user.passwordHash)) {
    res.status(400).json({ error: "Choose a password you are not already using" });
    return;
  }

  user.passwordHash = await bcrypt.hash(newPassword, HASH_ROUNDS);
  user.passwordChangedAt = new Date();
  user.resetTokenHash = undefined;
  user.resetTokenExpiresAt = undefined;
  await user.save();

  // Every other session is now invalid; keep this one signed in.
  res.cookie(AUTH_COOKIE, signToken(user._id.toString()), cookieOptions);
  res.status(204).end();
};

export const forgotPassword: RequestHandler = async (req, res) => {
  const { email } = req.body as { email: string };

  const user = await User.findOne({ email }).select("email name");
  if (!user) {
    res.json(FORGOT_REPLY);
    return;
  }

  const { token, hash, expiresAt } = createResetToken();
  user.set({ resetTokenHash: hash, resetTokenExpiresAt: expiresAt });
  await user.save();

  const link = `${env.appUrl}/reset-password?token=${token}`;
  try {
    await sendMail({
      to: user.email,
      subject: "Reset your Ensyena password",
      text:
        `Hi ${user.name},\n\n` +
        `Open this link within 30 minutes to choose a new password:\n${link}\n\n` +
        `If you did not ask for this, ignore this message — your password stays as it is.\n`,
    });
  } catch (err) {
    // A delivery failure must not change the reply: a different status here
    // would reveal which addresses have accounts.
    console.error(
      `[mail] Could not deliver the reset link. Check SMTP_URL — ` +
        `run \`npm run mail:check -w server\` to test the connection.\n`,
      err
    );
  }

  res.json(FORGOT_REPLY);
};

export const resetPassword: RequestHandler = async (req, res) => {
  const { token, password } = req.body as { token: string; password: string };

  const user = await User.findOne({
    resetTokenHash: hashResetToken(token),
    resetTokenExpiresAt: { $gt: new Date() },
  });

  if (!user) {
    res.status(400).json({ error: "This reset link has expired or was already used" });
    return;
  }

  user.passwordHash = await bcrypt.hash(password, HASH_ROUNDS);
  user.passwordChangedAt = new Date();
  // One use only.
  user.resetTokenHash = undefined;
  user.resetTokenExpiresAt = undefined;
  await user.save();

  // Whoever held the old sessions is signed out; sign in with the new password.
  res.clearCookie(AUTH_COOKIE, { path: cookieOptions.path });
  res.status(204).end();
};
