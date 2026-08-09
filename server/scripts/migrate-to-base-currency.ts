/**
 * One-off migration for the switch to a single base currency.
 *
 * Before: each transaction carried its own currency and totals were kept apart.
 * After: every amount is stored in IDR and the client converts for display.
 *
 * Converts USD rows at the app's reference rate, then drops the field.
 * Safe to run more than once — rows without a currency are left alone.
 *
 * Run with: npm run migrate:currency -w server
 */
import mongoose from "mongoose";
import { env } from "../src/config/env.js";

const IDR_PER_USD = 16_000;

async function main() {
  await mongoose.connect(env.mongodbUri, { serverSelectionTimeoutMS: 5_000 });
  const transactions = mongoose.connection.collection("transactions");

  const usdCount = await transactions.countDocuments({ currency: "USD" });
  if (usdCount > 0) {
    await transactions.updateMany({ currency: "USD" }, [
      {
        $set: {
          amount: { $round: [{ $multiply: ["$amount", IDR_PER_USD] }, 0] },
        },
      },
    ]);
  }

  const cleared = await transactions.updateMany(
    { currency: { $exists: true } },
    { $unset: { currency: "" } }
  );

  console.log(
    `[migrate] converted ${usdCount} USD rows at Rp${IDR_PER_USD.toLocaleString("id-ID")}/US$1, ` +
      `cleared the currency field on ${cleared.modifiedCount} rows`
  );

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("[migrate] failed", err);
  process.exitCode = 1;
});
