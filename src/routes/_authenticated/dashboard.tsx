import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Plus, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/app-shell";
import { MonthPicker } from "@/components/month-picker";
import { EmptyState, StatCard } from "@/components/stat-card";
import { TransactionDialog } from "@/components/transaction-dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { dashboardQuery, profileQuery } from "@/lib/queries";
import { materializeDueRecurring } from "@/lib/finance.functions";
import { currentMonth, monthLabel, shortMonthLabel } from "@/lib/dates";
import { formatCompact, formatMoney } from "@/lib/money";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Ledgerly" },
      {
        name: "description",
        content: "Your monthly income, spending, category breakdown and budget progress at a glance.",
      },
      { property: "og:title", content: "Dashboard — Ledgerly" },
      { property: "og:description", content: "Monthly cash flow, category split and budget progress." },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const [month, setMonth] = useState(currentMonth());
  const [dialogOpen, setDialogOpen] = useState(false);
  const queryClient = useQueryClient();
  const materialize = useServerFn(materializeDueRecurring);

  const { data: profile } = useQuery(profileQuery());
  const { data, isPending } = useQuery(dashboardQuery(month));
  const currency = profile?.currency ?? "LKR";

  useEffect(() => {
    materialize({})
      .then((res) => {
        if (res.created > 0) {
          queryClient.invalidateQueries({ queryKey: ["dashboard"] });
          queryClient.invalidateQueries({ queryKey: ["transactions"] });
        }
      })
      .catch(() => undefined);
  }, [materialize, queryClient]);

  const trend = useMemo(
    () =>
      (data?.trend ?? []).map((t) => ({
        ...t,
        label: shortMonthLabel(t.month),
        net: t.income - t.expense,
      })),
    [data?.trend],
  );

  const expenseDelta = data ? data.expense - data.prevExpense : 0;

  return (
    <AppShell
      title="Dashboard"
      description={`Cash flow for ${monthLabel(month)}.`}
      actions={
        <>
          <MonthPicker value={month} onChange={setMonth} />
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="size-4" /> Add
          </Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Income"
          value={formatMoney(data?.income ?? 0, currency)}
          tone="positive"
          icon={<TrendingUp className="size-4" />}
        />
        <StatCard
          label="Expenses"
          value={formatMoney(data?.expense ?? 0, currency)}
          tone="negative"
          icon={<TrendingDown className="size-4" />}
          hint={
            data && data.prevExpense > 0
              ? `${expenseDelta >= 0 ? "+" : ""}${formatCompact(expenseDelta, currency)} vs last month`
              : undefined
          }
        />
        <StatCard
          label="Net"
          value={formatMoney(data?.net ?? 0, currency)}
          tone={(data?.net ?? 0) >= 0 ? "positive" : "negative"}
          icon={<Wallet className="size-4" />}
        />
        <StatCard
          label="Transactions"
          value={String(data?.recent ? data.recent.length : 0)}
          hint="most recent shown below"
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <section className="rounded-2xl border border-border bg-card p-5 lg:col-span-2">
          <h2 className="font-semibold">Six-month cash flow</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend} margin={{ left: -10, right: 8, top: 8 }}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="label" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis
                  stroke="var(--muted-foreground)"
                  fontSize={12}
                  tickFormatter={(v: number) => formatCompact(v, "")}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: 12,
                    color: "var(--foreground)",
                  }}
                  formatter={(v: number) => formatMoney(v, currency)}
                />
                <Legend />
                <Line type="monotone" dataKey="income" stroke="var(--chart-1)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="expense" stroke="var(--chart-2)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="net" stroke="var(--chart-3)" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-semibold">Where it went</h2>
          {data?.breakdown.length ? (
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.breakdown}
                    dataKey="total"
                    nameKey="name"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={2}
                  >
                    {data.breakdown.map((slice) => (
                      <Cell key={slice.id} fill={slice.color} stroke="var(--card)" />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "var(--card)",
                      border: "1px solid var(--border)",
                      borderRadius: 12,
                      color: "var(--foreground)",
                    }}
                    formatter={(v: number) => formatMoney(v, currency)}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="mt-6 text-sm text-muted-foreground">
              No categorised spending this month yet.
            </p>
          )}
        </section>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-semibold">Income vs expense</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trend} margin={{ left: -10, right: 8, top: 8 }}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="label" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis
                  stroke="var(--muted-foreground)"
                  fontSize={12}
                  tickFormatter={(v: number) => formatCompact(v, "")}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: 12,
                    color: "var(--foreground)",
                  }}
                  formatter={(v: number) => formatMoney(v, currency)}
                />
                <Bar dataKey="income" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expense" fill="var(--chart-2)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-semibold">Budget progress</h2>
          {data?.budgetProgress.length ? (
            <ul className="mt-4 space-y-4">
              {data.budgetProgress.map((b) => {
                const pct = Math.min(100, Math.round((b.spent / b.limit_amount) * 100));
                return (
                  <li key={b.id}>
                    <div className="flex items-center justify-between text-sm">
                      <span>{b.name}</span>
                      <span className="tabular text-muted-foreground">
                        {formatCompact(b.spent, currency)} / {formatCompact(b.limit_amount, currency)}
                      </span>
                    </div>
                    <Progress
                      value={pct}
                      className="mt-2"
                      indicatorClassName={
                        pct >= 100 ? "bg-destructive" : pct >= 80 ? "bg-warning" : undefined
                      }
                    />
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-6 text-sm text-muted-foreground">
              No budgets set for this month. Add one on the Budgets page.
            </p>
          )}
        </section>
      </div>

      <section className="mt-6">
        <h2 className="mb-3 font-semibold">Recent activity</h2>
        {isPending ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : data?.recent.length ? (
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
            {data.recent.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-4 px-5 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {t.note || t.categoryName || "Transaction"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {t.occurred_on}
                    {t.categoryName ? ` · ${t.categoryName}` : ""}
                  </p>
                </div>
                <span
                  className={`tabular text-sm font-medium ${
                    t.type === "income" ? "text-primary" : "text-destructive"
                  }`}
                >
                  {t.type === "income" ? "+" : "-"}
                  {formatMoney(t.amount, currency)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title="Nothing here yet"
            body="Add your first transaction, or import a bank statement, and this dashboard fills up instantly."
            action={<Button onClick={() => setDialogOpen(true)}>Add transaction</Button>}
          />
        )}
      </section>

      <TransactionDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </AppShell>
  );
}
