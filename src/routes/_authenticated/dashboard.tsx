import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  AlertTriangle,
  CalendarDays,
  PiggyBank,
  Plus,
  RefreshCw,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Wallet,
  Sun,
  Moon,
} from "lucide-react";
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
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { dashboardQuery, profileQuery, recurringQuery } from "@/lib/queries";
import { materializeDueRecurring } from "@/lib/finance.functions";
import { currentMonth, monthLabel, shortMonthLabel } from "@/lib/dates";
import { formatMoney, formatCompact } from "@/lib/money";
import { cn } from "@/lib/utils";

import { BillReminderBanner } from "@/components/bill-reminder-banner";

export const Route = createFileRoute("/_authenticated/dashboard")({
  loader: async ({ context }) => {
    const month = currentMonth();
    await Promise.allSettled([
      context.queryClient.ensureQueryData(profileQuery()),
      context.queryClient.ensureQueryData(dashboardQuery(month)),
    ]);
  },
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

const IOS_PIE_COLORS = [
  "#2563eb", // Vibrant Blue
  "#60a5fa", // Sky Blue
  "#06b6d4", // Cyan
  "#fbbf24", // Golden Amber
  "#34d399", // Emerald
  "#f97316", // Orange
  "#ec4899", // Coral Pink
  "#0284c7", // Deep Cyan
  "#38bdf8", // Bright Cyan
];

const ChartTooltip = ({ active, payload, label, currency, totalSpent }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="z-[100] px-4 py-3 rounded-2xl text-xs font-semibold shadow-2xl border border-primary/30 dark:border-white/20 bg-slate-950 dark:bg-[#090d16] text-foreground relative overflow-hidden pointer-events-none">
        {label && (
          <p className="text-muted-foreground/80 mb-2 font-extrabold tracking-wider uppercase text-[10px]">
            {label}
          </p>
        )}
        <div className="space-y-1.5">
          {payload.map((pld: any) => {
            const val = Number(pld.value ?? 0);
            const calcTotal = totalSpent ?? pld.payload?.totalSpent;
            const pct =
              calcTotal && calcTotal > 0
                ? ((val / calcTotal) * 100).toFixed(1)
                : null;

            return (
              <p key={pld.name || pld.dataKey} className="flex items-center justify-between gap-4">
                <span className="flex items-center gap-2 text-muted-foreground font-medium">
                  <span
                    className="size-2.5 rounded-full inline-block shadow-sm shrink-0"
                    style={{ backgroundColor: pld.color || pld.fill }}
                  />
                  <span className="font-bold text-foreground">{pld.name || "Amount"}:</span>
                </span>
                <span className="text-foreground tabular font-black flex items-center gap-2">
                  <span>{formatMoney(val, currency)}</span>
                  {pct !== null && (
                    <span className="text-[10px] font-extrabold text-primary dark:text-cyan-400 bg-primary/15 dark:bg-cyan-500/20 px-2 py-0.5 rounded-full border border-primary/30 dark:border-cyan-500/30">
                      {pct}%
                    </span>
                  )}
                </span>
              </p>
            );
          })}
        </div>
      </div>
    );
  }
  return null;
};

function DashboardPage() {
  const [month, setMonth] = useState(currentMonth());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [activePieIndex, setActivePieIndex] = useState<number | null>(null);
  const queryClient = useQueryClient();
  const materialize = useServerFn(materializeDueRecurring);

  const { data: profile } = useQuery(profileQuery());
  const { data, isPending, isError, refetch } = useQuery(dashboardQuery(month));
  const { data: rules = [] } = useQuery(recurringQuery());
  const currency = profile?.currency ?? "LKR";

  const hasUpcomingBills = useMemo(() => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 7);
    const maxDueDate = futureDate.toISOString().slice(0, 10);
    return rules.some((r) => {
      if (!r.active) return false;
      if (r.end_date && r.next_run_on > r.end_date) return false;
      return r.next_run_on <= maxDueDate;
    });
  }, [rules]);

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

  const totalSpent = useMemo(
    () => data?.breakdown.reduce((sum, b) => sum + b.total, 0) ?? 0,
    [data?.breakdown],
  );

  const activePieSlice =
    activePieIndex !== null && data?.breakdown && data.breakdown[activePieIndex]
      ? data.breakdown[activePieIndex]
      : null;

  const savingsRate =
    data && data.income > 0 ? Math.round(((data.income - data.expense) / data.income) * 100) : null;
  const savingsRateTone =
    savingsRate === null
      ? "neutral"
      : savingsRate >= 20
        ? "positive"
        : savingsRate >= 0
          ? "warning"
          : "negative";

  if (isPending && !data) {
    return (
      <AppShell
        title="Dashboard"
        description={`Cash flow for ${monthLabel(month)}.`}
        actions={
          <>
            <MonthPicker value={month} onChange={setMonth} />
            <Button disabled className="opacity-50">
              <Plus className="size-4" /> Add
            </Button>
          </>
        }
      >
        <div className="space-y-6">
          <Skeleton className="h-24 w-full rounded-2xl" />
          <div className="grid gap-3.5 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-72 w-full rounded-2xl" />
          <div className="grid gap-4 lg:grid-cols-3">
            <Skeleton className="h-72 lg:col-span-2 rounded-2xl" />
            <Skeleton className="h-72 rounded-2xl" />
          </div>
        </div>
      </AppShell>
    );
  }

  if (isError && !data) {
    return (
      <AppShell
        title="Dashboard"
        description={`Cash flow for ${monthLabel(month)}.`}
        actions={<MonthPicker value={month} onChange={setMonth} />}
      >
        <div className="glass-card p-8 sm:p-12 rounded-2xl text-center flex flex-col items-center justify-center min-h-[350px] border border-border/40">
          <AlertTriangle className="size-12 text-warning mb-3 animate-bounce" />
          <h3 className="text-lg font-extrabold text-foreground">Syncing Dashboard Data</h3>
          <p className="text-sm text-muted-foreground mt-1 mb-5 max-w-md">
            We couldn't connect to your account metrics right now. Click retry to reload instantly.
          </p>
          <Button onClick={() => refetch()} className="gap-2 font-bold shadow-lg">
            <RefreshCw className="size-4 animate-spin" /> Retry Loading
          </Button>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      title="Dashboard"
      description={`Cash flow for ${monthLabel(month)}.`}
      onFabClick={() => setDialogOpen(true)}
      actions={
        <>
          <MonthPicker value={month} onChange={setMonth} />
          <Button
            onClick={() => setDialogOpen(true)}
            className="relative overflow-hidden hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 font-extrabold gap-1.5 bg-primary dark:bg-white hover:bg-primary-hover dark:hover:bg-slate-100 text-white dark:text-[#0c0d0e] shadow-md border-0 rounded-full cursor-pointer"
          >
            <Plus className="size-4" /> Add
          </Button>
        </>
      }
    >
      {/* Welcome & Bill Reminders Grid */}
      <div className={cn(
        "grid grid-cols-1 gap-4 sm:gap-6 mb-4 sm:mb-6 items-start",
        hasUpcomingBills ? "lg:grid-cols-2" : "grid-cols-1"
      )}>
        {/* Welcome Banner */}
        <div className="glass-card p-4 sm:p-6 rounded-[24px] relative overflow-hidden flex flex-col justify-between min-h-[110px] shadow-sm border border-white/5 bg-white/[0.02]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(6,182,212,0.02),transparent_40%)]" />
          <div className="relative z-10 flex flex-col justify-between h-full flex-1 gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="text-sm sm:text-lg font-extrabold tracking-tight flex items-center gap-2 text-foreground">
                <Sparkles className="size-4 sm:size-5 text-white/70 animate-pulse shrink-0" />
                <span className="truncate">Hi, {profile?.display_name ?? "User"}! 👋</span>
              </h2>
              <p className="text-[11px] sm:text-sm text-muted-foreground mt-2 leading-relaxed font-medium hidden sm:block">
                Track budgets, analyze recurring bills, and view real-time insights of your cash-flow
                habits.
              </p>
              <p className="text-[11px] text-muted-foreground mt-1 font-medium sm:hidden">
                Your financial dashboard is ready.
              </p>
            </div>
            <div className="flex items-center justify-between border-t border-white/5 pt-2 mt-auto">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/8 text-white/60 border border-white/10 shrink-0">
                <span className="size-1.5 rounded-full bg-white/60 animate-ping" /> Live
              </span>
            </div>
          </div>
        </div>

        {/* Smart Subscription & Bill Reminders */}
        <BillReminderBanner />
      </div>

      <div className="grid gap-3.5 sm:gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          label="Income"
          value={formatMoney(data?.income ?? 0, currency)}
          tone="pastelGreen"
          icon={<TrendingUp className="size-4" />}
        />
        <StatCard
          label="Expenses"
          value={formatMoney(data?.expense ?? 0, currency)}
          tone="pastelRed"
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
          tone={(data?.net ?? 0) >= 0 ? "pastelGreen" : "pastelRed"}
          icon={<Wallet className="size-4" />}
        />
        <StatCard
          label="Daily Avg Spend"
          value={formatMoney(data?.dailyAvgSpend ?? 0, currency)}
          tone="pastelYellow"
          icon={<CalendarDays className="size-4" />}
          hint={`over ${data?.activeDaysCount ?? 1} days in ${monthLabel(month)}`}
        />
        <StatCard
          label="Transactions"
          value={String(data?.recent ? data.recent.length : 0)}
          tone="neutral"
          hint="most recent shown below"
        />
        <StatCard
          label="Savings Rate"
          value={savingsRate !== null ? `${savingsRate}%` : "—"}
          tone={
            savingsRate === null
              ? "neutral"
              : savingsRate >= 20
                ? "pastelGreen"
                : savingsRate >= 0
                  ? "warning"
                  : "pastelRed"
          }
          icon={<PiggyBank className="size-4" />}
          hint={
            savingsRate === null
              ? "no income recorded"
              : savingsRate >= 20
                ? "great savings pace"
                : savingsRate >= 0
                  ? "try to save more"
                  : "spending exceeds income"
          }
        />
      </div>

      {/* Daily Cash Flow Breakdown Chart */}
      <section className="glass-card p-4 sm:p-6 rounded-[24px] relative overflow-hidden mt-4 sm:mt-6">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,rgba(6,182,212,0.04),transparent_50%)]" />
        <div className="mb-3 sm:mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/80 flex items-center gap-2">
              <CalendarDays className="size-4 text-foreground" /> Daily Cash Flow Breakdown
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5 font-medium">
              Day-by-day spending and income across {monthLabel(month)} (1st to month end)
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground bg-secondary/50 px-3 py-1 rounded-lg border border-border/40 w-fit shrink-0">
            <span>
              Avg:{" "}
              <strong className="text-foreground">
                {formatMoney(data?.dailyAvgSpend ?? 0, currency)}/day
              </strong>
            </span>
          </div>
        </div>
        <div className="mt-3 sm:mt-4 h-64 sm:h-72 min-h-[250px]">
          <ResponsiveContainer width="100%" height="100%" minHeight={250}>
            <BarChart data={data?.dailyTrend ?? []} margin={{ left: -14, right: 4, top: 8 }}>
              <defs>
                <linearGradient id="dailyIncomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#86d8a3" stopOpacity={1} />
                  <stop offset="100%" stopColor="#67b884" stopOpacity={0.8} />
                </linearGradient>
                <linearGradient id="dailyExpenseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ff453a" stopOpacity={1} />
                  <stop offset="100%" stopColor="#dc2626" stopOpacity={0.8} />
                </linearGradient>
              </defs>
              <CartesianGrid
                stroke="var(--border)"
                strokeDasharray="3 3"
                opacity={0.25}
                vertical={false}
              />
              <XAxis
                dataKey="shortDay"
                stroke="var(--muted-foreground)"
                fontSize={10}
                tickLine={false}
              />
              <YAxis
                stroke="var(--muted-foreground)"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v: number) => formatCompact(v, "")}
              />
              <Tooltip
                content={<ChartTooltip currency={currency} />}
                cursor={{ fill: "rgba(139, 92, 246, 0.08)", radius: 8 }}
              />
              <Legend
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: "11px", fontWeight: 700 }}
              />
              <Bar
                dataKey="income"
                name="Income"
                fill="url(#dailyIncomeGrad)"
                radius={[6, 6, 0, 0]}
              />
              <Bar
                dataKey="expense"
                name="Expense"
                fill="url(#dailyExpenseGrad)"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <div className="mt-4 sm:mt-6 grid gap-3.5 sm:gap-4 lg:grid-cols-3">
        <section className="glass-card p-4 sm:p-6 rounded-[24px] relative overflow-hidden lg:col-span-2">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,rgba(6,182,212,0.02),transparent_60%)]" />
          <div className="mb-3 sm:mb-4">
            <h2 className="text-base font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/80">
              Six-month cash flow
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5 font-medium">
              Your income, expenses &amp; net savings across the last 6 months
            </p>
          </div>
          <div className="mt-3 sm:mt-4 h-64 sm:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ left: -14, right: 4, top: 8 }}>
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#86d8a3" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#86d8a3" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ff453a" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#ff453a" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorNet" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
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
                <Tooltip
                  content={<ChartTooltip currency={currency} />}
                  cursor={{
                    stroke: "rgba(139, 92, 246, 0.35)",
                    strokeWidth: 1.5,
                    strokeDasharray: "4 4",
                  }}
                />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: "11px", fontWeight: 700 }}
                />
                <Area
                  type="monotone"
                  dataKey="income"
                  stroke="#86d8a3"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorIncome)"
                  activeDot={{ r: 5, strokeWidth: 0 }}
                />
                <Area
                  type="monotone"
                  dataKey="expense"
                  stroke="#ff453a"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorExpense)"
                  activeDot={{ r: 5, strokeWidth: 0 }}
                />
                <Area
                  type="monotone"
                  dataKey="net"
                  stroke="#60a5fa"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorNet)"
                  activeDot={{ r: 5, strokeWidth: 0 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="glass-card p-4 sm:p-6 rounded-[24px] relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,rgba(139,92,246,0.01),transparent_60%)]" />
          <div className="mb-3 sm:mb-4">
            <h2 className="text-base font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/80">
              Where it went
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5 font-medium">
              Spending breakdown by category for this month
            </p>
          </div>
          {data?.breakdown.length ? (
            <div className="mt-4 sm:mt-6 h-80 sm:h-96 relative flex items-center justify-center pt-2">
              {/* iOS Ring Center Display */}
              <div className="absolute top-[45%] left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center text-center pointer-events-none w-[140px] sm:w-[160px]">
                <span className="text-[10px] sm:text-xs font-extrabold uppercase tracking-widest text-muted-foreground/80">
                  Total Spent
                </span>
                <span className="text-sm sm:text-base font-black tracking-tight text-foreground tabular mt-0.5 truncate w-full">
                  {formatMoney(totalSpent, currency)}
                </span>
                <span className="text-[10px] font-bold text-muted-foreground/70 mt-0.5">
                  {data.breakdown.length} {data.breakdown.length === 1 ? "category" : "categories"}
                </span>
              </div>

              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.breakdown}
                    dataKey="total"
                    nameKey="name"
                    cx="50%"
                    cy="45%"
                    innerRadius={70}
                    outerRadius={105}
                    paddingAngle={5}
                    cornerRadius={8}
                    onMouseEnter={(_, index) => setActivePieIndex(index)}
                    onMouseLeave={() => setActivePieIndex(null)}
                  >
                    {data.breakdown.map((slice, index) => (
                      <Cell
                        key={slice.id}
                        fill={slice.color}
                        stroke="var(--card)"
                        strokeWidth={activePieIndex === index ? 5 : 3}
                        style={{
                          transform: activePieIndex === index ? "scale(1.04)" : "scale(1)",
                          transformOrigin: "center center",
                          transition: "all 0.2s ease-in-out",
                          cursor: "pointer",
                        }}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    content={<ChartTooltip currency={currency} totalSpent={totalSpent} />}
                    wrapperStyle={{ zIndex: 100, outline: "none" }}
                  />
                  <Legend
                    iconType="circle"
                    iconSize={9}
                    wrapperStyle={{ fontSize: "12px", fontWeight: 700, paddingTop: "12px" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-56 sm:h-64 items-center justify-center">
              <p className="text-sm text-muted-foreground font-medium text-center">
                No categorised spending this month yet.
              </p>
            </div>
          )}
        </section>
      </div>

      <div className="mt-4 sm:mt-6 grid gap-3.5 sm:gap-4 lg:grid-cols-2">
        <section className="glass-card p-4 sm:p-6 rounded-[24px] relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,rgba(139,92,246,0.01),transparent_60%)]" />
          <div className="mb-3 sm:mb-4">
            <h2 className="text-base font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/80">
              Income vs expense
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5 font-medium">
              Monthly side-by-side comparison — green is money in, red is money out
            </p>
          </div>
          <div className="mt-3 sm:mt-4 h-60 sm:h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trend} margin={{ left: -14, right: 4, top: 8 }}>
                <defs>
                  <linearGradient id="barIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#86d8a3" stopOpacity={1} />
                    <stop offset="100%" stopColor="#67b884" stopOpacity={0.8} />
                  </linearGradient>
                  <linearGradient id="barExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ff453a" stopOpacity={1} />
                    <stop offset="100%" stopColor="#dc2626" stopOpacity={0.8} />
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
                <Tooltip
                  content={<ChartTooltip currency={currency} />}
                  cursor={{ fill: "rgba(0, 208, 156, 0.08)", radius: 8 }}
                />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: "11px", fontWeight: 700 }}
                />
                <Bar dataKey="income" name="Income" fill="url(#barIncome)" radius={[8, 8, 0, 0]} />
                <Bar
                  dataKey="expense"
                  name="Expense"
                  fill="url(#barExpense)"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="glass-card p-4 sm:p-6 rounded-[24px] relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,rgba(139,92,246,0.01),transparent_60%)]" />
          <div className="mb-3 sm:mb-4">
            <h2 className="text-base font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/80">
              Budget progress
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5 font-medium">
              Your monthly spending limits per category — bar turns red when exceeded
            </p>
          </div>
          {data?.budgetProgress.length ? (
            <ul className="space-y-3">
              {data.budgetProgress.map((b) => {
                const pct = Math.min(100, Math.round((b.spent / b.limit_amount) * 100));
                return (
                  <li
                    key={b.id}
                    className="p-3.5 rounded-xl bg-card/45 dark:bg-black/35 border border-border/20 shadow-sm backdrop-blur-sm"
                  >
                    <div className="flex items-center justify-between text-xs sm:text-sm font-bold mb-2">
                      <span className="flex items-center gap-1.5 truncate mr-2">
                        <span className="truncate">{b.name}</span>
                        {pct >= 100 && (
                          <span className="text-[9px] sm:text-[10px] font-bold text-destructive uppercase tracking-wider border border-destructive/30 bg-destructive/15 px-1.5 py-0.5 rounded-full shrink-0">
                            Over!
                          </span>
                        )}
                        {pct >= 80 && pct < 100 && (
                          <span className="text-[9px] sm:text-[10px] font-bold text-warning uppercase tracking-wider border border-warning/30 bg-warning/15 px-1.5 py-0.5 rounded-full shrink-0">
                            Nearing
                          </span>
                        )}
                      </span>
                      <span className="tabular text-muted-foreground font-semibold text-xs shrink-0">
                        <span
                          className={
                            pct >= 100
                              ? "text-destructive font-extrabold"
                              : pct >= 80
                                ? "text-warning font-extrabold"
                                : "text-primary font-extrabold"
                          }
                        >
                          {formatCompact(b.spent, currency)}
                        </span>{" "}
                        <span className="text-muted-foreground/80">/</span>{" "}
                        {formatCompact(b.limit_amount, currency)} ·{" "}
                        <span className="font-bold text-foreground">{pct}%</span>
                      </span>
                    </div>
                    <BudgetBar percent={pct} />
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="flex h-48 sm:h-56 items-center justify-center">
              <p className="text-sm text-muted-foreground font-medium text-center">
                No budgets set for this month. Add one on the Budgets page.
              </p>
            </div>
          )}
        </section>
      </div>

      <section className="mt-6 sm:mt-8">
        <div className="mb-4">
          <h2 className="text-base sm:text-lg font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/90">
            Recent activity
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5 font-medium">
            Your latest transactions — green amounts are income, red are expenses. Click{" "}
            <strong className="text-foreground font-bold">Add</strong> to record a new one.
          </p>
        </div>
        {isPending ? (
          <p className="text-sm text-muted-foreground font-medium">Loading…</p>
        ) : data?.recent.length ? (
          <>
            {/* Mobile View: Compact List */}
            <ul className="md:hidden divide-y divide-border/20 overflow-hidden rounded-[24px] glass-card">
              {data.recent.map((t) => (
                <li
                  key={t.id}
                  className={cn(
                    "flex items-center justify-between gap-3 px-4 py-3 hover:bg-black/10 dark:hover:bg-white/5 transition-all border-l-4",
                    t.type === "income"
                      ? "border-l-emerald-500/70 bg-emerald-500/[0.01] dark:bg-emerald-500/[0.005]"
                      : "border-l-[#ff3b30]/70 bg-[#ff3b30]/[0.01] dark:bg-[#ff453a]/[0.005]",
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-foreground">
                      {t.note || t.categoryName || "Transaction"}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5 font-medium">
                      {t.occurred_on}
                      {t.categoryName ? ` · ${t.categoryName}` : ""}
                    </p>
                  </div>
                  <span
                    className={`tabular text-sm font-extrabold shrink-0 ${t.type === "income" ? "text-emerald-400" : "text-destructive"
                      }`}
                  >
                    {t.type === "income" ? "+" : "-"}
                    {formatMoney(t.amount, currency)}
                  </span>
                </li>
              ))}
            </ul>

            {/* Desktop View: Table */}
            <div className="hidden md:block overflow-hidden rounded-[24px] glass-card">
              <Table>
                <TableHeader className="bg-slate-50 dark:bg-[#0c0d0e]/60">
                  <TableRow className="border-b border-border/20 hover:bg-transparent">
                    <TableHead className="w-[130px] font-extrabold text-xs uppercase tracking-wider text-muted-foreground py-3.5 pl-5">
                      Date
                    </TableHead>
                    <TableHead className="font-extrabold text-xs uppercase tracking-wider text-muted-foreground py-3.5">
                      Note / Description
                    </TableHead>
                    <TableHead className="font-extrabold text-xs uppercase tracking-wider text-muted-foreground py-3.5">
                      Category
                    </TableHead>
                    <TableHead className="w-[120px] font-extrabold text-xs uppercase tracking-wider text-muted-foreground py-3.5">
                      Type
                    </TableHead>
                    <TableHead className="text-right font-extrabold text-xs uppercase tracking-wider text-muted-foreground py-3.5 pr-5">
                      Amount
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-border/20">
                  {data.recent.map((t) => (
                    <TableRow
                      key={t.id}
                      className="hover:bg-black/10 dark:hover:bg-white/5 transition-colors border-b border-border/10"
                    >
                      <TableCell className="tabular whitespace-nowrap font-bold text-xs text-muted-foreground py-3.5 pl-5">
                        {t.occurred_on}
                      </TableCell>
                      <TableCell className="font-bold text-sm text-foreground py-3.5">
                        {t.note || t.categoryName || "Transaction"}
                      </TableCell>
                      <TableCell className="text-xs font-medium text-muted-foreground py-3.5">
                        {t.categoryName ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-secondary/50 border border-border/20 text-foreground">
                            {t.categoryName}
                          </span>
                        ) : (
                          <span className="text-muted-foreground/50">—</span>
                        )}
                      </TableCell>
                      <TableCell className="py-3.5">
                        <span
                          className={cn(
                            "inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border",
                            t.type === "income"
                              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                              : "border-[#ff3b30]/30 bg-[#ff3b30]/10 text-[#ff3b30] dark:text-[#ff453a]",
                          )}
                        >
                          {t.type}
                        </span>
                      </TableCell>
                      <TableCell
                        className={cn(
                          "tabular text-right text-sm font-extrabold py-3.5 pr-5",
                          t.type === "income"
                            ? "text-emerald-500 dark:text-emerald-400"
                            : "text-[#ff3b30] dark:text-[#ff453a]",
                        )}
                      >
                        {t.type === "income" ? "+" : "-"}
                        {formatMoney(t.amount, currency)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </>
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
