import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { MonthPicker } from "@/components/month-picker";
import { EmptyState } from "@/components/stat-card";
import {
  TransactionDialog,
  type EditableTransaction,
} from "@/components/transaction-dialog";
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
import { categoriesQuery, profileQuery, transactionsQuery } from "@/lib/queries";
import { deleteTransaction } from "@/lib/finance.functions";
import { currentMonth } from "@/lib/dates";
import { formatMoney } from "@/lib/money";

export const Route = createFileRoute("/_authenticated/transactions")({
  head: () => ({
    meta: [
      { title: "Transactions — Ledgerly" },
      {
        name: "description",
        content: "Search, filter and edit every income and expense record in your ledger.",
      },
      { property: "og:title", content: "Transactions — Ledgerly" },
      { property: "og:description", content: "Search, filter and edit your income and expenses." },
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
  const [editing, setEditing] = useState<EditableTransaction | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const queryClient = useQueryClient();
  const { data: profile } = useQuery(profileQuery());
  const { data: categories = [] } = useQuery(categoriesQuery());
  const currency = profile?.currency ?? "LKR";

  const { data, isPending } = useQuery(
    transactionsQuery({
      month,
      ...(type === "all" ? {} : { type }),
      ...(categoryId === "all" ? {} : { category_id: categoryId }),
      ...(search.trim() ? { search: search.trim() } : {}),
      page,
      pageSize: 20,
    }),
  );

  const remove = useServerFn(deleteTransaction);
  const removeMutation = useMutation({
    mutationFn: (id: string) => remove({ data: { id } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Transaction deleted");
    },
    onError: () => toast.error("Could not delete that transaction"),
  });

  const catName = new Map(categories.map((c) => [c.id, c.name]));
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <AppShell
      title="Transactions"
      description="Every record in your ledger, filterable by month, type and category."
      actions={
        <Button
          onClick={() => {
            setEditing(null);
            setDialogOpen(true);
          }}
        >
          <Plus className="size-4" /> Add
        </Button>
      }
    >
      <div className="flex flex-wrap gap-3">
        <MonthPicker
          value={month}
          onChange={(m) => {
            setMonth(m);
            setPage(1);
          }}
        />
        <Select
          value={type}
          onValueChange={(v) => {
            setType(v as typeof type);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-[150px]">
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
          <SelectTrigger className="w-[180px]">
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
        <Input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search notes…"
          className="w-full sm:w-[220px]"
          maxLength={120}
        />
      </div>

      <div className="mt-6">
        {isPending ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : data && data.rows.length > 0 ? (
          <>
            <div className="overflow-hidden rounded-2xl border border-border/30 bg-card/45 backdrop-blur-md shadow-sm">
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
                      <TableCell className="tabular whitespace-nowrap">{t.occurred_on}</TableCell>
                      <TableCell className="max-w-[240px] truncate">{t.note || "—"}</TableCell>
                      <TableCell>{t.category_id ? catName.get(t.category_id) : "—"}</TableCell>
                      <TableCell className="capitalize text-muted-foreground">{t.source}</TableCell>
                      <TableCell
                        className={`tabular text-right font-medium ${
                          t.type === "income" ? "text-primary" : "text-destructive"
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
                            onClick={() => removeMutation.mutate(t.id)}
                          >
                            <Trash2 className="size-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
              <span>
                {data.total} record{data.total === 1 ? "" : "s"} · page {data.page} of {totalPages}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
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
    </AppShell>
  );
}
