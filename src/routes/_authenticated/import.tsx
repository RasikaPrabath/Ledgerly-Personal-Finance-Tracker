import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { FileSpreadsheet, Upload } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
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
import { importTransactions } from "@/lib/finance.functions";
import { importRow, type ImportRow } from "@/lib/schemas";
import { profileQuery } from "@/lib/queries";
import { formatMoney } from "@/lib/money";

export const Route = createFileRoute("/_authenticated/import")({
  head: () => ({
    meta: [
      { title: "Import CSV — Ledgerly" },
      {
        name: "description",
        content:
          "Upload a bank statement CSV, map the columns once, and Ledgerly skips duplicates for you.",
      },
      { property: "og:title", content: "Import CSV — Ledgerly" },
      {
        property: "og:description",
        content: "Bank statement import with column mapping and duplicate skipping.",
      },
    ],
  }),
  component: ImportPage,
});

const NONE = "__none__";

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let field = "";
  let row: string[] = [];
  let quoted = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else quoted = false;
      } else field += char;
      continue;
    }
    if (char === '"') quoted = true;
    else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (char !== "\r") field += char;
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((cell) => cell.trim() !== ""));
}

function normaliseDate(value: string): string | null {
  const v = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
  const dmy = v.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  if (dmy) {
    const [, d, m, y] = dmy;
    return `${y}-${m!.padStart(2, "0")}-${d!.padStart(2, "0")}`;
  }
  const parsed = Date.parse(v);
  if (!Number.isNaN(parsed)) return new Date(parsed).toISOString().slice(0, 10);
  return null;
}

function toNumber(value: string): number | null {
  const cleaned = value.replace(/[^0-9.\-()]/g, "").replace(/^\((.*)\)$/, "-$1");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

function ImportPage() {
  const queryClient = useQueryClient();
  const { data: profile } = useQuery(profileQuery());
  const currency = profile?.currency ?? "LKR";

  const [headers, setHeaders] = useState<string[]>([]);
  const [body, setBody] = useState<string[][]>([]);
  const [map, setMap] = useState({ date: "", amount: "", note: NONE, type: NONE, category: NONE });
  const [defaultType, setDefaultType] = useState<"expense" | "income">("expense");

  const run = useServerFn(importTransactions);

  function handleFile(file: File) {
    if (!file.name.toLowerCase().endsWith(".csv") && file.type !== "text/csv") {
      toast.error("Please upload a valid CSV file (.csv)");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("CSV file size exceeds 5MB limit");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const rows = parseCsv(String(reader.result ?? ""));
      if (rows.length < 2) {
        toast.error("That CSV file has no data rows");
        return;
      }
      const head = rows[0]!.map((h) => h.trim());
      setHeaders(head);
      setBody(rows.slice(1));
      const find = (needles: string[]) =>
        head.find((h) => needles.some((n) => h.toLowerCase().includes(n))) ?? "";
      setMap({
        date: find(["date", "posted"]),
        amount: find(["amount", "value", "debit"]),
        note: find(["description", "note", "detail", "narration"]) || NONE,
        type: find(["type", "direction"]) || NONE,
        category: find(["category"]) || NONE,
      });
      toast.success(`Loaded ${rows.length - 1} rows from ${file.name}`);
    };
    reader.onerror = () => {
      toast.error("Failed to read the file");
    };
    reader.readAsText(file);
  }

  const col = (name: string) => (name && name !== NONE ? headers.indexOf(name) : -1);

  const parsedRows: { row: ImportRow | null; raw: string[]; problem?: string }[] = body.map(
    (raw) => {
      const dateRaw = raw[col(map.date)] ?? "";
      const amountRaw = raw[col(map.amount)] ?? "";
      const date = normaliseDate(dateRaw);
      const amountNum = toNumber(amountRaw);
      if (!date) return { row: null, raw, problem: "Unreadable date" };
      if (amountNum === null || amountNum === 0)
        return { row: null, raw, problem: "Unreadable amount" };

      const typeCell = (raw[col(map.type)] ?? "").toLowerCase();
      const type =
        typeCell.includes("credit") || typeCell.includes("income") || typeCell.includes("deposit")
          ? "income"
          : typeCell.includes("debit") || typeCell.includes("expense")
            ? "expense"
            : amountNum < 0
              ? "expense"
              : defaultType;

      const candidate = {
        occurred_on: date,
        amount: Math.abs(amountNum),
        type,
        note: (raw[col(map.note)] ?? "").slice(0, 300) || null,
        category_name: (raw[col(map.category)] ?? "").slice(0, 40) || null,
      };
      const parsed = importRow.safeParse(candidate);
      return parsed.success
        ? { row: parsed.data, raw }
        : { row: null, raw, problem: parsed.error.issues[0]?.message ?? "Invalid row" };
    },
  );

  const valid = parsedRows.filter((r) => r.row).map((r) => r.row!) as ImportRow[];
  const invalidCount = parsedRows.length - valid.length;

  const importMutation = useMutation({
    mutationFn: async () => {
      if (!valid.length) throw new Error("No valid rows to import");
      return run({ data: { rows: valid.slice(0, 2000) } });
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success(`Imported ${res.created} · skipped ${res.skipped} duplicate(s)`);
      setHeaders([]);
      setBody([]);
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Import failed"),
  });

  const mapField = (key: keyof typeof map, label: string, optional = false) => (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Select value={map[key] || NONE} onValueChange={(v) => setMap((m) => ({ ...m, [key]: v }))}>
        <SelectTrigger>
          <SelectValue placeholder="Choose column" />
        </SelectTrigger>
        <SelectContent>
          {optional && <SelectItem value={NONE}>Not in file</SelectItem>}
          {headers.map((h) => (
            <SelectItem key={h} value={h}>
              {h}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );

  return (
    <AppShell
      title="Import CSV"
      description="Upload a bank statement, match the columns, preview the result, then import. Repeated imports skip duplicates."
    >
      <section className="rounded-2xl border border-dashed border-border bg-card/50 p-8 text-center">
        <FileSpreadsheet className="mx-auto size-8 text-primary" />
        <h2 className="mt-4 font-semibold">Choose a .csv file</h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
          Any bank export works as long as it has a date and an amount column.
        </p>
        <label className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm font-extrabold transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] bg-emerald-500/20 dark:bg-emerald-400/15 backdrop-blur-md border border-emerald-500/60 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-500/35 dark:hover:bg-emerald-400/25 hover:border-emerald-600 dark:hover:border-emerald-400/70 shadow-none">
          <Upload className="size-4" />
          Select file
          <input
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
              e.target.value = "";
            }}
          />
        </label>
      </section>

      {headers.length > 0 && (
        <>
          <section className="mt-6 rounded-2xl border border-border bg-card p-5">
            <h2 className="font-semibold">Map your columns</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {mapField("date", "Date column")}
              {mapField("amount", "Amount column")}
              {mapField("note", "Description column", true)}
              {mapField("type", "Type column", true)}
              {mapField("category", "Category column", true)}
              <div className="space-y-2">
                <Label>Default type when unknown</Label>
                <Select
                  value={defaultType}
                  onValueChange={(v) => setDefaultType(v as typeof defaultType)}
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
            </div>
          </section>

          <section className="mt-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                {valid.length} row{valid.length === 1 ? "" : "s"} ready
                {invalidCount > 0 ? ` · ${invalidCount} will be skipped` : ""}
              </p>
              <Button
                onClick={() => importMutation.mutate()}
                disabled={!valid.length || importMutation.isPending}
              >
                Import {valid.length} row{valid.length === 1 ? "" : "s"}
              </Button>
            </div>

            <div className="overflow-hidden rounded-2xl border border-border bg-card">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Note</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {parsedRows.slice(0, 25).map((r, i) => (
                    <TableRow key={i} className={r.row ? "" : "opacity-50"}>
                      <TableCell className="tabular whitespace-nowrap">
                        {r.row?.occurred_on ?? r.problem}
                      </TableCell>
                      <TableCell className="max-w-[240px] truncate">{r.row?.note ?? "—"}</TableCell>
                      <TableCell>{r.row?.category_name ?? "—"}</TableCell>
                      <TableCell className="capitalize">{r.row?.type ?? "—"}</TableCell>
                      <TableCell className="tabular text-right">
                        {r.row ? formatMoney(r.row.amount, currency) : "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {parsedRows.length > 25 && (
              <p className="mt-3 text-xs text-muted-foreground">
                Showing the first 25 of {parsedRows.length} rows.
              </p>
            )}
          </section>
        </>
      )}
    </AppShell>
  );
}
