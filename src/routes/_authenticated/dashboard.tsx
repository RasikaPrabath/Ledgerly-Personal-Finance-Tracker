import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Plus, Sparkles, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/app-shell";
import { MonthPicker } from "@/components/month-picker";
import { BudgetBar, EmptyState, StatCard } from "@/components/stat-card";
import { TransactionDialog } from "@/components/transaction-dialog";
import { Button } from "@/components/ui/button";
import { dashboardQuery, profileQuery } from "@/lib/queries";
import { materializeDueRecurring } from "@/lib/finance.functions";
import { currentMonth, monthLabel, shortMonthLabel } from "@/lib/dates";
import { formatMoney, formatCompact } from "@/lib/money";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Ledgerly" },
      {
        name: "description",
        content:
          "Your monthly income, spending, category breakdown and budget progress at a glance.",
      },
      { property: "og:title", content: "Dashboard — Ledgerly" },
      {
        property: "og:description",
        content: "Monthly cash flow, category split and budget progress.",
      },
    ],
  }),
  component: DashboardPage,
});

const ChartTooltip = ({ active, payload, label, currency }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-card px-3.5 py-2.5 rounded-xl text-xs font-semibold shadow-2xl border border-border/45 backdrop-blur-md relative overflow-hidden bg-card/90">
        {label && <p className="text-muted-foreground mb-1.5 font-bold tracking-tight">{label}</p>}
        <div className="space-y-1.5">
          {payload.map((pld: any) => (
            <p key={pld.name || pld.dataKey} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-muted-foreground font-medium">
                <span
                  className="size-2 rounded-full inline-block"
                  style={{ backgroundColor: pld.color || pld.fill }}
                />
                <span>{pld.name || "Amount"}:</span>
              </span>
              <span className="text-foreground tabular font-bold">
                {formatMoney(pld.value, currency)}
              </span>
            </p>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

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
          <Button
            onClick={() => setDialogOpen(true)}
            className="hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            <Plus className="size-4" /> Add
          </Button>
        </>
      }
    >
      {/* Welcome Banner */}
      <div className="glass-card p-6 rounded-2xl relative overflow-hidden mb-6 bg-gradient-to-r from-primary/10 via-transparent to-chart-2/10 border border-primary/20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,oklch(0.78_0.15_162_/_0.03),transparent_40%)]" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight flex items-center gap-2 text-foreground">
              <Sparkles className="size-5 text-primary animate-pulse" /> Welcome to your Ledger
              Console, {profile?.display_name ?? "User"}!
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-2 max-w-2xl leading-relaxed font-medium">
              Track budgets, analyze recurring bills, and view real-time insights of your cash-flow
              habits. Need to add a new transaction? Click the <strong>Add</strong> button on the
              top right.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full bg-primary/15 text-primary border border-primary/20">
              <span className="size-2 rounded-full bg-primary animate-ping" /> System Active
            </span>
          </div>
        </div>
      </div>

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
        <section className="glass-card p-6 rounded-2xl relative overflow-hidden lg:col-span-2">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,oklch(0.78_0.15_162_/_0.03),transparent_50%)]" />
          <div className="mb-4">
            <h2 className="text-base font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/80">
              Six-month cash flow
            </h2>
            <p className="text-xs text-muted-foreground mt-1 font-medium">
              Your income, expenses &amp; net savings across the last 6 months
            </p>
          </div>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ left: -10, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--chart-2)" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="var(--chart-2)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorNet" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--chart-3)" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="var(--chart-3)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="var(--border)"
                  strokeDasharray="3 3"
                  opacity={0.25}
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  stroke="var(--muted-foreground)"
                  fontSize={11}
                  tickLine={false}
                />
                <YAxis
                  stroke="var(--muted-foreground)"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v: number) => formatCompact(v, "")}
                />
                <Tooltip content={<ChartTooltip currency={currency} />} />
                <Legend iconType="circle" iconSize={8} />
                <Area
                  type="monotone"
                  dataKey="income"
                  stroke="var(--chart-1)"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorIncome)"
                />
                <Area
                  type="monotone"
                  dataKey="expense"
                  stroke="var(--chart-2)"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorExpense)"
                />
                <Area
                  type="monotone"
                  dataKey="net"
                  stroke="var(--chart-3)"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorNet)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="glass-card p-6 rounded-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,oklch(0.72_0.13_232_/_0.03),transparent_50%)]" />
          <div className="mb-4">
            <h2 className="text-base font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/80">
              Where it went
            </h2>
            <p className="text-xs text-muted-foreground mt-1 font-medium">
              Spending breakdown by category for this month
            </p>
          </div>
          {data?.breakdown.length ? (
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.breakdown}
                    dataKey="total"
                    nameKey="name"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                  >
                    {data.breakdown.map((slice) => (
                      <Cell
                        key={slice.id}
                        fill={slice.color}
                        stroke="oklch(0.215 0.021 252)"
                        strokeWidth={2}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip currency={currency} />} />
                  <Legend iconType="circle" iconSize={8} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center">
              <p className="text-sm text-muted-foreground font-medium">
                No categorised spending this month yet.
              </p>
            </div>
          )}
        </section>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="glass-card p-6 rounded-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,oklch(0.78_0.15_162_/_0.03),transparent_50%)]" />
          <div className="mb-4">
            <h2 className="text-base font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/80">
              Income vs expense
            </h2>
            <p className="text-xs text-muted-foreground mt-1 font-medium">
              Monthly side-by-side comparison — green is money in, orange is money out
            </p>
          </div>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trend} margin={{ left: -10, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="barIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={1} />
                    <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.6} />
                  </linearGradient>
                  <linearGradient id="barExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-2)" stopOpacity={1} />
                    <stop offset="100%" stopColor="var(--chart-2)" stopOpacity={0.6} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="var(--border)"
                  strokeDasharray="3 3"
                  opacity={0.25}
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  stroke="var(--muted-foreground)"
                  fontSize={11}
                  tickLine={false}
                />
                <YAxis
                  stroke="var(--muted-foreground)"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v: number) => formatCompact(v, "")}
                />
                <Tooltip content={<ChartTooltip currency={currency} />} />
                <Legend iconType="circle" iconSize={8} />
                <Bar dataKey="income" fill="url(#barIncome)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expense" fill="url(#barExpense)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="glass-card p-6 rounded-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,oklch(0.82_0.15_82_/_0.03),transparent_50%)]" />
          <div className="mb-4">
            <h2 className="text-base font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/80">
              Budget progress
            </h2>
            <p className="text-xs text-muted-foreground mt-1 font-medium">
              Your monthly spending limits per category — bar turns red when exceeded
            </p>
          </div>
          {data?.budgetProgress.length ? (
            <ul className="space-y-3">
              {data.budgetProgress.map((b) => {
                const pct = Math.min(100, Math.round((b.spent / b.limit_amount) * 100));
                return (
                  <li key={b.id} className="p-3.5 rounded-xl bg-card/40 border border-border/10">
                    <div className="flex items-center justify-between text-sm font-semibold mb-2">
                      <span className="flex items-center gap-1.5">
                        {b.name}
                        {pct >= 100 && (
                          <span className="text-[10px] font-bold text-destructive uppercase tracking-wider border border-destructive/30 bg-destructive/10 px-1.5 py-0.5 rounded-full">
                            Over limit!
                          </span>
                        )}
                        {pct >= 80 && pct < 100 && (
                          <span className="text-[10px] font-bold text-warning uppercase tracking-wider border border-warning/30 bg-warning/10 px-1.5 py-0.5 rounded-full">
                            Nearing limit
                          </span>
                        )}
                      </span>
                      <span className="tabular text-muted-foreground font-medium text-xs">
                        <span
                          className={
                            pct >= 100
                              ? "text-destructive font-bold"
                              : pct >= 80
                                ? "text-warning font-bold"
                                : "text-primary font-bold"
                          }
                        >
                          {formatCompact(b.spent, currency)}
                        </span>{" "}
                        <span className="text-muted-foreground">of</span>{" "}
                        {formatCompact(b.limit_amount, currency)} ·{" "}
                        <span className="font-bold">{pct}%</span>
                      </span>
                    </div>
                    <BudgetBar percent={pct} />
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="flex h-56 items-center justify-center">
              <p className="text-sm text-muted-foreground font-medium">
                No budgets set for this month. Add one on the Budgets page.
              </p>
            </div>
          )}
        </section>
      </div>

      <section className="mt-8">
        <div className="mb-4">
          <h2 className="text-lg font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/90">
            Recent activity
          </h2>
          <p className="text-xs text-muted-foreground mt-1 font-medium">
            Your latest transactions — green amounts are income, red are expenses. Click{" "}
            <strong className="text-foreground">Add</strong> to record a new one.
          </p>
        </div>
        {isPending ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : data?.recent.length ? (
          <ul className="divide-y divide-border/10 overflow-hidden rounded-2xl border border-border/30 bg-card/45 backdrop-blur-md shadow-sm">
            {data.recent.map((t) => (
              <li
                key={t.id}
                className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-white/5 transition-colors"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    {t.note || t.categoryName || "Transaction"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5 font-medium">
                    {t.occurred_on}
                    {t.categoryName ? ` · ${t.categoryName}` : ""}
                  </p>
                </div>
                <span
                  className={`tabular text-sm font-bold ${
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
