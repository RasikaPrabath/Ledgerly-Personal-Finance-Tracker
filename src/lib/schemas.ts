import { z } from "zod";

export const isoDate = z
  .string()
  .min(1, "Date is required")
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Please use YYYY-MM-DD date format")
  .refine((v) => {
    const timestamp = Date.parse(v);
    if (Number.isNaN(timestamp)) return false;
    const dateObj = new Date(v);
    return dateObj.toISOString().startsWith(v);
  }, "Please enter a valid date");

export const amount = z
  .number({
    invalid_type_error: "Please enter a valid numeric amount",
    required_error: "Amount is required",
  })
  .finite("Amount must be a valid number")
  .positive("Amount must be greater than 0")
  .max(1_000_000_000, "Amount cannot exceed 1,000,000,000");

export const txnType = z.enum(["income", "expense"], {
  errorMap: () => ({ message: "Transaction type must be income or expense" }),
});

export const recurFreq = z.enum(["weekly", "monthly", "yearly"], {
  errorMap: () => ({ message: "Frequency must be weekly, monthly or yearly" }),
});

export const transactionInput = z.object({
  type: txnType,
  amount,
  occurred_on: isoDate,
  category_id: z
    .string({ required_error: "Please select a category" })
    .min(1, "Please select a category")
    .uuid("Please select a valid category"),
  note: z
    .string()
    .trim()
    .max(300, "Note cannot exceed 300 characters")
    .optional()
    .nullable(),
});
export type TransactionInput = z.infer<typeof transactionInput>;

export const transactionUpdate = transactionInput.extend({
  id: z.string().uuid("Invalid transaction ID"),
});

export const transactionFilters = z.object({
  month: z.string().optional().nullable(),
  type: txnType.optional(),
  category_id: z.string().uuid("Invalid category ID").optional(),
  search: z.string().trim().max(120, "Search text too long").optional(),
  page: z.number().int().min(1).max(500).default(1),
  pageSize: z.number().int().min(5).max(1000).default(50),
});

export const categoryInput = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Category name is required")
    .max(40, "Category name cannot exceed 40 characters"),
  kind: txnType,
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Please select a valid hex color code (e.g. #22c55e)")
    .default("#64748b"),
});

export const budgetInput = z.object({
  category_id: z
    .string({ required_error: "Please select a category" })
    .min(1, "Please select a category")
    .uuid("Invalid category ID"),
  month: isoDate,
  limit_amount: amount,
});

export const recurringInput = z
  .object({
    label: z
      .string()
      .trim()
      .min(1, "Name is required")
      .max(60, "Name cannot exceed 60 characters"),
    type: txnType,
    amount,
    frequency: recurFreq,
    category_id: z.string().uuid("Invalid category ID").nullable().optional(),
    start_date: isoDate,
    end_date: isoDate.nullable().optional(),
    active: z.boolean().default(true),
  })
  .refine(
    (data) => {
      if (data.end_date && data.start_date) {
        return data.end_date >= data.start_date;
      }
      return true;
    },
    {
      message: "End date must be on or after start date",
      path: ["end_date"],
    },
  );

export const recurringUpdate = z
  .object({
    id: z.string().uuid("Invalid recurring rule ID"),
    label: z
      .string()
      .trim()
      .min(1, "Name is required")
      .max(60, "Name cannot exceed 60 characters"),
    type: txnType,
    amount,
    frequency: recurFreq,
    category_id: z.string().uuid("Invalid category ID").nullable().optional(),
    start_date: isoDate,
    end_date: isoDate.nullable().optional(),
    active: z.boolean().default(true),
  })
  .refine(
    (data) => {
      if (data.end_date && data.start_date) {
        return data.end_date >= data.start_date;
      }
      return true;
    },
    {
      message: "End date must be on or after start date",
      path: ["end_date"],
    },
  );

export const importRow = z.object({
  occurred_on: isoDate,
  amount,
  type: txnType,
  note: z.string().trim().max(300).optional().nullable(),
  category_name: z.string().trim().max(40).optional().nullable(),
});
export type ImportRow = z.infer<typeof importRow>;

export const importPayload = z.object({
  rows: z
    .array(importRow)
    .min(1, "Nothing to import")
    .max(2000, "Maximum 2000 rows allowed per import"),
});

export const profileInput = z.object({
  display_name: z
    .string()
    .trim()
    .max(60, "Display name cannot exceed 60 characters")
    .nullable()
    .optional(),
  currency: z
    .string()
    .trim()
    .min(2, "Currency code must be at least 2 characters")
    .max(5, "Currency code cannot exceed 5 characters"),
});

