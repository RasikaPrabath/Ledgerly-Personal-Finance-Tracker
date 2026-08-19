import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Calendar, FileText, Tag, Wallet, TrendingDown, TrendingUp } from "lucide-react";
import { createTransaction, updateTransaction } from "@/lib/finance.functions";
import { categoriesQuery } from "@/lib/queries";
import { transactionInput } from "@/lib/schemas";
import { todayISO } from "@/lib/dates";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export type EditableTransaction = {
  id: string;
  type: "income" | "expense";
  amount: number;
  occurred_on: string;
  category_id: string | null;
  note: string | null;
};

export function TransactionDialog({
  open,
  onOpenChange,
  existing,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  existing?: EditableTransaction | null;
}) {
  const queryClient = useQueryClient();
  const { data: categories = [] } = useQuery(categoriesQuery());
  const create = useServerFn(createTransaction);
  const update = useServerFn(updateTransaction);

  const [type, setType] = useState<"income" | "expense">("expense");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(todayISO());
  const [categoryId, setCategoryId] = useState<string>("none");
  const [note, setNote] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setType(existing?.type ?? "expense");
    setAmount(existing ? String(existing.amount) : "");
    setDate(existing?.occurred_on ?? todayISO());
    setCategoryId(existing?.category_id ?? "none");
    setNote(existing?.note ?? "");
    setFieldErrors({});
  }, [open, existing]);

  const mutation = useMutation({
    mutationFn: async () => {
      setFieldErrors({});
      const numAmount = amount.trim() === "" ? NaN : Number(amount);
      const selectedCat = categoryId === "none" ? "" : categoryId;
      const parsed = transactionInput.safeParse({
        type,
        amount: numAmount,
        occurred_on: date,
        category_id: selectedCat,
        note: note || null,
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
        throw new Error(parsed.error.issues[0]?.message ?? "Check the form for errors");
      }
      if (existing) await update({ data: { ...parsed.data, id: existing.id } });
      else await create({ data: parsed.data });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["budgets"] });
      toast.success(existing ? "Transaction updated" : "Transaction added");
      onOpenChange(false);
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Failed to save"),
  });

  const visible = categories.filter((c) => c.kind === type);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[90vw] max-w-[350px] sm:w-full sm:max-w-md p-3.5 sm:p-6 gap-2.5 sm:gap-4 max-h-[92vh] overflow-y-auto mx-auto">
        <DialogHeader className="space-y-0.5 text-left">
          <DialogTitle className="text-base sm:text-xl font-extrabold tracking-tight text-foreground">
            {existing ? "Edit transaction" : "Add transaction"}
          </DialogTitle>
          <DialogDescription className="text-[11px] sm:text-sm text-muted-foreground font-medium">
            Record what moved, when it moved, and which category it belongs to.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            mutation.mutate();
          }}
          className="space-y-2.5 sm:space-y-4"
        >
          <div className="space-y-2.5 sm:space-y-4 my-0.5">
            {/* Outline Button Style Toggle */}
            <div className="grid grid-cols-2 gap-2">
              {(["expense", "income"] as const).map((t) => {
                const isActive = type === t;
                const isExpense = t === "expense";
                const Icon = isExpense ? TrendingDown : TrendingUp;

                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setType(t);
                      setCategoryId("none");
                    }}
                    className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-full text-sm font-bold capitalize transition-all duration-200 cursor-pointer border-2 ${
                      isActive
                        ? isExpense
                          ? "border-[#ff453a] text-[#ff453a] bg-[#ff453a]/10"
                          : "border-emerald-500 text-emerald-500 bg-emerald-500/5"
                        : "border-border text-muted-foreground hover:border-border/80 hover:text-foreground bg-transparent"
                    }`}
                  >
                    <Icon className="size-4 shrink-0" />
                    {t}
                  </button>
                );
              })}
            </div>

            <div className="grid gap-2.5 sm:gap-3.5 sm:grid-cols-2">
              <div className="space-y-1">
                <Label
                  htmlFor="amount"
                  className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5"
                >
                  <Wallet className="size-3 sm:size-3.5 text-primary" /> Amount
                </Label>
                <Input
                  id="amount"
                  inputMode="decimal"
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    if (fieldErrors["amount"]) setFieldErrors((prev) => ({ ...prev, amount: "" }));
                  }}
                  placeholder="0.00"
                  className={`h-8 sm:h-10 text-xs sm:text-sm ${fieldErrors["amount"] ? "border-destructive focus-visible:ring-destructive" : ""}`}
                />
                {fieldErrors["amount"] && (
                  <p className="text-[10px] sm:text-xs font-semibold text-destructive">
                    {fieldErrors["amount"]}
                  </p>
                )}
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="date"
                    className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5"
                  >
                    <Calendar className="size-3 sm:size-3.5 text-primary" /> Date
                  </Label>
                  <div className="flex items-center gap-0.5 bg-transparent p-0.5 rounded-lg border border-border">
                    <button
                      type="button"
                      onClick={() => {
                        setDate(todayISO());
                        if (fieldErrors["occurred_on"])
                          setFieldErrors((prev) => ({ ...prev, occurred_on: "" }));
                      }}
                      className={`px-2 py-0.5 rounded-md text-[9px] sm:text-[10px] transition-all cursor-pointer ${
                        date === todayISO()
                          ? "bg-[#1c1c1e] text-white dark:bg-white dark:text-[#0c0d0e] shadow-xs font-bold"
                          : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white font-medium"
                      }`}
                    >
                      Today
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const d = new Date();
                        d.setDate(d.getDate() - 1);
                        const y = d.getFullYear();
                        const m = String(d.getMonth() + 1).padStart(2, "0");
                        const day = String(d.getDate()).padStart(2, "0");
                        setDate(`${y}-${m}-${day}`);
                        if (fieldErrors["occurred_on"])
                          setFieldErrors((prev) => ({ ...prev, occurred_on: "" }));
                      }}
                      className={`px-2 py-0.5 rounded-md text-[9px] sm:text-[10px] transition-all cursor-pointer ${
                        (() => {
                          const d = new Date();
                          d.setDate(d.getDate() - 1);
                          const yest = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
                          return date === yest;
                        })()
                          ? "bg-[#1c1c1e] text-white dark:bg-white dark:text-[#0c0d0e] shadow-xs font-bold"
                          : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white font-medium"
                      }`}
                    >
                      Yesterday
                    </button>
                  </div>
                </div>
                <Input
                  id="date"
                  type="date"
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    if (fieldErrors["occurred_on"])
                      setFieldErrors((prev) => ({ ...prev, occurred_on: "" }));
                  }}
                  className={`h-8 sm:h-10 text-xs sm:text-sm ${fieldErrors["occurred_on"] ? "border-destructive focus-visible:ring-destructive" : ""}`}
                />
                {fieldErrors["occurred_on"] && (
                  <p className="text-[10px] sm:text-xs font-semibold text-destructive">
                    {fieldErrors["occurred_on"]}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Tag className="size-3 sm:size-3.5 text-primary" /> Category
              </Label>
              <Select
                value={categoryId}
                onValueChange={(v) => {
                  setCategoryId(v);
                  if (fieldErrors["category_id"])
                    setFieldErrors((prev) => ({ ...prev, category_id: "" }));
                }}
              >
                <SelectTrigger
                  className={`h-8 sm:h-10 text-xs sm:text-sm ${fieldErrors["category_id"] ? "border-destructive focus-visible:ring-destructive" : ""}`}
                >
                  <SelectValue placeholder="Choose a category" />
                </SelectTrigger>
                <SelectContent>
                  {visible.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldErrors["category_id"] && (
                <p className="text-[10px] sm:text-xs font-semibold text-destructive">
                  {fieldErrors["category_id"]}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <Label
                  htmlFor="note"
                  className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5"
                >
                  <FileText className="size-3 sm:size-3.5 text-primary" /> Note
                </Label>
                <span className="text-[9px] sm:text-[10px] text-muted-foreground">
                  {note.length}/300
                </span>
              </div>
              <Textarea
                id="note"
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  if (fieldErrors["note"]) setFieldErrors((prev) => ({ ...prev, note: "" }));
                }}
                placeholder="Lunch with the team"
                maxLength={300}
                rows={2}
                className={`min-h-[48px] sm:min-h-[60px] text-xs sm:text-sm py-1.5 ${fieldErrors["note"] ? "border-destructive focus-visible:ring-destructive" : ""}`}
              />
              {fieldErrors["note"] && (
                <p className="text-[10px] sm:text-xs font-semibold text-destructive">
                  {fieldErrors["note"]}
                </p>
              )}
            </div>
          </div>

          <DialogFooter className="grid grid-cols-2 gap-2.5 pt-2 sm:pt-3 sm:space-x-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="w-full h-8 sm:h-10 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 font-semibold gap-1.5 bg-card border border-border text-foreground hover:bg-secondary hover:border-primary/50 shadow-sm rounded-full text-xs sm:text-sm cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={mutation.isPending}
              className="w-full h-8 sm:h-10 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 font-extrabold gap-1.5 bg-[#1c1c1e] dark:bg-white hover:bg-[#2a2a2e] dark:hover:bg-slate-100 text-white dark:text-[#0c0d0e] shadow-md border-0 rounded-full text-xs sm:text-sm cursor-pointer"
            >
              {existing ? "Save changes" : "Add transaction"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
