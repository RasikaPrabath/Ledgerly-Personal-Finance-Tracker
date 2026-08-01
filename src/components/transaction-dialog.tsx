import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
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

  useEffect(() => {
    if (!open) return;
    setType(existing?.type ?? "expense");
    setAmount(existing ? String(existing.amount) : "");
    setDate(existing?.occurred_on ?? todayISO());
    setCategoryId(existing?.category_id ?? "none");
    setNote(existing?.note ?? "");
  }, [open, existing]);

  const mutation = useMutation({
    mutationFn: async () => {
      const parsed = transactionInput.safeParse({
        type,
        amount: Number(amount),
        occurred_on: date,
        category_id: categoryId === "none" ? null : categoryId,
        note: note || null,
      });
      if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Check the form");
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
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{existing ? "Edit transaction" : "Add transaction"}</DialogTitle>
          <DialogDescription>
            Record what moved, when it moved, and which category it belongs to.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2 rounded-lg bg-secondary p-1">
            {(["expense", "income"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setType(t);
                  setCategoryId("none");
                }}
                className={`rounded-md px-3 py-2 text-sm font-medium capitalize transition-colors ${
                  type === t ? "bg-card text-foreground" : "text-muted-foreground"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="amount">Amount</Label>
              <Input
                id="amount"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Category</Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Uncategorised</SelectItem>
                {visible.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="note">Note</Label>
            <Textarea
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Lunch with the team"
              maxLength={300}
              rows={2}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={() => mutation.mutate()} disabled={mutation.isPending}>
            {existing ? "Save changes" : "Add transaction"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
