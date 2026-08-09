import type { RequestHandler } from "express";
import bcrypt from "bcryptjs";
import { User } from "../models/user.model.js";
import { Category } from "../models/category.model.js";
import { AUTH_COOKIE, cookieOptions, signToken } from "../lib/auth.js";
import { DEFAULT_CATEGORIES } from "../lib/defaultCategories.js";

// Compared against when the email is unknown, so response time does not
// reveal whether an account exists.
const DUMMY_HASH = bcrypt.hashSync("timing-equalizer-placeholder", 12);

export const register: RequestHandler = async (req, res) => {
  const { email, name, password } = req.body as {
    email: string;
    name: string;
    password: string;
  };

  const existing = await User.findOne({ email }).lean();
  if (existing) {
    res.status(409).json({ error: "An account with this email already exists" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ email, name, passwordHash });
  await Category.insertMany(
    DEFAULT_CATEGORIES.map((c) => ({ ...c, userId: user._id }))
  );

  res.cookie(AUTH_COOKIE, signToken(user._id.toString()), cookieOptions);
  res.status(201).json({ id: user._id, email: user.email, name: user.name });
};

export const login: RequestHandler = async (req, res) => {
  const { email, password } = req.body as { email: string; password: string };

  const user = await User.findOne({ email });
  const matches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !matches) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  res.cookie(AUTH_COOKIE, signToken(user._id.toString()), cookieOptions);
  res.json({ id: user._id, email: user.email, name: user.name });
};

export const logout: RequestHandler = (_req, res) => {
  res.clearCookie(AUTH_COOKIE, { path: cookieOptions.path });
  res.status(204).end();
};

export const me: RequestHandler = async (req, res) => {
  const user = await User.findById(req.userId).select("email name").lean();
  if (!user) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  res.json({ id: user._id, email: user.email, name: user.name });
};
