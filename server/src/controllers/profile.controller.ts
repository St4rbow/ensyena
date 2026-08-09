import type { RequestHandler } from "express";
import { User } from "../models/user.model.js";

/** Fields the Profile page owns beyond the account basics. */
const DETAIL_FIELDS = ["phone", "occupation", "location", "birthDate", "bio"] as const;

const PROJECTION = `email name ${DETAIL_FIELDS.join(" ")} createdAt`;

export const getProfile: RequestHandler = async (req, res) => {
  const user = await User.findById(req.userId).select(PROJECTION).lean();
  if (!user) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  res.json({ ...user, id: user._id });
};

export const updateProfile: RequestHandler = async (req, res) => {
  const body = req.body as Record<string, unknown> & { name: string; email: string };

  const taken = await User.findOne({ email: body.email, _id: { $ne: req.userId } }).lean();
  if (taken) {
    res.status(409).json({ error: "Another account already uses this email" });
    return;
  }

  const $set: Record<string, unknown> = { name: body.name, email: body.email };
  const $unset: Record<string, ""> = {};
  for (const field of DETAIL_FIELDS) {
    const value = body[field];
    if (value === undefined || value === "") $unset[field] = "";
    else $set[field] = value;
  }

  const user = await User.findByIdAndUpdate(
    req.userId,
    { $set, ...(Object.keys($unset).length ? { $unset } : {}) },
    { returnDocument: "after", runValidators: true }
  )
    .select(PROJECTION)
    .lean();

  if (!user) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  res.json({ ...user, id: user._id });
};

/** Clears the optional identity details. The account, its categories, and its
 *  transactions are untouched — name and email keep the account usable. */
export const clearProfileDetails: RequestHandler = async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.userId,
    { $unset: Object.fromEntries(DETAIL_FIELDS.map((f) => [f, ""])) },
    { returnDocument: "after" }
  )
    .select(PROJECTION)
    .lean();

  if (!user) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  res.json({ ...user, id: user._id });
};
