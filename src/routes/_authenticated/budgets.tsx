import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { MonthPicker } from "@/components/month-picker";
import { BudgetBar, EmptyState } from "@/components/stat-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { budgetsQuery, categoriesQuery, profileQuery } from "@/lib/queries";
import { deleteBudget, upsertBudget } from "@/lib/finance.functions";
import { budgetInput } from "@/lib/schemas";
import { currentMonth, monthLabel } from "@/lib/dates";
import { formatMoney } from "@/lib/money";

export const Route = createFileRoute("/_authenticated/budgets")({
  head: () => ({
    meta: [
      { title: "Budgets — Ledgerly" },
      {
        name: "description",
        content: "Set a monthly spending ceiling per category and track how much room is left.",
      },
      { property: "og:title", content: "Budgets — Ledgerly" },
      { property: "og:description", content: "Monthly category limits with live spend tracking." },
    ],
  }),
  component: BudgetsPage,
});

function BudgetsPage() {
  const [month, setMonth] = useState(currentMonth());
  const [categoryId, setCategoryId] = useState("");
  const [limit, setLimit] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);

  const queryClient = useQueryClient();
  const { data: profile } = useQuery(profileQuery());
  const { data: categories = [] } = useQuery(categoriesQuery());
  const { data: budgets = [], isPending } = useQuery(budgetsQuery(month));
  const currency = profile?.currency ?? "LKR";

  const save = useServerFn(upsertBudget);
  const remove = useServerFn(deleteBudget);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["budgets"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      setFieldErrors({});
      const numLimit = limit.trim() === "" ? NaN : Number(limit);
      const parsed = budgetInput.safeParse({
        category_id: categoryId,
        month,
        limit_amount: numLimit,
      });

      if (!parsed.success) {
        const errors: Record<string, string> = {};
        for (const issue of parsed.error.issues) {
          const field = issue.path[0] as string;
          if (field && !errors[field]) {
            errors[field] = issue.message;
          }
        }
        setFieldErrors(errors);
        throw new Error(parsed.error.issues[0]?.message ?? "Please check the form for errors");
      }
      await save({ data: parsed.data });
    },
    onMutate: async () => {
      const numLimit = limit.trim() === "" ? NaN : Number(limit);
      const parsed = budgetInput.safeParse({
        category_id: categoryId,
        month,
        limit_amount: numLimit,
      });

      if (!parsed.success) return;

      await queryClient.cancelQueries({ queryKey: ["budgets", month] });
      const previousBudgets = queryClient.getQueryData(["budgets", month]);
      queryClient.setQueryData(["budgets", month], (old: any[] = []) => {
        const existing = old.find((b) => b.category_id === categoryId);
        if (existing) {
          return old.map((b) => (b.category_id === categoryId ? { ...b, limit_amount: numLimit } : b));
        }
        return [
          ...old,
          {
            id: `temp-${Date.now()}`,
            category_id: categoryId,
            month,
            limit_amount: numLimit,
            spent: 0,
          },
        ];
      });

      setLimit("");
      return { previousBudgets };
    },
    onError: (e, _vars, context) => {
      if (context?.previousBudgets) {
        queryClient.setQueryData(["budgets", month], context.previousBudgets);
      }
      toast.error(e instanceof Error ? e.message : "Could not save budget");
    },
    onSuccess: () => {
      invalidate();
      setFieldErrors({});
      toast.success("Budget saved");
    },
  });

  const removeMutation = useMutation({
    mutationFn: (id: string) => remove({ data: { id } }),
    onMutate: async (deletedId: string) => {
      await queryClient.cancelQueries({ queryKey: ["budgets", month] });
      const previousBudgets = queryClient.getQueryData(["budgets", month]);
      queryClient.setQueryData(["budgets", month], (old: any[] = []) =>
        old.filter((b) => b.id !== deletedId),
      );
      return { previousBudgets };
    },
    onError: (_err, _id, context) => {
      if (context?.previousBudgets) {
        queryClient.setQueryData(["budgets", month], context.previousBudgets);
      }
      toast.error("Could not delete budget");
    },
    onSuccess: () => {
      setDeleteTarget(null);
      invalidate();
      toast.success("Budget removed");
    },
  });

  const expenseCats = categories.filter((c) => c.kind === "expense");
  const catName = new Map(categories.map((c) => [c.id, c.name]));

  return (
    <AppShell
      title="Budgets"
      description={`Category ceilings for ${monthLabel(month)}.`}
      actions={<MonthPicker value={month} onChange={setMonth} />}
    >
      <section className="rounded-2xl border border-white/10 glass-card p-4 sm:p-5">
        <h2 className="text-base sm:text-lg font-bold">Set a budget</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <div className="space-y-1.5">
            <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Category
            </Label>
            <Select
              value={categoryId}
              onValueChange={(val) => {
                setCategoryId(val);
                if (fieldErrors["category_id"])
                  setFieldErrors((prev) => ({ ...prev, category_id: "" }));
              }}
            >
              <SelectTrigger
                className={`h-11 sm:h-10 text-sm ${
                  fieldErrors["category_id"]
                    ? "border-destructive focus-visible:ring-destructive"
                    : ""
                }`}
              >
                <SelectValue placeholder="Choose a category" />
              </SelectTrigger>
              <SelectContent>
                {expenseCats.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {fieldErrors["category_id"] && (
              <p className="text-xs font-semibold text-destructive mt-1">
                {fieldErrors["category_id"]}
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label
              htmlFor="limit"
              className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
            >
              Monthly limit
            </Label>
            <Input
              id="limit"
              inputMode="decimal"
              value={limit}
              onChange={(e) => {
                setLimit(e.target.value);
                if (fieldErrors["limit_amount"])
                  setFieldErrors((prev) => ({ ...prev, limit_amount: "" }));
              }}
              placeholder="25000"
              className={`h-11 sm:h-10 text-sm font-semibold ${
                fieldErrors["limit_amount"]
                  ? "border-destructive focus-visible:ring-destructive"
                  : ""
              }`}
            />
            {fieldErrors["limit_amount"] && (
              <p className="text-xs font-semibold text-destructive mt-1">
                {fieldErrors["limit_amount"]}
              </p>
            )}
          </div>
          <Button
            onClick={() => {
              if (saveMutation.isPending) return;
              saveMutation.mutate();
            }}
            disabled={saveMutation.isPending}
            className="w-full sm:w-auto h-11 sm:h-10 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 font-extrabold gap-1.5 bg-primary dark:bg-white hover:bg-primary-hover dark:hover:bg-slate-100 text-white dark:text-[#0c0d0e] shadow-md border-0 rounded-full text-sm cursor-pointer disabled:opacity-50"
          >
            {saveMutation.isPending ? "Saving…" : "Save budget"}
          </Button>
        </div>
      </section>

      <section className="mt-6">
        {isPending ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : budgets.length ? (
          <ul className="grid gap-4 md:grid-cols-2">
            {budgets.map((b) => {
              const safeLimit = Math.max(1, b.limit_amount);
              const pct = Math.min(100, Math.round((b.spent / safeLimit) * 100));
              const left = b.limit_amount - b.spent;
              return (
                <li key={b.id} className="rounded-2xl border border-white/10 glass-card p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">{catName.get(b.category_id) ?? "Category"}</p>
                      <p className="mt-1 text-sm text-muted-foreground tabular">
                        {formatMoney(b.spent, currency)} of {formatMoney(b.limit_amount, currency)}
                      </p>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label="Remove budget"
                      disabled={removeMutation.isPending}
                      className="size-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                      onClick={() =>
                        setDeleteTarget({
                          id: b.id,
                          name: catName.get(b.category_id) ?? "Category",
                        })
                      }
                    >
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </div>
                  <div className="mt-4">
                    <BudgetBar percent={pct} />
                  </div>
                  <p
                    className={`mt-2 text-xs tabular ${
                      left < 0 ? "text-destructive" : "text-muted-foreground"
                    }`}
                  >
                    {left < 0
                      ? `${formatMoney(Math.abs(left), currency)} over budget`
                      : `${formatMoney(left, currency)} left`}
                  </p>
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState
            title="No budgets for this month"
            body="Pick a category above and give it a monthly ceiling. Progress bars turn amber at 80% and red when you go over."
          />
        )}
      </section>

      {/* Delete Budget Confirmation Dialog */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent className="w-[92vw] max-w-[380px] sm:w-full sm:max-w-md rounded-[28px] sm:rounded-[32px] p-3.5 sm:p-5 glass-card border border-border/50 bg-card/95 backdrop-blur-xl shadow-2xl">
          <AlertDialogHeader className="text-left space-y-2">
            <AlertDialogTitle className="flex items-center gap-2.5 text-base sm:text-lg font-extrabold text-foreground">
              <div className="size-9 rounded-xl bg-destructive/15 border border-destructive/30 flex items-center justify-center shrink-0">
                <Trash2 className="size-4 text-destructive" />
              </div>
              Delete Budget Ceiling?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs sm:text-sm font-medium text-muted-foreground leading-relaxed pt-1">
              Are you sure you want to remove the monthly spending limit for{" "}
              <span className="font-bold text-foreground">"{deleteTarget?.name}"</span>?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="grid grid-cols-2 gap-2.5 sm:gap-3 mt-5">
            <AlertDialogCancel
              disabled={removeMutation.isPending}
              onClick={() => setDeleteTarget(null)}
              className="w-full font-bold rounded-full text-xs sm:text-sm h-10 border-border/60 hover:bg-secondary cursor-pointer mt-0 disabled:opacity-50"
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
              {removeMutation.isPending ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}
