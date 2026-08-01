import { z } from "zod";

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use a YYYY-MM-DD date")
  .refine((v) => !Number.isNaN(Date.parse(v)), "Invalid date");

const amount = z
  .number()
  .positive("Amount must be greater than zero")
  .max(1_000_000_000, "Amount is unrealistically large");

export const txnType = z.enum(["income", "expense"]);
export const recurFreq = z.enum(["weekly", "monthly", "yearly"]);

export const transactionInput = z.object({
  type: txnType,
  amount,
  occurred_on: isoDate,
  category_id: z.string().uuid().nullable().optional(),
  note: z.string().trim().max(300).optional().nullable(),
});
export type TransactionInput = z.infer<typeof transactionInput>;

export const transactionUpdate = transactionInput.extend({ id: z.string().uuid() });

export const transactionFilters = z.object({
  month: isoDate.optional(),
  type: txnType.optional(),
  category_id: z.string().uuid().optional(),
  search: z.string().trim().max(120).optional(),
  page: z.number().int().min(1).max(500).default(1),
  pageSize: z.number().int().min(5).max(100).default(20),
});

export const categoryInput = z.object({
  name: z.string().trim().min(1, "Name is required").max(40),
  kind: txnType,
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Pick a colour")
    .default("#64748b"),
});

export const budgetInput = z.object({
  category_id: z.string().uuid(),
  month: isoDate,
  limit_amount: amount,
});

export const recurringInput = z.object({
  label: z.string().trim().min(1, "Give it a name").max(60),
  type: txnType,
  amount,
  frequency: recurFreq,
  category_id: z.string().uuid().nullable().optional(),
  start_date: isoDate,
  end_date: isoDate.nullable().optional(),
  active: z.boolean().default(true),
});

export const recurringUpdate = recurringInput.extend({ id: z.string().uuid() });

export const importRow = z.object({
  occurred_on: isoDate,
  amount,
  type: txnType,
  note: z.string().trim().max(300).optional().nullable(),
  category_name: z.string().trim().max(40).optional().nullable(),
});
export type ImportRow = z.infer<typeof importRow>;

export const importPayload = z.object({
  rows: z.array(importRow).min(1, "Nothing to import").max(2000),
});

export const profileInput = z.object({
  display_name: z.string().trim().max(60).nullable().optional(),
  currency: z.string().trim().min(2).max(5),
});
