import { Schema, model } from "mongoose";

/** Amounts are stored in the base currency (IDR). Display currency is a client
 *  concern — the API never converts. */
const transactionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, enum: ["income", "expense"], required: true },
    amount: { type: Number, required: true, min: 0.01 },
    categoryId: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    note: { type: String, trim: true, maxlength: 200 },
    date: { type: Date, required: true },
  },
  { timestamps: true }
);

transactionSchema.index({ userId: 1, date: -1 });

export const Transaction = model("Transaction", transactionSchema);
