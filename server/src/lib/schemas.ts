import { z } from "zod";

export const TX_TYPES = ["income", "expense"] as const;

const amountSchema = z
  .number()
  .positive()
  .finite()
  .refine((v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6, {
    message: "Amount can have at most 2 decimal places",
  });

const objectIdSchema = z.string().regex(/^[a-f0-9]{24}$/i, "Invalid id");

export const registerSchema = z.object({
  email: z.email().max(120),
  name: z.string().trim().min(1).max(60),
  password: z.string().min(8).max(72),
});

export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

const newPasswordSchema = z.string().min(8).max(72);

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: newPasswordSchema,
});

export const forgotPasswordSchema = z.object({
  email: z.email().max(120),
});

export const resetPasswordSchema = z.object({
  token: z.string().regex(/^[a-f0-9]{64}$/i, "Invalid reset link"),
  password: newPasswordSchema,
});

/** Deleting an account is irreversible, so it re-checks the password. */
export const deleteAccountSchema = z.object({
  password: z.string().min(1),
});

const optionalText = (max: number) => z.string().trim().max(max).optional();

/** Every optional field is always sent; an empty string means "clear this". */
export const profileUpdateSchema = z.object({
  name: z.string().trim().min(1).max(60),
  email: z.email().max(120),
  phone: optionalText(30),
  occupation: optionalText(60),
  location: optionalText(60),
  bio: optionalText(300),
  birthDate: z.union([z.literal(""), z.coerce.date()]).optional(),
});

export const categoryCreateSchema = z.object({
  name: z.string().trim().min(1).max(40),
  type: z.enum(TX_TYPES),
});

export const categoryUpdateSchema = z.object({
  name: z.string().trim().min(1).max(40),
});

export const transactionCreateSchema = z.object({
  type: z.enum(TX_TYPES),
  amount: amountSchema,
  categoryId: objectIdSchema,
  note: z.string().trim().max(200).optional(),
  date: z.coerce.date(),
});

export const transactionUpdateSchema = transactionCreateSchema.partial();

/** The export takes the list's filters, minus its paging. */
export const transactionExportQuery = z.object({
  type: z.enum(TX_TYPES).optional(),
  categoryId: objectIdSchema.optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
});

export const transactionListQuery = z.object({
  type: z.enum(TX_TYPES).optional(),
  categoryId: objectIdSchema.optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

const statsBaseQuery = z.object({
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
});

export const summaryQuery = statsBaseQuery;

export const seriesQuery = statsBaseQuery.extend({
  granularity: z.enum(["daily", "weekly", "monthly"]).default("daily"),
});

export const byCategoryQuery = statsBaseQuery.extend({
  type: z.enum(TX_TYPES).default("expense"),
});

export type TransactionListQuery = z.infer<typeof transactionListQuery>;
export type TransactionExportQuery = z.infer<typeof transactionExportQuery>;
export type SummaryQuery = z.infer<typeof summaryQuery>;
export type SeriesQuery = z.infer<typeof seriesQuery>;
export type ByCategoryQuery = z.infer<typeof byCategoryQuery>;
