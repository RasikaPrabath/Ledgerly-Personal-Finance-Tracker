import { queryOptions } from "@tanstack/react-query";
import {
  getDashboard,
  getProfile,
  listBudgets,
  listCategories,
  listRecurring,
  listTransactions,
} from "@/lib/finance.functions";
import { getSummaries } from "@/lib/ai.functions";
import type { z } from "zod";
import type { transactionFilters } from "@/lib/schemas";

export const profileQuery = () =>
  queryOptions({ queryKey: ["profile"], queryFn: () => getProfile() });

export const categoriesQuery = () =>
  queryOptions({ queryKey: ["categories"], queryFn: () => listCategories() });

export const dashboardQuery = (month: string) =>
  queryOptions({
    queryKey: ["dashboard", month],
    queryFn: () => getDashboard({ data: { month } }),
  });

export const transactionsQuery = (filters: z.input<typeof transactionFilters>) =>
  queryOptions({
    queryKey: ["transactions", filters],
    queryFn: () => listTransactions({ data: filters }),
  });

export const budgetsQuery = (month: string) =>
  queryOptions({ queryKey: ["budgets", month], queryFn: () => listBudgets({ data: { month } }) });

export const recurringQuery = () =>
  queryOptions({ queryKey: ["recurring"], queryFn: () => listRecurring() });

export const summariesQuery = () =>
  queryOptions({ queryKey: ["summaries"], queryFn: () => getSummaries() });
