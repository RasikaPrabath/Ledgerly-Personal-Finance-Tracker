import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  CalendarDays,
  Download,
  FileText,
  LayoutList,
  Loader2,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { MonthPicker } from "@/components/month-picker";
import { EmptyState } from "@/components/stat-card";
import { TransactionDialog, type EditableTransaction } from "@/components/transaction-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { categoriesQuery, profileQuery, transactionsQuery } from "@/lib/queries";
import { listTransactions } from "@/lib/finance.functions";
import { supabase } from "@/integrations/supabase/client";
import { currentMonth, monthLabel, todayISO } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { generateMonthlyPdfReport } from "@/lib/pdf-report";

export const Route = createFileRoute("/_authenticated/transactions")({
  head: () => ({
    meta: [
      { title: "Transactions — Ledgerly" },
      {
        name: "description",
        content: "Search, filter and edit every income and expense record in your ledger.",
      },
      { property: "og:title", content: "Transactions — Ledgerly" },
      { property: "og:description", content: "Search, filter and your income and expenses." },
    ],
  }),
  component: TransactionsPage,
});

function TransactionsPage() {
  const [month, setMonth] = useState(currentMonth());
  const [type, setType] = useState<"all" | "income" | "expense">("all");
  const [categoryId, setCategoryId] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<"daily" | "table">("daily");
  const [editing, setEditing] = useState<EditableTransaction | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [pdfDialogOpen, setPdfDialogOpen] = useState(false);
  const [pdfMonth, setPdfMonth] = useState(currentMonth());
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    name: string;
    amount: number;
    type: "income" | "expense";
  } | null>(null);

  const queryClient = useQueryClient();
  const { data: profile } = useQuery(profileQuery());
  const { data: categories = [] } = useQuery(categoriesQuery());
  const currency = profile?.currency ?? "LKR";

  const { data, isPending, isError, error } = useQuery(
    transactionsQuery({
      month,
      ...(type === "all" ? {} : { type }),
      ...(categoryId === "all" ? {} : { category_id: categoryId }),
      ...(search.trim() ? { search: search.trim() } : {}),
      page,
      pageSize: 50, // Increase page size for PDF export context
    }),
  );

  const removeMutation = useMutation({
    mutationFn: async (id: string) => {
      const userId = profile?.id;
      let query = supabase.from("transactions").delete().eq("id", id);
      if (userId) {
        query = query.eq("user_id", userId);
      }
      const { error } = await query;
      if (error) throw new Error(error.message);
      return { id };
    },
    onError: () => {
      toast.error("Could not delete that transaction");
    },
    onSuccess: (res) => {
      if (res?.id) {
        queryClient.setQueriesData<{ rows: any[]; total: number; page: number; pageSize: number }>(
          { queryKey: ["transactions"] },
          (old) => {
            if (!old || !Array.isArray(old.rows)) return old;
            return {
              ...old,
              rows: old.rows.filter((r) => r.id !== res.id),
              total: Math.max(0, (old.total ?? old.rows.length) - 1),
            };
          },
        );
      }
      setDeleteTarget(null);
      toast.success("Transaction deleted");
      queryClient.invalidateQueries({ queryKey: ["transactions"], refetchType: "none" });
      queryClient.invalidateQueries({ queryKey: ["dashboard"], refetchType: "none" });
      queryClient.invalidateQueries({ queryKey: ["budgets"], refetchType: "none" });
    },
  });

  const catName = new Map(categories.map((c) => [c.id, c.name]));
  const catColor = new Map(categories.map((c) => [c.id, c.color]));
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  const handleGeneratePdfForMonth = async (targetMonth: string) => {
    setIsGeneratingPdf(true);
    try {
      const res = await queryClient.fetchQuery(
        transactionsQuery({ month: targetMonth, page: 1, pageSize: 500 }),
      );
      if (!res?.rows || res.rows.length === 0) {
        toast.error(`No transactions found for ${monthLabel(targetMonth)}`);
        setIsGeneratingPdf(false);
        return;
      }
      generateMonthlyPdfReport({
        month: targetMonth,
        userDisplayName: profile?.display_name ?? null,
        userEmail: profile?.id ?? null,
        currency,
        transactions: res.rows.map((r) => ({
          id: r.id,
          occurred_on: r.occurred_on,
          type: r.type,
          amount: r.amount,
          note: r.note,
          category_name: r.category_id ? (catName.get(r.category_id) ?? null) : null,
          source: r.source,
        })),
        categories: categories.map((c) => ({
          id: c.id,
          name: c.name,
          kind: c.kind,
          color: c.color,
        })),
      });
      toast.success(`PDF Statement downloaded for ${monthLabel(targetMonth)}`);
      setPdfDialogOpen(false);
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate PDF report");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const todayStr = todayISO();
  const groupedByDay = useMemo(() => {
    if (!data?.rows) return [];
    const groups = new Map<
      string,
      { date: string; rows: typeof data.rows; income: number; expense: number }
    >();

    for (const t of data.rows) {
      if (!groups.has(t.occurred_on)) {
        groups.set(t.occurred_on, { date: t.occurred_on, rows: [], income: 0, expense: 0 });
      }
      const g = groups.get(t.occurred_on)!;
      g.rows.push(t);
      if (t.type === "income") g.income += t.amount;
      if (t.type === "expense") g.expense += t.amount;
    }

    const result = [...groups.values()].sort((a, b) => b.date.localeCompare(a.date));
    for (const group of result) {
      group.rows.sort((a, b) => {
        const timeA = (a as { created_at?: string }).created_at || "";
        const timeB = (b as { created_at?: string }).created_at || "";
        return timeB.localeCompare(timeA);
      });
    }
    return result;
  }, [data?.rows]);

  return (
    <AppShell
      title="Transactions"
      description="Every record in your ledger, filterable by month, type, category or daily group."
      actions={
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => {
              setPdfMonth(month);
              setPdfDialogOpen(true);
            }}
            className="hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 font-semibold gap-1.5 bg-white/5 dark:bg-white/5 backdrop-blur-md border border-white/10 text-foreground dark:text-white hover:bg-white/10 hover:border-white/20 shadow-xs rounded-full cursor-pointer"
          >
            <FileText className="size-4" /> PDF Report
          </Button>
          <Button
            onClick={() => {
              setEditing(null);
              setDialogOpen(true);
            }}
            className="hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 font-extrabold gap-1.5 bg-primary dark:bg-white hover:bg-primary-hover dark:hover:bg-slate-100 text-white dark:text-[#0c0d0e] shadow-md border-0 rounded-full cursor-pointer"
          >
            <Plus className="size-4" /> Add
          </Button>
        </div>
      }
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2.5 sm:gap-3 items-stretch sm:items-center w-full md:w-auto">
          <div className="w-full sm:w-auto">
            <MonthPicker
              value={month}
              onChange={(m) => {
                setMonth(m);
                setPage(1);
              }}
            />
          </div>
          <div className="grid grid-cols-2 gap-2 w-full sm:flex sm:w-auto">
            <Select
              value={type}
              onValueChange={(v) => {
                setType(v as typeof type);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full sm:w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                <SelectItem value="expense">Expense</SelectItem>
                <SelectItem value="income">Income</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={categoryId}
              onValueChange={(v) => {
                setCategoryId(v);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full sm:w-[170px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search notes…"
            className="w-full sm:w-[200px]"
            maxLength={120}
          />
        </div>

        {/* View Mode Toggle Switcher - Modern Pill Tabs */}
        <div className="flex items-center gap-1.5 bg-white/[0.015] dark:bg-white/[0.015] backdrop-blur-md p-1 rounded-xl border border-white/[0.06] w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setViewMode("daily")}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-lg text-xs transition-all duration-200 cursor-pointer ${viewMode === "daily"
              ? "bg-white/[0.06] dark:bg-white/[0.06] backdrop-blur-md text-white border border-white/10 font-bold shadow-xs scale-[1.02]"
              : "text-slate-400 hover:text-white font-medium hover:bg-white/[0.03]"
              }`}
          >
            <CalendarDays className="size-3.5" /> Daily Grouped
          </button>
          <button
            type="button"
            onClick={() => setViewMode("table")}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-lg text-xs transition-all duration-200 cursor-pointer ${viewMode === "table"
              ? "bg-white/[0.06] dark:bg-white/[0.06] backdrop-blur-md text-white border border-white/10 font-bold shadow-xs scale-[1.02]"
              : "text-slate-400 hover:text-white font-medium hover:bg-white/[0.03]"
              }`}
          >
            <LayoutList className="size-3.5" /> Table List
          </button>
        </div>
      </div>

      <div className="mt-6">
        {isPending ? (
          <p className="text-sm text-muted-foreground font-medium">Loading…</p>
        ) : isError ? (
          <div className="p-4 rounded-2xl bg-destructive/10 border border-destructive/20 text-destructive text-sm font-semibold">
            Failed to load transactions: {error instanceof Error ? error.message : "Unknown error"}
          </div>
        ) : data && data.rows.length > 0 ? (
          <>
            {viewMode === "daily" ? (
              /* Daily Grouped View */
              <div className="space-y-4 scroll-touch">
                {/* Desktop Column Header */}
                <div className="hidden md:flex items-center justify-between px-5 py-2.5 bg-secondary/30 rounded-xl border border-border/20 text-xs font-extrabold uppercase tracking-wider text-muted-foreground/80">
                  <div className="w-2/5 pl-1">Transaction</div>
                  <div className="w-1/5 text-center">Category & Source</div>
                  <div className="w-2/5 text-right pr-20">Amount</div>
                </div>

                {groupedByDay.map((group) => {
                  const netDay = group.income - group.expense;
                  const isToday = group.date === todayStr;
                  return (
                    <div
                      key={group.date}
                      className="rounded-2xl overflow-hidden border border-border/40 bg-card/95 shadow-xs render-contain"
                    >
                      {/* Day Header */}
                      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 sm:px-5 py-2.5 sm:py-3 bg-secondary/40 border-b border-border/30">
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-sm font-extrabold text-foreground">
                            {isToday ? "Today" : group.date}
                          </span>
                          {isToday && (
                            <span className="text-[10px] font-bold uppercase tracking-wider bg-white/10 text-white/80 px-2 py-0.5 rounded-full border border-white/15 shrink-0">
                              Current Day
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs font-bold tabular ml-auto">
                          {group.income > 0 && (
                            <span className="text-emerald-400">
                              +{formatMoney(group.income, currency)}
                            </span>
                          )}
                          {group.expense > 0 && (
                            <span className="text-destructive">
                              -{formatMoney(group.expense, currency)}
                            </span>
                          )}
                          <span
                            className={`px-2 py-0.5 rounded-md border text-[11px] whitespace-nowrap ${netDay >= 0
                              ? "bg-emerald-400/10 border-emerald-400/20 text-emerald-400"
                              : "bg-destructive/10 border-destructive/20 text-destructive"
                              }`}
                          >
                            Net: {netDay >= 0 ? "+" : ""}
                            {formatMoney(netDay, currency)}
                          </span>
                        </div>
                      </div>

                      {/* Day Transactions List */}
                      <ul className="divide-y divide-border/20">
                        {group.rows.map((t) => (
                          <li
                            key={t.id}
                            className="flex items-center justify-between gap-3 px-3.5 sm:px-5 py-3 hover:bg-white/5 transition-colors"
                          >
                            <div className="min-w-0 flex-1 md:w-2/5">
                              <p className="truncate text-sm font-bold text-foreground">
                                {t.note ||
                                  (t.category_id ? catName.get(t.category_id) : "Transaction")}
                              </p>
                              <p className="text-xs text-muted-foreground mt-0.5 font-medium flex items-center gap-1.5 flex-wrap md:hidden">
                                <span>
                                  {t.category_id ? catName.get(t.category_id) : "Uncategorised"}
                                </span>
                                <span className="opacity-40">•</span>
                                <span className="capitalize">{t.source}</span>
                              </p>
                            </div>

                            {/* Middle section for desktop to fill empty space */}
                            <div className="hidden md:flex items-center justify-center gap-3.5 md:w-1/5 px-2">
                              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-secondary/40 dark:bg-[#152e25]/30 border border-border/20 shadow-xs">
                                <span
                                  className="size-2 rounded-full shrink-0"
                                  style={{
                                    backgroundColor:
                                      (t.category_id ? catColor.get(t.category_id) : undefined) ||
                                      "#94a3b8",
                                  }}
                                />
                                <span className="text-foreground/90 font-bold">
                                  {t.category_id ? catName.get(t.category_id) : "Uncategorised"}
                                </span>
                              </div>
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-widest bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shadow-2xs">
                                {t.source}
                              </span>
                            </div>

                            <div className="flex items-center gap-2 sm:gap-3 md:w-2/5 justify-end shrink-0">
                              <span
                                className={`tabular text-sm sm:text-base font-extrabold whitespace-nowrap ${t.type === "income" ? "text-emerald-400" : "text-destructive"
                                  }`}
                              >
                                {t.type === "income" ? "+" : "-"}
                                {formatMoney(t.amount, currency)}
                              </span>
                              <div className="flex items-center gap-0.5">
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  aria-label="Edit transaction"
                                  className="size-8 text-muted-foreground hover:text-foreground"
                                  onClick={() => {
                                    setEditing({
                                      id: t.id,
                                      type: t.type,
                                      amount: t.amount,
                                      occurred_on: t.occurred_on,
                                      category_id: t.category_id,
                                      note: t.note,
                                    });
                                    setDialogOpen(true);
                                  }}
                                >
                                  <Pencil className="size-3.5" />
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  aria-label="Delete transaction"
                                  className="size-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                                  onClick={() =>
                                    setDeleteTarget({
                                      id: t.id,
                                      name:
                                        t.note ||
                                        (t.category_id
                                          ? catName.get(t.category_id)
                                          : "Transaction") ||
                                        "Transaction",
                                      amount: t.amount,
                                      type: t.type,
                                    })
                                  }
                                >
                                  <Trash2 className="size-3.5" />
                                </Button>
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Table View */
              <div className="overflow-x-auto rounded-2xl border border-border/30 bg-card/95 shadow-xs">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Note</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Source</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead className="w-24" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.rows.map((t) => (
                      <TableRow key={t.id}>
                        <TableCell className="tabular whitespace-nowrap font-bold">
                          {t.occurred_on}
                        </TableCell>
                        <TableCell className="max-w-[240px] truncate font-medium">
                          {t.note || "—"}
                        </TableCell>
                        <TableCell>{t.category_id ? catName.get(t.category_id) : "—"}</TableCell>
                        <TableCell className="capitalize text-muted-foreground">
                          {t.source}
                        </TableCell>
                        <TableCell
                          className={`tabular text-right font-extrabold ${t.type === "income" ? "text-emerald-400" : "text-destructive"
                            }`}
                        >
                          {t.type === "income" ? "+" : "-"}
                          {formatMoney(t.amount, currency)}
                        </TableCell>
                        <TableCell>
                          <div className="flex justify-end gap-1">
                            <Button
                              size="icon"
                              variant="ghost"
                              aria-label="Edit transaction"
                              onClick={() => {
                                setEditing({
                                  id: t.id,
                                  type: t.type,
                                  amount: t.amount,
                                  occurred_on: t.occurred_on,
                                  category_id: t.category_id,
                                  note: t.note,
                                });
                                setDialogOpen(true);
                              }}
                            >
                              <Pencil className="size-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              aria-label="Delete transaction"
                              className="size-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                              onClick={() =>
                                setDeleteTarget({
                                  id: t.id,
                                  name:
                                    t.note ||
                                    (t.category_id ? catName.get(t.category_id) : "Transaction") ||
                                    "Transaction",
                                  amount: t.amount,
                                  type: t.type,
                                })
                              }
                            >
                              <Trash2 className="size-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}

            <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-muted-foreground font-medium">
              <span>
                {data.total} record{data.total === 1 ? "" : "s"} · page {data.page} of {totalPages}
              </span>
              <div className="flex gap-2 w-full sm:w-auto justify-end">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="flex-1 sm:flex-none font-bold"
                >
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="flex-1 sm:flex-none font-bold"
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        ) : (
          <EmptyState
            title="No transactions match"
            body="Try a different month or clear the filters — or add a new record right now."
            action={
              <Button
                onClick={() => {
                  setEditing(null);
                  setDialogOpen(true);
                }}
              >
                Add transaction
              </Button>
            }
          />
        )}
      </div>

      <TransactionDialog open={dialogOpen} onOpenChange={setDialogOpen} existing={editing} />

      <Dialog open={pdfDialogOpen} onOpenChange={setPdfDialogOpen}>
        <DialogContent className="w-[92vw] max-w-[380px] sm:w-full sm:max-w-md rounded-[28px] sm:rounded-[32px] p-3.5 sm:p-5 gap-2.5 sm:gap-3 max-h-[88vh] overflow-y-auto mx-auto">
          <DialogHeader className="space-y-0.5 text-left">
            <DialogTitle className="text-base sm:text-lg font-extrabold tracking-tight text-foreground flex items-center gap-2">
              <FileText className="size-5 text-foreground/70" /> Generate PDF Statement
            </DialogTitle>
            <DialogDescription className="text-[11px] sm:text-xs text-muted-foreground font-medium">
              Select any month below to generate and download a branded PDF financial statement with
              category breakdown.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-1">
            <div className="space-y-2">
              <Label className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Select Month
              </Label>
              <MonthPicker value={pdfMonth} onChange={setPdfMonth} months={24} />
            </div>
          </div>

          <DialogFooter className="flex flex-row items-center gap-2 pt-2 sm:pt-3 sm:space-x-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => setPdfDialogOpen(false)}
              className="w-1/3 min-w-[75px] h-9 sm:h-10 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 font-extrabold gap-1 bg-card border border-border text-foreground hover:bg-secondary hover:border-primary/50 shadow-sm rounded-full cursor-pointer text-xs sm:text-sm shrink-0"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => handleGeneratePdfForMonth(pdfMonth)}
              disabled={isGeneratingPdf}
              className="w-2/3 flex-1 h-9 sm:h-10 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 font-extrabold gap-1.5 bg-primary dark:bg-white hover:bg-primary-hover dark:hover:bg-slate-100 text-white dark:text-[#0c0d0e] shadow-md border-0 rounded-full text-[11px] sm:text-xs cursor-pointer px-2 sm:px-3"
            >
              <Download className="size-3.5 sm:size-4 shrink-0" /> Download PDF Statement
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Mobile-Responsive Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent className="w-[92vw] max-w-[380px] sm:w-full sm:max-w-md rounded-[28px] sm:rounded-[32px] p-3.5 sm:p-5 glass-card border border-border/50 bg-card/95 backdrop-blur-xl shadow-2xl">
          <AlertDialogHeader className="text-left space-y-2">
            <AlertDialogTitle className="flex items-center gap-2.5 text-base sm:text-lg font-extrabold text-foreground">
              <div className="size-9 rounded-xl bg-destructive/15 border border-destructive/30 flex items-center justify-center shrink-0">
                <Trash2 className="size-4 text-destructive" />
              </div>
              Confirm Deletion
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs sm:text-sm font-medium text-muted-foreground leading-relaxed pt-1">
              Are you sure you want to delete{" "}
              <span className="font-bold text-foreground">"{deleteTarget?.name}"</span>{" "}
              {deleteTarget && (
                <span
                  className={`font-extrabold ${deleteTarget.type === "income" ? "text-emerald-400" : "text-destructive"}`}
                >
                  ({deleteTarget.type === "income" ? "+" : "-"}
                  {formatMoney(deleteTarget.amount, currency)})
                </span>
              )}
              ? This record will be permanently removed from your ledger.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="grid grid-cols-2 gap-2.5 sm:gap-3 mt-5">
            <AlertDialogCancel
              onClick={() => setDeleteTarget(null)}
              className="w-full font-bold rounded-full text-xs sm:text-sm h-10 border-border/60 hover:bg-secondary cursor-pointer mt-0"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={removeMutation.isPending}
              onClick={(e) => {
                e.preventDefault();
                if (removeMutation.isPending) return;
                if (deleteTarget) {
                  removeMutation.mutate(deleteTarget.id);
                }
              }}
              className="w-full font-bold rounded-full bg-red-700 text-white hover:bg-red-800 text-xs sm:text-sm h-10 gap-2 cursor-pointer shadow-none border-0 outline-none focus-visible:ring-0 focus-visible:ring-offset-0 disabled:opacity-50"
            >
              {removeMutation.isPending ? (
                <span className="flex items-center gap-1.5">
                  <Loader2 className="size-3.5 animate-spin" /> Deleting…
                </span>
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}
