import { afterAll, beforeAll } from "vitest";
import mongoose from "mongoose";
import { Category } from "../models/category.model.js";
import { User } from "../models/user.model.js";
import { Transaction } from "../models/transaction.model.js";

const TEST_URI = "mongodb://localhost:27017/ensyena_test";

beforeAll(async () => {
  await mongoose.connect(TEST_URI, { serverSelectionTimeoutMS: 3_000 });
  await mongoose.connection.dropDatabase();
  await Promise.all([User.init(), Category.init(), Transaction.init()]);
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});
