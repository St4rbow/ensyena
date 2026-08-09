import type { RequestHandler } from "express";
import { Types } from "mongoose";
import { Transaction } from "../models/transaction.model.js";
import type { ByCategoryQuery, SeriesQuery, SummaryQuery } from "../lib/schemas.js";

const DAY_MS = 24 * 60 * 60 * 1000;

function baseMatch(userId: string, q: { from?: Date; to?: Date }): Record<string, unknown> {
  const match: Record<string, unknown> = { userId: new Types.ObjectId(userId) };
  if (q.from || q.to) {
    match.date = {
      ...(q.from ? { $gte: q.from } : {}),
      ...(q.to ? { $lte: q.to } : {}),
    };
  }
  return match;
}

export const summary: RequestHandler = async (req, res) => {
  const q = res.locals.query as SummaryQuery;

  const grouped = await Transaction.aggregate<{
    _id: string;
    total: number;
    count: number;
  }>([
    { $match: baseMatch(req.userId!, q) },
    { $group: { _id: "$type", total: { $sum: "$amount" }, count: { $sum: 1 } } },
  ]);

  const income = grouped.find((g) => g._id === "income")?.total ?? 0;
  const expense = grouped.find((g) => g._id === "expense")?.total ?? 0;
  const count = grouped.reduce((acc, g) => acc + g.count, 0);

  res.json({ income, expense, net: income - expense, transactions: count });
};

const pad2 = {
  $cond: [
    { $lt: [{ $isoWeek: "$date" }, 10] },
    { $concat: ["0", { $toString: { $isoWeek: "$date" } }] },
    { $toString: { $isoWeek: "$date" } },
  ],
};

const BUCKETS: Record<SeriesQuery["granularity"], unknown> = {
  daily: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
  weekly: {
    $concat: [{ $toString: { $isoWeekYear: "$date" } }, "-W", pad2],
  },
  monthly: { $dateToString: { format: "%Y-%m", date: "$date" } },
};

const DEFAULT_RANGE_DAYS: Record<SeriesQuery["granularity"], number> = {
  daily: 30,
  weekly: 12 * 7,
  monthly: 365,
};

export const series: RequestHandler = async (req, res) => {
  const q = res.locals.query as SeriesQuery;
  const to = q.to ?? new Date();
  const from = q.from ?? new Date(to.getTime() - DEFAULT_RANGE_DAYS[q.granularity] * DAY_MS);

  const grouped = await Transaction.aggregate<{
    _id: { period: string; type: string };
    total: number;
  }>([
    { $match: baseMatch(req.userId!, { from, to }) },
    {
      $group: {
        _id: { period: BUCKETS[q.granularity], type: "$type" },
        total: { $sum: "$amount" },
      },
    },
  ]);

  const byPeriod = new Map<string, { period: string; income: number; expense: number }>();
  for (const g of grouped) {
    const entry = byPeriod.get(g._id.period) ?? {
      period: g._id.period,
      income: 0,
      expense: 0,
    };
    if (g._id.type === "income") entry.income = g.total;
    else entry.expense = g.total;
    byPeriod.set(g._id.period, entry);
  }

  const points = [...byPeriod.values()]
    .sort((a, b) => a.period.localeCompare(b.period))
    .map((p) => ({ ...p, net: p.income - p.expense }));

  res.json({ granularity: q.granularity, from, to, points });
};

export const byCategory: RequestHandler = async (req, res) => {
  const q = res.locals.query as ByCategoryQuery;

  const items = await Transaction.aggregate([
    { $match: { ...baseMatch(req.userId!, q), type: q.type } },
    { $group: { _id: "$categoryId", total: { $sum: "$amount" }, count: { $sum: 1 } } },
    {
      $lookup: {
        from: "categories",
        localField: "_id",
        foreignField: "_id",
        as: "category",
      },
    },
    {
      $project: {
        _id: 0,
        categoryId: "$_id",
        name: { $ifNull: [{ $first: "$category.name" }, "Unknown"] },
        total: 1,
        count: 1,
      },
    },
    { $sort: { total: -1 } },
  ]);

  res.json({ type: q.type, items });
};
