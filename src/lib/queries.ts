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

import { supabase } from "@/integrations/supabase/client";
import { monthStart, monthEnd } from "@/lib/dates";

const defaultQueryConfig = {
  staleTime: 1000 * 60 * 3, // 3 minutes
  retry: 3,
  retryDelay: (attemptIndex: number) => Math.min(1000 * 2 ** attemptIndex, 3000),
};

async function fetchTransactionsClient(filters: z.input<typeof transactionFilters>) {
  if (typeof window === "undefined") {
    return listTransactions({ data: filters });
  }
  try {
    let query = supabase
      .from("transactions")
      .select("id, type, amount, occurred_on, note, source, category_id, created_at", {
        count: "estimated",
      });

    if (filters.month && filters.month.trim()) {
      const mStart = monthStart(filters.month);
      query = query.gte("occurred_on", mStart).lte("occurred_on", monthEnd(mStart));
    }
    if (filters.type && filters.type !== "all") query = query.eq("type", filters.type);
    if (filters.category_id && filters.category_id !== "all")
      query = query.eq("category_id", filters.category_id);
    if (filters.search) query = query.ilike("note", `%${filters.search}%`);

    const page = filters.page ?? 1;
    const pageSize = filters.pageSize ?? 50;
    const from = (page - 1) * pageSize;

    const { data: rows, error, count } = await query
      .order("occurred_on", { ascending: false })
      .order("created_at", { ascending: false })
      .range(from, from + pageSize - 1);

    if (error) {
      return listTransactions({ data: filters });
    }

    return {
      rows: (rows ?? []).map((r) => ({ ...r, amount: Number(r.amount) })),
      total: count ?? rows?.length ?? 0,
      page,
      pageSize,
    };
  } catch {
    return listTransactions({ data: filters });
  }
}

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
    queryFn: () => fetchTransactionsClient(filters),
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
