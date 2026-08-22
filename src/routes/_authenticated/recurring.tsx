import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Play, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/stat-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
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
import { categoriesQuery, profileQuery, recurringQuery } from "@/lib/queries";
import {
  createRecurring,
  deleteRecurring,
  materializeDueRecurring,
  updateRecurring,
} from "@/lib/finance.functions";
import { recurringInput } from "@/lib/schemas";
import { todayISO } from "@/lib/dates";
import { BillReminderBanner } from "@/components/bill-reminder-banner";
import { formatMoney } from "@/lib/money";

export const Route = createFileRoute("/_authenticated/recurring")({
  head: () => ({
    meta: [
      { title: "Recurring — Ledgerly" },
      {
        name: "description",
        content:
          "Rent, salary and subscriptions post themselves on schedule so your ledger stays complete.",
      },
      { property: "og:title", content: "Recurring — Ledgerly" },
      { property: "og:description", content: "Automatic weekly, monthly and yearly transactions." },
    ],
  }),
  component: RecurringPage,
});

function RecurringPage() {
  const queryClient = useQueryClient();
  const { data: profile } = useQuery(profileQuery());
  const { data: categories = [] } = useQuery(categoriesQuery());
  const { data: rules = [], isPending } = useQuery(recurringQuery());
  const currency = profile?.currency ?? "LKR";

  const [label, setLabel] = useState("");
  const [type, setType] = useState<"income" | "expense">("expense");
  const [amount, setAmount] = useState("");
  const [frequency, setFrequency] = useState<"weekly" | "monthly" | "yearly">("monthly");
  const [categoryId, setCategoryId] = useState("none");
  const [startDate, setStartDate] = useState(todayISO());
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);

  const create = useServerFn(createRecurring);
  const update = useServerFn(updateRecurring);
  const remove = useServerFn(deleteRecurring);
  const runNow = useServerFn(materializeDueRecurring);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["recurring"] });
    queryClient.invalidateQueries({ queryKey: ["transactions"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  };

  const createMutation = useMutation({
    mutationFn: async () => {
      setFieldErrors({});
      const numAmount = amount.trim() === "" ? NaN : Number(amount);
      const parsed = recurringInput.safeParse({
        label,
        type,
        amount: numAmount,
        frequency,
        category_id: categoryId === "none" ? null : categoryId,
        start_date: startDate,
        active: true,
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
      await create({ data: parsed.data });
    },
    onSuccess: () => {
      invalidate();
      setLabel("");
      setAmount("");
      setFieldErrors({});
      toast.success("Recurring rule created");
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not create rule"),
  });

  const toggleMutation = useMutation({
    mutationFn: async (rule: (typeof rules)[number]) =>
      update({
        data: {
          id: rule.id,
          label: rule.label,
          type: rule.type,
          amount: rule.amount,
          frequency: rule.frequency,
          category_id: rule.category_id,
          start_date: rule.start_date,
          end_date: rule.end_date,
          active: !rule.active,
        },
      }),
    onMutate: async (rule) => {
      await queryClient.cancelQueries({ queryKey: ["recurring"] });
      const previousRules = queryClient.getQueryData(["recurring"]);
      queryClient.setQueryData(["recurring"], (old: any[] = []) =>
        old.map((r) => (r.id === rule.id ? { ...r, active: !r.active } : r)),
      );
      return { previousRules };
    },
    onError: (_err, _vars, context) => {
      if (context?.previousRules) {
        queryClient.setQueryData(["recurring"], context.previousRules);
      }
      toast.error("Could not update rule");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recurring"], refetchType: "none" });
    },
  });

  const removeMutation = useMutation({
    mutationFn: (id: string) => remove({ data: { id } }),
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: ["recurring"] });
      const previousRules = queryClient.getQueryData(["recurring"]);
      queryClient.setQueryData(["recurring"], (old: any[] = []) =>
        old.filter((r) => r.id !== id),
      );
      return { previousRules };
    },
    onError: (_err, _id, context) => {
      if (context?.previousRules) {
        queryClient.setQueryData(["recurring"], context.previousRules);
      }
      toast.error("Could not delete rule");
    },
    onSuccess: () => {
      setDeleteTarget(null);
      invalidate();
      toast.success("Rule deleted");
    },
  });

  const runMutation = useMutation({
    mutationFn: () => runNow({}),
    onSuccess: (res) => {
      invalidate();
      toast.success(
        res.created > 0 ? `Created ${res.created} transaction(s)` : "Nothing was due right now",
      );
    },
  });

  const visibleCats = categories.filter((c) => c.kind === type);
  const catName = new Map(categories.map((c) => [c.id, c.name]));

  return (
    <AppShell
      title="Recurring"
      description="Bills and income that repeat. Ledgerly posts them automatically when they fall due."
      showHideToggle={false}
      actions={
        <Button
          variant="secondary"
          onClick={() => runMutation.mutate()}
          disabled={runMutation.isPending}
          className="hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 font-extrabold gap-1.5 bg-white dark:bg-white/5 backdrop-blur-md border border-gray-200 text-gray-700 dark:text-foreground hover:bg-gray-50 hover:border-emerald-500 dark:hover:border-emerald-400/60 hover:text-emerald-700 dark:hover:text-emerald-300 shadow-none"
        >
          <Play className="size-4" /> Check & Run Due Now
        </Button>
      }
    >
      {/* Smart Bill Reminders */}
      <BillReminderBanner variant="section" />

      <section className="rounded-2xl border border-white/10 glass-card p-4 sm:p-5 overflow-hidden max-w-full">
        <h2 className="font-semibold">New recurring rule</h2>
        <div className="mt-4 grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 w-full max-w-full overflow-hidden">
          <div className="space-y-2 w-full max-w-full min-w-0">
            <Label htmlFor="label">Name</Label>
            <Input
              id="label"
              value={label}
              onChange={(e) => {
                setLabel(e.target.value);
                if (fieldErrors["label"]) setFieldErrors((prev) => ({ ...prev, label: "" }));
              }}
              placeholder="Rent"
              maxLength={60}
              className={`w-full max-w-full min-w-0 ${
                fieldErrors["label"] ? "border-destructive focus-visible:ring-destructive" : ""
              }`}
            />
            {fieldErrors["label"] && (
              <p className="text-xs font-semibold text-destructive">{fieldErrors["label"]}</p>
            )}
          </div>
          <div className="space-y-2 w-full max-w-full min-w-0">
            <Label>Type</Label>
            <Select
              value={type}
              onValueChange={(v) => {
                setType(v as typeof type);
                setCategoryId("none");
              }}
            >
              <SelectTrigger className="w-full max-w-full min-w-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="expense">Expense</SelectItem>
                <SelectItem value="income">Income</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2 w-full max-w-full min-w-0">
            <Label htmlFor="ramount">Amount</Label>
            <Input
              id="ramount"
              inputMode="decimal"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                if (fieldErrors["amount"]) setFieldErrors((prev) => ({ ...prev, amount: "" }));
              }}
              placeholder="45000"
              className={`w-full max-w-full min-w-0 ${
                fieldErrors["amount"] ? "border-destructive focus-visible:ring-destructive" : ""
              }`}
            />
            {fieldErrors["amount"] && (
              <p className="text-xs font-semibold text-destructive">{fieldErrors["amount"]}</p>
            )}
          </div>
          <div className="space-y-2 w-full max-w-full min-w-0">
            <Label>Frequency</Label>
            <Select value={frequency} onValueChange={(v) => setFrequency(v as typeof frequency)}>
              <SelectTrigger className="w-full max-w-full min-w-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
                <SelectItem value="yearly">Yearly</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2 w-full max-w-full min-w-0">
            <Label>Category</Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger className="w-full max-w-full min-w-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Uncategorised</SelectItem>
                {visibleCats.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2 w-full max-w-full min-w-0">
            <Label htmlFor="start">Starts on</Label>
            <Input
              id="start"
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                if (fieldErrors["start_date"])
                  setFieldErrors((prev) => ({ ...prev, start_date: "" }));
              }}
              className={
                fieldErrors["start_date"] ? "border-destructive focus-visible:ring-destructive" : ""
              }
            />
            {fieldErrors["start_date"] && (
              <p className="text-xs font-semibold text-destructive">{fieldErrors["start_date"]}</p>
            )}
          </div>
        </div>
        <Button
          className="mt-5 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 font-extrabold gap-1.5 bg-primary dark:bg-white hover:bg-primary-hover dark:hover:bg-slate-100 text-white dark:text-[#0c0d0e] shadow-md border-0 rounded-full cursor-pointer disabled:opacity-50"
          onClick={() => {
            if (createMutation.isPending) return;
            createMutation.mutate();
          }}
          disabled={createMutation.isPending}
        >
          {createMutation.isPending ? "Creating…" : "Create rule"}
        </Button>
      </section>

      <section className="mt-6">
        {isPending ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : rules.length ? (
          <ul className="grid gap-4 md:grid-cols-2">
            {rules.map((r) => (
              <li key={r.id} className="rounded-2xl border border-white/10 glass-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{r.label}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      <span className="capitalize">{r.frequency}</span> ·{" "}
                      {r.category_id ? catName.get(r.category_id) : "Uncategorised"}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">Next run: {r.next_run_on}</p>
                  </div>
                  <span
                    className={`tabular font-medium ${
                      r.type === "income" ? "text-emerald-400" : "text-destructive"
                    }`}
                  >
                    {r.type === "income" ? "+" : "-"}
                    {formatMoney(r.amount, currency)}
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <label className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Switch checked={r.active} onCheckedChange={() => toggleMutation.mutate(r)} />
                    {r.active ? "Active" : "Paused"}
                  </label>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label="Delete rule"
                    disabled={removeMutation.isPending}
                    className="size-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                    onClick={() => setDeleteTarget({ id: r.id, name: r.label })}
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title="No recurring rules yet"
            body="Add rent, salary or a subscription above and Ledgerly will keep posting it for you."
          />
        )}
      </section>

      {/* Delete Recurring Rule Confirmation Dialog */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent className="w-[92vw] max-w-[380px] sm:w-full sm:max-w-md rounded-[28px] sm:rounded-[32px] p-3.5 sm:p-5 glass-card border border-border/50 bg-card/95 backdrop-blur-xl shadow-2xl">
          <AlertDialogHeader className="text-left space-y-2">
            <AlertDialogTitle className="flex items-center gap-2.5 text-base sm:text-lg font-extrabold text-foreground">
              <div className="size-9 rounded-xl bg-destructive/15 border border-destructive/30 flex items-center justify-center shrink-0">
                <Trash2 className="size-4 text-destructive" />
              </div>
              Delete Recurring Rule?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs sm:text-sm font-medium text-muted-foreground leading-relaxed pt-1">
              Are you sure you want to delete the recurring rule for{" "}
              <span className="font-bold text-foreground">"{deleteTarget?.name}"</span>? No future
              transactions will be generated.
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
