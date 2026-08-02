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
import { categoriesQuery, profileQuery, recurringQuery } from "@/lib/queries";
import {
  createRecurring,
  deleteRecurring,
  materializeDueRecurring,
  updateRecurring,
} from "@/lib/finance.functions";
import { recurringInput } from "@/lib/schemas";
import { todayISO } from "@/lib/dates";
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
    onSuccess: invalidate,
  });

  const removeMutation = useMutation({
    mutationFn: (id: string) => remove({ data: { id } }),
    onSuccess: () => {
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
      actions={
        <Button
          variant="secondary"
          onClick={() => runMutation.mutate()}
          disabled={runMutation.isPending}
        >
          <Play className="size-4" /> Run due now
        </Button>
      }
    >
      <section className="rounded-2xl border border-border bg-card p-5">
        <h2 className="font-semibold">New recurring rule</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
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
              className={fieldErrors["label"] ? "border-destructive focus-visible:ring-destructive" : ""}
            />
            {fieldErrors["label"] && (
              <p className="text-xs font-semibold text-destructive">{fieldErrors["label"]}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label>Type</Label>
            <Select
              value={type}
              onValueChange={(v) => {
                setType(v as typeof type);
                setCategoryId("none");
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="expense">Expense</SelectItem>
                <SelectItem value="income">Income</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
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
              className={fieldErrors["amount"] ? "border-destructive focus-visible:ring-destructive" : ""}
            />
            {fieldErrors["amount"] && (
              <p className="text-xs font-semibold text-destructive">{fieldErrors["amount"]}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label>Frequency</Label>
            <Select value={frequency} onValueChange={(v) => setFrequency(v as typeof frequency)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
                <SelectItem value="yearly">Yearly</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Category</Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger>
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
          <div className="space-y-2">
            <Label htmlFor="start">Starts on</Label>
            <Input
              id="start"
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                if (fieldErrors["start_date"]) setFieldErrors((prev) => ({ ...prev, start_date: "" }));
              }}
              className={fieldErrors["start_date"] ? "border-destructive focus-visible:ring-destructive" : ""}
            />
            {fieldErrors["start_date"] && (
              <p className="text-xs font-semibold text-destructive">{fieldErrors["start_date"]}</p>
            )}
          </div>
        </div>
        <Button
          className="mt-5"
          onClick={() => createMutation.mutate()}
          disabled={createMutation.isPending}
        >
          Create rule
        </Button>
      </section>

      <section className="mt-6">
        {isPending ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : rules.length ? (
          <ul className="grid gap-4 md:grid-cols-2">
            {rules.map((r) => (
              <li key={r.id} className="rounded-2xl border border-border bg-card p-5">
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
                      r.type === "income" ? "text-primary" : "text-destructive"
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
                    onClick={() => removeMutation.mutate(r.id)}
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
    </AppShell>
  );
}
