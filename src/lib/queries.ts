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

const defaultQueryConfig = {
  staleTime: 1000 * 60 * 15, // 15 minutes in-memory cache
  gcTime: 1000 * 60 * 60, // 1 hour garbage collection
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  retry: 1,
  retryDelay: 1000,
};

export const profileQuery = () =>
  queryOptions({
    queryKey: ["profile"],
    queryFn: () => getProfile(),
    ...defaultQueryConfig,
  });

export const categoriesQuery = () =>
  queryOptions({
    queryKey: ["categories"],
    queryFn: () => listCategories(),
    ...defaultQueryConfig,
  });

export const dashboardQuery = (month: string) =>
  queryOptions({
    queryKey: ["dashboard", month],
    queryFn: () => getDashboard({ data: { month } }),
    ...defaultQueryConfig,
  });

export const transactionsQuery = (filters: z.input<typeof transactionFilters>) =>
  queryOptions({
    queryKey: ["transactions", filters],
    queryFn: () => listTransactions({ data: filters }),
    ...defaultQueryConfig,
  });

export const budgetsQuery = (month: string) =>
  queryOptions({
    queryKey: ["budgets", month],
    queryFn: () => listBudgets({ data: { month } }),
    ...defaultQueryConfig,
  });

export const recurringQuery = () =>
  queryOptions({
    queryKey: ["recurring"],
    queryFn: () => listRecurring(),
    ...defaultQueryConfig,
  });

export const summariesQuery = () =>
  queryOptions({
    queryKey: ["summaries"],
    queryFn: () => getSummaries(),
    ...defaultQueryConfig,
  });
