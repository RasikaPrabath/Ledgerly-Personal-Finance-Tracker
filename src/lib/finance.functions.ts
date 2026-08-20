import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  budgetInput,
  categoryInput,
  importPayload,
  profileInput,
  recurringInput,
  recurringUpdate,
  transactionFilters,
  transactionInput,
  transactionUpdate,
} from "@/lib/schemas";
import { z } from "zod";
import {
  addMonthsToMonth,
  advanceDate,
  currentMonth,
  getDaysInMonth,
  lastNMonths,
  monthEnd,
  monthStart,
  todayISO,
} from "@/lib/dates";

const monthArg = z.object({ month: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) });
const idArg = z.object({ id: z.string().uuid() });

/* ---------------------------------- setup --------------------------------- */

export const bootstrapUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ display_name: z.string().trim().max(60).nullable().optional() }).parse(d ?? {}),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.rpc(
      "bootstrap_user",
      data.display_name ? { _display_name: data.display_name } : {},
    );
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const getProfile = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("profiles")
      .select("id, display_name, currency")
      .eq("id", context.userId)
      .maybeSingle();
    if (error) throw new Error(error.message);

    if (!data) {
      const claims = context.claims as any;
      let displayName =
        claims?.user_metadata?.["full_name"] || claims?.user_metadata?.["name"] || null;

      if (!displayName) {
        try {
          const {
            data: { user },
          } = await context.supabase.auth.getUser();
          displayName = user?.user_metadata?.["full_name"] || user?.user_metadata?.["name"] || null;
        } catch {
          // Ignore auth api fetch errors
        }
      }

      const { error: bootstrapError } = await context.supabase.rpc("bootstrap_user", {
        _display_name: displayName,
      });
      if (bootstrapError) throw new Error(bootstrapError.message);

      const { data: newProfile, error: fetchError } = await context.supabase
        .from("profiles")
        .select("id, display_name, currency")
        .eq("id", context.userId)
        .single();
      if (fetchError) throw new Error(fetchError.message);
      return newProfile;
    }

    if (data && !data.display_name) {
      const claims = context.claims as any;
      let displayName =
        claims?.user_metadata?.["full_name"] || claims?.user_metadata?.["name"] || null;

      if (!displayName) {
        try {
          const {
            data: { user },
          } = await context.supabase.auth.getUser();
          displayName = user?.user_metadata?.["full_name"] || user?.user_metadata?.["name"] || null;
        } catch {
          // Ignore
        }
      }

      if (displayName) {
        const { error: updateError } = await context.supabase
          .from("profiles")
          .update({ display_name: displayName })
          .eq("id", context.userId);

        if (!updateError) {
          data.display_name = displayName;
        }
      }
    }

    return data;
  });

export const updateProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => profileInput.parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("profiles").upsert(
      {
        id: context.userId,
        display_name: data.display_name ?? null,
        currency: data.currency.toUpperCase(),
      },
      { onConflict: "id" },
    );
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/* -------------------------------- categories ------------------------------- */

export const listCategories = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("categories")
      .select("id, name, kind, color")
      .order("kind")
      .order("name");
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const createCategory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => categoryInput.parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("categories")
      .insert({ ...data, user_id: context.userId });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteCategory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => idArg.parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("categories").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const updateCategory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        id: z.string().uuid(),
        name: z
          .string()
          .trim()
          .min(1, "Category name is required")
          .max(40, "Category name cannot exceed 40 characters"),
        kind: z.enum(["income", "expense"]),
        color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Please select a valid hex color code"),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("categories")
      .update({ name: data.name, kind: data.kind, color: data.color })
      .eq("id", data.id)
      .eq("user_id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/* ------------------------------- transactions ----------------------------- */

export const listTransactions = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => {
    const raw =
      d && typeof d === "object" && "data" in d && (d as Record<string, unknown>)["data"]
        ? (d as Record<string, unknown>)["data"]
        : d;
    return transactionFilters.parse(raw ?? {});
  })
  .handler(async ({ data, context }) => {
    try {
      let query = context.supabase
        .from("transactions")
        .select("id, type, amount, occurred_on, note, source, category_id, created_at", {
          count: "planned",
        })
        .eq("user_id", context.userId);

      if (data.month && data.month.trim()) {
        const mStart = monthStart(data.month);
        query = query.gte("occurred_on", mStart).lte("occurred_on", monthEnd(mStart));
      }
      if (data.type) query = query.eq("type", data.type);
      if (data.category_id) query = query.eq("category_id", data.category_id);
      if (data.search) query = query.ilike("note", `%${data.search}%`);

      const page = data.page ?? 1;
      const pageSize = data.pageSize ?? 50;
      const from = (page - 1) * pageSize;

      const {
        data: rows,
        error,
        count,
      } = await query
        .order("occurred_on", { ascending: false })
        .order("created_at", { ascending: false })
        .range(from, from + pageSize - 1);
      if (error) {
        console.error("[listTransactions] Supabase query error:", error);
        throw new Error(error.message);
      }

      return {
        rows: (rows ?? []).map((r) => ({ ...r, amount: Number(r.amount) })),
        total: count ?? 0,
        page,
        pageSize,
      };
    } catch (err) {
      console.error("[listTransactions] Exception:", err);
      throw err;
    }
  });

export const createTransaction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => transactionInput.parse(d))
  .handler(async ({ data, context }) => {
    const { data: inserted, error } = await context.supabase
      .from("transactions")
      .insert({
        user_id: context.userId,
        type: data.type,
        amount: data.amount,
        occurred_on: data.occurred_on,
        category_id: data.category_id ?? null,
        note: data.note ?? null,
        source: "manual",
      })
      .select("id, type, amount, occurred_on, note, source, category_id, created_at")
      .single();
    if (error) throw new Error(error.message);
    return { ok: true, item: inserted };
  });

export const createMultipleTransactions = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.array(transactionInput).parse(d))
  .handler(async ({ data, context }) => {
    const rows = data.map((item) => ({
      user_id: context.userId,
      type: item.type,
      amount: item.amount,
      occurred_on: item.occurred_on,
      category_id: item.category_id ?? null,
      note: item.note ?? null,
      source: "manual" as const,
    }));

    const { error } = await context.supabase.from("transactions").insert(rows);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const updateTransaction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => transactionUpdate.parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("transactions")
      .update({
        type: data.type,
        amount: data.amount,
        occurred_on: data.occurred_on,
        category_id: data.category_id ?? null,
        note: data.note ?? null,
      })
      .eq("id", data.id)
      .eq("user_id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteTransaction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => idArg.parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("transactions")
      .delete()
      .eq("id", data.id)
      .eq("user_id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/* --------------------------------- budgets -------------------------------- */

export const listBudgets = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => monthArg.parse(d))
  .handler(async ({ data, context }) => {
    const month = monthStart(data.month);
    const [budgets, spend] = await Promise.all([
      context.supabase
        .from("budgets")
        .select("id, category_id, month, limit_amount")
        .eq("month", month),
      context.supabase
        .from("transactions")
        .select("category_id, amount")
        .eq("type", "expense")
        .gte("occurred_on", month)
        .lte("occurred_on", monthEnd(month)),
    ]);
    if (budgets.error) throw new Error(budgets.error.message);
    if (spend.error) throw new Error(spend.error.message);

    const spent = new Map<string, number>();
    for (const row of spend.data ?? []) {
      if (!row.category_id) continue;
      spent.set(row.category_id, (spent.get(row.category_id) ?? 0) + Number(row.amount));
    }

    return (budgets.data ?? []).map((b) => ({
      id: b.id,
      category_id: b.category_id,
      month: b.month,
      limit_amount: Number(b.limit_amount),
      spent: spent.get(b.category_id) ?? 0,
    }));
  });

export const upsertBudget = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => budgetInput.parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("budgets").upsert(
      {
        user_id: context.userId,
        category_id: data.category_id,
        month: monthStart(data.month),
        limit_amount: data.limit_amount,
      },
      { onConflict: "user_id,category_id,month" },
    );
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteBudget = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => idArg.parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("budgets").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/* -------------------------------- recurring ------------------------------- */

export const listRecurring = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("recurring_rules")
      .select(
        "id, label, type, amount, frequency, category_id, start_date, end_date, next_run_on, active",
      )
      .order("next_run_on");
    if (error) throw new Error(error.message);
    return (data ?? []).map((r) => ({ ...r, amount: Number(r.amount) }));
  });

export const createRecurring = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => recurringInput.parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("recurring_rules").insert({
      user_id: context.userId,
      label: data.label,
      type: data.type,
      amount: data.amount,
      frequency: data.frequency,
      category_id: data.category_id ?? null,
      start_date: data.start_date,
      end_date: data.end_date ?? null,
      next_run_on: data.start_date,
      active: data.active,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const updateRecurring = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => recurringUpdate.parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("recurring_rules")
      .update({
        label: data.label,
        type: data.type,
        amount: data.amount,
        frequency: data.frequency,
        category_id: data.category_id ?? null,
        start_date: data.start_date,
        end_date: data.end_date ?? null,
        active: data.active,
      })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteRecurring = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => idArg.parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("recurring_rules").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** Turns every due occurrence of active rules (or upcoming bills within 7 days) into real transactions. */
export const materializeDueRecurring = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  .inputValidator((d: any) => {
    const raw = d?.data ?? d ?? {};
    return {
      includeUpcoming: Boolean(raw.includeUpcoming),
    };
  })
  .handler(async ({ data, context }) => {
    const today = todayISO();
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 7);
    const maxDate = data?.includeUpcoming ? futureDate.toISOString().slice(0, 10) : today;

    const { data: rules, error } = await context.supabase
      .from("recurring_rules")
      .select("id, type, amount, frequency, category_id, label, next_run_on, end_date, active")
      .eq("active", true)
      .lte("next_run_on", maxDate);

    if (error) throw new Error(error.message);
    if (!rules?.length) return { created: 0 };

    const inserts: Array<Record<string, unknown>> = [];
    const updates: Array<{ id: string; next_run_on: string; active: boolean }> = [];

    for (const rule of rules) {
      let cursor = rule.next_run_on;
      let guard = 0;
      let stillActive = true;
      const targetLimit = cursor > today ? cursor : today;

      while (cursor <= targetLimit && guard < 400) {
        if (rule.end_date && cursor > rule.end_date) {
          stillActive = false;
          break;
        }
        const actualOccurredOn = cursor > today ? today : cursor;
        inserts.push({
          user_id: context.userId,
          type: rule.type,
          amount: rule.amount,
          occurred_on: actualOccurredOn,
          category_id: rule.category_id,
          note: rule.label,
          source: "recurring",
          recurring_rule_id: rule.id,
          import_hash: `rec:${rule.id}:${cursor}`,
        });
        cursor = advanceDate(cursor, rule.frequency);
        guard += 1;
      }
      updates.push({ id: rule.id, next_run_on: cursor, active: stillActive });
    }

    let actualCreated = 0;
    if (inserts.length) {
      // Fetch existing import_hashes to avoid relying on ON CONFLICT (partial index
      // cannot be targeted by upsert — see transactions_import_hash_idx).
      const hashes = inserts.map((r) => r["import_hash"] as string);
      const { data: existing } = await context.supabase
        .from("transactions")
        .select("import_hash")
        .in("import_hash", hashes);
      const existingSet = new Set((existing ?? []).map((r) => r.import_hash));
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const newRows = (inserts as any[]).filter((r) => !existingSet.has(r["import_hash"]));
      if (newRows.length) {
        const { error: insertError } = await context.supabase.from("transactions").insert(newRows);
        if (insertError) throw new Error(insertError.message);
        actualCreated = newRows.length;
      }
    }
    for (const u of updates) {
      await context.supabase
        .from("recurring_rules")
        .update({ next_run_on: u.next_run_on, active: u.active })
        .eq("id", u.id);
    }
    return { created: actualCreated };
  });

export const payRecurringRule = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  .inputValidator((d: any) => {
    const raw = d?.data ?? d ?? {};
    if (!raw.ruleId) throw new Error("Missing ruleId");
    return {
      ruleId: String(raw.ruleId),
    };
  })
  .handler(async ({ data, context }) => {
    const today = todayISO();
    const { data: rule, error } = await context.supabase
      .from("recurring_rules")
      .select("id, type, amount, frequency, category_id, label, next_run_on, end_date, active")
      .eq("id", data.ruleId)
      .single();

    if (error || !rule) throw new Error("Recurring rule not found");

    const occurredOn = rule.next_run_on <= today ? rule.next_run_on : today;
    const importHash = `rec:${rule.id}:${occurredOn}:${Date.now()}`;

    const { error: insertError } = await context.supabase.from("transactions").insert({
      user_id: context.userId,
      type: rule.type,
      amount: rule.amount,
      occurred_on: occurredOn,
      category_id: rule.category_id,
      note: rule.label,
      source: "recurring",
      recurring_rule_id: rule.id,
      import_hash: importHash,
    });

    if (insertError) throw new Error(insertError.message);

    const nextRun = advanceDate(rule.next_run_on, rule.frequency);
    let stillActive = true;
    if (rule.end_date && nextRun > rule.end_date) {
      stillActive = false;
    }

    await context.supabase
      .from("recurring_rules")
      .update({ next_run_on: nextRun, active: stillActive })
      .eq("id", rule.id);

    return { ok: true, created: 1, next_run_on: nextRun };
  });

/* ------------------------------- csv import ------------------------------- */

export const importTransactions = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => importPayload.parse(d))
  .handler(async ({ data, context }) => {
    const { data: cats, error: catError } = await context.supabase
      .from("categories")
      .select("id, name");
    if (catError) throw new Error(catError.message);
    const byName = new Map((cats ?? []).map((c) => [c.name.toLowerCase(), c.id]));

    const rows = data.rows.map((r) => ({
      user_id: context.userId,
      type: r.type,
      amount: r.amount,
      occurred_on: r.occurred_on,
      note: r.note ?? null,
      category_id: r.category_name ? (byName.get(r.category_name.toLowerCase()) ?? null) : null,
      source: "csv" as const,
      import_hash: `csv:${r.occurred_on}:${r.type}:${r.amount}:${(r.note ?? "").slice(0, 60)}`,
    }));

    // Pre-filter duplicates instead of relying on ON CONFLICT (partial index
    // cannot be targeted by upsert — see transactions_import_hash_idx).
    const csvHashes = rows.map((r) => r.import_hash);
    const { data: existingRows } = await context.supabase
      .from("transactions")
      .select("import_hash")
      .in("import_hash", csvHashes);
    const existingHashSet = new Set((existingRows ?? []).map((r) => r.import_hash));
    const newRows = rows.filter((r) => !existingHashSet.has(r.import_hash));

    if (!newRows.length) return { created: 0, skipped: rows.length };

    const { data: inserted, error } = await context.supabase
      .from("transactions")
      .insert(newRows)
      .select("id");
    if (error) throw new Error(error.message);

    const created = inserted?.length ?? 0;
    return { created, skipped: rows.length - created };
  });

/* -------------------------------- dashboard ------------------------------- */

export const getDashboard = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => monthArg.partial().parse(d ?? {}))
  .handler(async ({ data, context }) => {
    const month = data.month ? monthStart(data.month) : currentMonth();
    const windowStart = addMonthsToMonth(month, -5);

    const [txns, cats, budgets] = await Promise.all([
      context.supabase
        .from("transactions")
        .select("id, type, amount, occurred_on, note, category_id, created_at")
        .gte("occurred_on", windowStart)
        .lte("occurred_on", monthEnd(month))
        .order("occurred_on", { ascending: false })
        .order("created_at", { ascending: false }),
      context.supabase.from("categories").select("id, name, kind, color"),
      context.supabase.from("budgets").select("id, category_id, limit_amount").eq("month", month),
    ]);
    if (txns.error) throw new Error(txns.error.message);
    if (cats.error) throw new Error(cats.error.message);
    if (budgets.error) throw new Error(budgets.error.message);

    const categories = cats.data ?? [];
    const catById = new Map(categories.map((c) => [c.id, c]));
    const all = (txns.data ?? []).map((t) => ({
      ...t,
      amount: Number(t.amount),
      occurred_on: String(t.occurred_on).slice(0, 10),
    }));
    const inMonth = all.filter((t) => t.occurred_on >= month && t.occurred_on <= monthEnd(month));

    const income = inMonth.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const expense = inMonth.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);

    const prevMonth = addMonthsToMonth(month, -1);
    const prevExpense = all
      .filter(
        (t) =>
          t.type === "expense" &&
          t.occurred_on >= prevMonth &&
          t.occurred_on <= monthEnd(prevMonth),
      )
      .reduce((s, t) => s + t.amount, 0);

    const byCategory = new Map<string, number>();
    for (const t of inMonth) {
      if (t.type !== "expense") continue;
      const key = t.category_id ?? "uncategorised";
      byCategory.set(key, (byCategory.get(key) ?? 0) + t.amount);
    }
    const breakdown = [...byCategory.entries()]
      .map(([id, total]) => ({
        id,
        name: catById.get(id)?.name ?? "Uncategorised",
        color: catById.get(id)?.color ?? "#94a3b8",
        total,
      }))
      .sort((a, b) => b.total - a.total);

    const trend = lastNMonths(6, month).map((m) => {
      const end = monthEnd(m);
      const slice = all.filter((t) => t.occurred_on >= m && t.occurred_on <= end);
      return {
        month: m,
        income: slice.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0),
        expense: slice.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0),
      };
    });

    const budgetProgress = (budgets.data ?? []).map((b) => ({
      id: b.id,
      category_id: b.category_id,
      name: catById.get(b.category_id)?.name ?? "Category",
      color: catById.get(b.category_id)?.color ?? "#94a3b8",
      limit_amount: Number(b.limit_amount),
      spent: byCategory.get(b.category_id) ?? 0,
    }));

    // Daily breakdown for every day of the selected month
    const endDateStr = monthEnd(month);
    const totalDaysInMonth = getDaysInMonth(month);
    const monthPrefix = month.substring(0, 7);

    const dailyMap = new Map<string, { income: number; expense: number }>();
    for (let d = 1; d <= totalDaysInMonth; d++) {
      const dayStr = `${monthPrefix}-${String(d).padStart(2, "0")}`;
      dailyMap.set(dayStr, { income: 0, expense: 0 });
    }

    for (const t of inMonth) {
      const entry = dailyMap.get(t.occurred_on);
      if (entry) {
        if (t.type === "income") entry.income += t.amount;
        if (t.type === "expense") entry.expense += t.amount;
      }
    }

    const dailyTrend = [...dailyMap.entries()].map(([dateStr, val]) => {
      const dayNum = Number(dateStr.split("-")[2]);
      return {
        date: dateStr,
        day: `Day ${dayNum}`,
        shortDay: String(dayNum),
        income: val.income,
        expense: val.expense,
        net: val.income - val.expense,
      };
    });

    const today = todayISO();
    let activeDaysCount = totalDaysInMonth;
    if (today >= month && today <= endDateStr) {
      activeDaysCount = Math.max(1, Number(today.split("-")[2]));
    }
    const dailyAvgSpend = Math.round(expense / (activeDaysCount || 1));

    return {
      month,
      income,
      expense,
      net: income - expense,
      prevExpense,
      breakdown,
      trend,
      dailyTrend,
      dailyAvgSpend,
      activeDaysCount,
      budgetProgress,
      categories,
      recent: inMonth.slice(0, 8).map((t) => ({
        ...t,
        categoryName: t.category_id ? (catById.get(t.category_id)?.name ?? null) : null,
      })),
      transactionCount: inMonth.length,
    };
  });
