import { Schema, model } from "mongoose";

const userSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },

    /** Sessions issued before this moment are refused, so changing or resetting
     *  the password signs every other device out. */
    passwordChangedAt: { type: Date },

    /** Only the hash of a reset token is stored; the raw token lives in the
     *  emailed link and nowhere else. */
    resetTokenHash: { type: String, index: true },
    resetTokenExpiresAt: { type: Date },

    // Optional identity details, managed on the Profile page.
    phone: { type: String, trim: true },
    occupation: { type: String, trim: true },
    location: { type: String, trim: true },
    birthDate: { type: Date },
    bio: { type: String, trim: true },
  },
  { timestamps: true }
);

export const User = model("User", userSchema);
