import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { MonthPicker } from "@/components/month-picker";
import { EmptyState } from "@/components/stat-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
      const parsed = budgetInput.safeParse({
        category_id: categoryId,
        month,
        limit_amount: Number(limit),
      });
      if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Check the form");
      await save({ data: parsed.data });
    },
    onSuccess: () => {
      invalidate();
      setLimit("");
      toast.success("Budget saved");
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not save budget"),
  });

  const removeMutation = useMutation({
    mutationFn: (id: string) => remove({ data: { id } }),
    onSuccess: () => {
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
      <section className="rounded-2xl border border-border bg-card p-5">
        <h2 className="font-semibold">Set a budget</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <div className="space-y-2">
            <Label>Category</Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger>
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
          </div>
          <div className="space-y-2">
            <Label htmlFor="limit">Monthly limit</Label>
            <Input
              id="limit"
              inputMode="decimal"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              placeholder="25000"
            />
          </div>
          <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>
            Save budget
          </Button>
        </div>
      </section>

      <section className="mt-6">
        {isPending ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : budgets.length ? (
          <ul className="grid gap-4 md:grid-cols-2">
            {budgets.map((b) => {
              const pct = Math.min(100, Math.round((b.spent / b.limit_amount) * 100));
              const left = b.limit_amount - b.spent;
              return (
                <li key={b.id} className="rounded-2xl border border-border bg-card p-5">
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
                      onClick={() => removeMutation.mutate(b.id)}
                    >
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </div>
                  <Progress
                    value={pct}
                    className="mt-4"
                    indicatorClassName={
                      pct >= 100 ? "bg-destructive" : pct >= 80 ? "bg-warning" : undefined
                    }
                  />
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
    </AppShell>
  );
}
