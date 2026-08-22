import { useEffect, useState, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  Calendar,
  Camera,
  FileText,
  Tag,
  Wallet,
  TrendingDown,
  TrendingUp,
  Sparkles,
  Loader2,
  Upload,
  CheckCircle2,
  Plus,
  Trash2,
} from "lucide-react";
import {
  createTransaction,
  updateTransaction,
  createMultipleTransactions,
} from "@/lib/finance.functions";
import { scanReceipt } from "@/lib/ai.functions";
import { categoriesQuery, profileQuery } from "@/lib/queries";
import { supabase } from "@/integrations/supabase/client";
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

const compressImage = (file: File): Promise<{ base64: string; mimeType: string }> => {
  return new Promise((resolve, reject) => {
    if (file.type === "application/pdf") {
      const reader = new FileReader();
      reader.onload = () => {
        resolve({
          base64: reader.result as string,
          mimeType: file.type,
        });
      };
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const MAX_WIDTH = 1200;
        const MAX_HEIGHT = 1200;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height = Math.round((height * MAX_WIDTH) / width);
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width = Math.round((width * MAX_HEIGHT) / height);
            height = MAX_HEIGHT;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve({
            base64: e.target?.result as string,
            mimeType: file.type,
          });
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const base64 = canvas.toDataURL("image/jpeg", 0.85);
        resolve({
          base64,
          mimeType: "image/jpeg",
        });
      };
      img.onerror = (err) => reject(err);
      img.src = e.target?.result as string;
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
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
  const { data: profile } = useQuery(profileQuery());
  const { data: categories = [] } = useQuery(categoriesQuery());
  const create = useServerFn(createTransaction);
  const update = useServerFn(updateTransaction);
  const runScan = useServerFn(scanReceipt);
  const createMultiple = useServerFn(createMultipleTransactions);

  const [type, setType] = useState<"income" | "expense">("expense");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(todayISO());
  const [categoryId, setCategoryId] = useState<string>("none");
  const [note, setNote] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isScanning, setIsScanning] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  // New state variables for split/multi-receipt scan
  interface ScannedItem {
    amount: number;
    type: "income" | "expense";
    note: string;
    category_id: string;
  }
  const [scannedItems, setScannedItems] = useState<ScannedItem[]>([]);
  const [scannedMerchant, setScannedMerchant] = useState("");
  const [scannedDate, setScannedDate] = useState("");

  useEffect(() => {
    if (!open) return;
    setType(existing?.type ?? "expense");
    setAmount(existing ? String(existing.amount) : "");
    setDate(existing?.occurred_on ?? todayISO());
    setCategoryId(existing?.category_id ?? "none");
    setNote(existing?.note ?? "");
    setFieldErrors({});
    setScannedItems([]);
    setScannedMerchant("");
    setScannedDate("");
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
      if (existing) {
        const { data, error } = await supabase
          .from("transactions")
          .update({
            type: parsed.data.type,
            amount: parsed.data.amount,
            occurred_on: parsed.data.occurred_on,
            category_id: parsed.data.category_id || null,
            note: parsed.data.note || null,
          })
          .eq("id", existing.id)
          .select()
          .single();
        if (error) {
          await update({ data: { ...parsed.data, id: existing.id } });
          return null;
        }
        return { action: "update" as const, item: data };
      } else {
        const userId = profile?.id;
        if (userId) {
          const { data, error } = await supabase
            .from("transactions")
            .insert({
              user_id: userId,
              type: parsed.data.type,
              amount: parsed.data.amount,
              occurred_on: parsed.data.occurred_on,
              category_id: parsed.data.category_id || null,
              note: parsed.data.note || null,
              source: "manual",
            })
            .select()
            .single();
          if (!error && data) {
            return { action: "create" as const, item: data };
          }
        }
        await create({ data: parsed.data });
        return null;
      }
    },
    onMutate: async () => {
      const numAmount = amount.trim() === "" ? NaN : Number(amount);
      const selectedCat = categoryId === "none" ? "" : categoryId;
      const parsed = transactionInput.safeParse({
        type,
        amount: numAmount,
        occurred_on: date,
        category_id: selectedCat,
        note: note || null,
      });

      if (!parsed.success) return;

      await queryClient.cancelQueries({ queryKey: ["transactions"] });
      const previousQueries = queryClient.getQueriesData({ queryKey: ["transactions"] });

      const tempId = existing ? existing.id : `temp-${Date.now()}`;
      const tempItem = {
        id: tempId,
        type: parsed.data.type,
        amount: parsed.data.amount,
        occurred_on: parsed.data.occurred_on,
        category_id: parsed.data.category_id || null,
        note: parsed.data.note || null,
        source: "manual" as const,
        created_at: new Date().toISOString(),
      };

      queryClient.setQueriesData({ queryKey: ["transactions"] }, (old: any) => {
        if (!old || !old.rows) return old;
        if (existing) {
          return {
            ...old,
            rows: old.rows.map((r: any) => (r.id === existing.id ? { ...r, ...tempItem } : r)),
          };
        } else {
          return {
            ...old,
            rows: [tempItem, ...old.rows],
            total: (old.total ?? 0) + 1,
          };
        }
      });

      return { previousQueries, tempId };
    },
    onError: (error, _vars, context) => {
      if (context?.previousQueries) {
        context.previousQueries.forEach(([key, data]) => {
          queryClient.setQueryData(key, data);
        });
      }
      toast.error(error instanceof Error ? error.message : "Failed to save");
    },
    onSuccess: (res, _vars, context) => {
      if (res?.item && context?.tempId) {
        const newItem = { ...res.item, amount: Number(res.item.amount) };
        queryClient.setQueriesData({ queryKey: ["transactions"] }, (old: any) => {
          if (!old || !old.rows) return old;
          return {
            ...old,
            rows: old.rows.map((r: any) => (r.id === context.tempId ? newItem : r)),
          };
        });
      }
      queryClient.invalidateQueries({ queryKey: ["dashboard"], refetchType: "none" });
      onOpenChange(false);
      toast.success(existing ? "Transaction updated" : "Transaction added");
    },
  });

  const multipleMutation = useMutation({
    mutationFn: async () => {
      const payload = scannedItems.map((item) => {
        const numAmount = Number(item.amount);
        if (isNaN(numAmount) || numAmount <= 0) {
          throw new Error("All items must have a valid positive amount.");
        }
        return {
          type: item.type,
          amount: numAmount,
          occurred_on: scannedDate || todayISO(),
          category_id: item.category_id === "none" ? null : item.category_id,
          note: item.note || scannedMerchant || "Split Receipt Item",
        };
      });

      for (const item of payload) {
        transactionInput.parse(item);
      }

      const userId = profile?.id;
      if (userId) {
        const rows = payload.map((p) => ({ ...p, user_id: userId, source: "manual" as const }));
        const { error } = await supabase.from("transactions").insert(rows);
        if (error) await createMultiple({ data: payload });
      } else {
        await createMultiple({ data: payload });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"], refetchType: "active" });
      queryClient.invalidateQueries({ queryKey: ["dashboard"], refetchType: "active" });
      toast.success(`${scannedItems.length} transactions added! 🎉`);
      onOpenChange(false);
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Failed to save split transactions"),
  });

  const handleReceiptScan = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/") && file.type !== "application/pdf") {
      toast.error("Please upload an image file (JPEG, PNG, WEBP) or PDF receipt.");
      return;
    }

    setIsScanning(true);
    const toastId = toast.loading("AI is reading your receipt... 🪄");

    try {
      const { base64, mimeType } = await compressImage(file);
      const result = await runScan({
        data: {
          imageBase64: base64,
          mimeType,
        },
      });

      if (result) {
        if (result.items.length === 1) {
          const item = result.items[0];
          if (item.amount > 0) setAmount(String(item.amount));
          if (result.date) setDate(result.date);
          if (item.type) setType(item.type);
          if (item.note) setNote(item.note);
          setCategoryId(item.category_id || "none");
          toast.success("Receipt scanned! Fields auto-filled by AI ✨", { id: toastId });
        } else {
          setScannedMerchant(result.merchant);
          setScannedDate(result.date || todayISO());
          setScannedItems(
            result.items.map((item: any) => ({
              amount: item.amount,
              type: item.type,
              note: item.note,
              category_id: item.category_id || "none",
            })),
          );
          toast.success(
            `Receipt scanned! AI found ${result.items.length} category groups. Review them below. ✨`,
            { id: toastId },
          );
        }
      }
    } catch (err) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : "Failed to parse receipt with AI", {
        id: toastId,
      });
    } finally {
      setIsScanning(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const visible = categories.filter((c) => c.kind === type);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[92vw] sm:w-full max-w-[380px] sm:max-w-md p-3.5 sm:p-5 gap-2.5 sm:gap-3 max-h-[88vh] overflow-y-auto mx-auto rounded-[28px] sm:rounded-[32px] border border-white/10 shadow-2xl backdrop-blur-xl bg-card">
        <DialogHeader className="space-y-0.5 text-left">
          <DialogTitle className="text-base sm:text-lg font-black tracking-tight text-foreground flex items-center justify-between">
            <span>
              {scannedItems.length > 0
                ? "Review Receipt Splits"
                : existing
                  ? "Edit Transaction"
                  : "Add Transaction"}
            </span>
          </DialogTitle>
          <DialogDescription className="text-[11px] sm:text-xs text-muted-foreground font-medium">
            {scannedItems.length > 0
              ? `Review categories and amounts detected for ${scannedMerchant || "Receipt"}`
              : "Record what moved, when it moved, or scan a receipt photo with AI."}
          </DialogDescription>
        </DialogHeader>

        {scannedItems.length > 0 ? (
          <div className="space-y-3.5">
            <div className="p-3 rounded-2xl border border-border bg-zinc-50/5 dark:bg-zinc-900/50 space-y-1.5">
              <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Calendar className="size-3.5 text-primary" /> Receipt Date
              </Label>
              <Input
                type="date"
                value={scannedDate}
                onChange={(e) => setScannedDate(e.target.value)}
                className="h-9 text-xs"
              />
            </div>

            <div className="space-y-2.5 max-h-[40vh] overflow-y-auto pr-1">
              {scannedItems.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-2xl border border-border bg-zinc-50/5 dark:bg-zinc-900/50 space-y-2.5 relative"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setScannedItems((prev) => prev.filter((_, i) => i !== idx));
                    }}
                    className="absolute top-2.5 right-2.5 text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
                  >
                    <Trash2 className="size-4" />
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
                        Amount
                      </Label>
                      <Input
                        type="number"
                        inputMode="decimal"
                        value={item.amount || ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          setScannedItems((prev) =>
                            prev.map((it, i) => (i === idx ? { ...it, amount: Number(val) } : it)),
                          );
                        }}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
                        Category
                      </Label>
                      <Select
                        value={item.category_id}
                        onValueChange={(val) => {
                          setScannedItems((prev) =>
                            prev.map((it, i) => (i === idx ? { ...it, category_id: val } : it)),
                          );
                        }}
                      >
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue placeholder="Category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories
                            .filter((c) => c.kind === item.type)
                            .map((c) => (
                              <SelectItem key={c.id} value={c.id}>
                                {c.name}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
                      Note / Items
                    </Label>
                    <Input
                      value={item.note}
                      onChange={(e) => {
                        const val = e.target.value;
                        setScannedItems((prev) =>
                          prev.map((it, i) => (i === idx ? { ...it, note: val } : it)),
                        );
                      }}
                      className="h-8 text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setScannedItems((prev) => [
                  ...prev,
                  { amount: 0, type: "expense", note: "Additional item", category_id: "none" },
                ]);
              }}
              className="w-full h-8 text-[11px] font-bold gap-1 border-dashed cursor-pointer"
            >
              <Plus className="size-3" /> Add Item Split
            </Button>

            <DialogFooter className="grid grid-cols-2 gap-2.5 pt-2 sm:pt-3 sm:space-x-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setScannedItems([]);
                  setScannedMerchant("");
                  setScannedDate("");
                }}
                className="w-full h-8 sm:h-10 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 font-semibold gap-1.5 bg-card border border-border text-foreground hover:bg-secondary hover:border-primary/50 shadow-sm rounded-full text-xs sm:text-sm cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="button"
                disabled={multipleMutation.isPending || scannedItems.length === 0}
                onClick={() => multipleMutation.mutate()}
                className="w-full h-8 sm:h-10 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 font-extrabold gap-1.5 bg-[#1c1c1e] dark:bg-white hover:bg-[#2a2a2e] dark:hover:bg-slate-100 text-white dark:text-[#0c0d0e] shadow-md border-0 rounded-full text-xs sm:text-sm cursor-pointer"
              >
                {multipleMutation.isPending ? (
                  <>
                    <Loader2 className="size-3 animate-spin mr-1" /> Saving...
                  </>
                ) : (
                  `Save ${scannedItems.length} Transactions`
                )}
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (mutation.isPending || multipleMutation.isPending) return;
              mutation.mutate();
            }}
            className="space-y-2.5 sm:space-y-3"
          >
            <div className="space-y-2 sm:space-y-2.5 my-0.5">
              {/* AI Receipt Scan Banner */}
              {!existing && (
                <div className="rounded-2xl p-2.5 bg-blue-950/25 border border-blue-500/25 shadow-sm">
                  {/* Standard file upload (Gallery/Files) */}
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleReceiptScan}
                    accept="image/*,application/pdf"
                    className="hidden"
                  />
                  {/* Direct Camera capture (Live Camera snap on phones) */}
                  <input
                    type="file"
                    ref={cameraInputRef}
                    onChange={handleReceiptScan}
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="size-8 rounded-xl bg-blue-500/20 grid place-items-center shrink-0 border border-blue-500/30 text-blue-400">
                        {isScanning ? (
                          <Loader2 className="size-3.5 animate-spin text-blue-400" />
                        ) : (
                          <Sparkles className="size-3.5 text-blue-400" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] sm:text-xs font-bold text-white tracking-tight truncate flex items-center gap-1.5">
                          <span>AI Receipt Scanner</span>
                          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                            PRO
                          </span>
                        </p>
                        <p className="text-[10px] text-slate-400 font-medium truncate mt-0.5">
                          Snap camera photo or upload receipt
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={isScanning}
                        onClick={() => cameraInputRef.current?.click()}
                        title="Snap photo with camera"
                        className="size-8 rounded-full bg-white hover:bg-slate-200 text-slate-950 shrink-0 cursor-pointer flex items-center justify-center border-none outline-none transition-all active:scale-95 shadow-md"
                      >
                        {isScanning ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Camera className="size-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        disabled={isScanning}
                        onClick={() => fileInputRef.current?.click()}
                        title="Upload receipt photo or PDF"
                        className="size-8 rounded-full bg-white/10 hover:bg-white/20 text-white shrink-0 cursor-pointer flex items-center justify-center border border-white/10 transition-all active:scale-95 shadow-sm"
                      >
                        <Upload className="size-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Expense / Income Pill Toggle */}
              <div className="grid grid-cols-2 gap-1.5">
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
                      className={`flex items-center justify-center gap-1.5 h-9 px-3 rounded-full text-xs font-bold capitalize transition-all duration-200 cursor-pointer border ${isActive
                        ? isExpense
                          ? "border-[#ff453a] text-[#ff453a] bg-[#ff453a]/15 shadow-xs"
                          : "border-emerald-500 text-emerald-500 bg-emerald-500/10 shadow-xs"
                        : "border-border text-muted-foreground hover:border-border/80 hover:text-foreground bg-transparent"
                        }`}
                    >
                      <Icon className="size-3.5 shrink-0" />
                      {t}
                    </button>
                  );
                })}
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label
                    htmlFor="amount"
                    className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1"
                  >
                    <Wallet className="size-3 text-primary" /> Amount
                  </Label>
                  <Input
                    id="amount"
                    inputMode="decimal"
                    value={amount}
                    onChange={(e) => {
                      setAmount(e.target.value);
                      if (fieldErrors["amount"])
                        setFieldErrors((prev) => ({ ...prev, amount: "" }));
                    }}
                    placeholder="0.00"
                    className={`h-9 text-sm font-semibold rounded-xl ${fieldErrors["amount"] ? "border-destructive focus-visible:ring-destructive" : ""}`}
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
                      className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1"
                    >
                      <Calendar className="size-3 text-primary" /> Date
                    </Label>
                    <div className="flex items-center gap-0.5 bg-transparent p-0.5 rounded-full border border-border">
                      <button
                        type="button"
                        onClick={() => {
                          setDate(todayISO());
                          if (fieldErrors["occurred_on"])
                            setFieldErrors((prev) => ({ ...prev, occurred_on: "" }));
                        }}
                        className={`px-2 py-0.5 rounded-full text-[10px] transition-all cursor-pointer ${date === todayISO()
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
                        className={`px-2 py-0.5 rounded-full text-[10px] transition-all cursor-pointer ${(() => {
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
                    className={`h-9 text-sm font-semibold rounded-xl ${fieldErrors["occurred_on"] ? "border-destructive focus-visible:ring-destructive" : ""}`}
                  />
                  {fieldErrors["occurred_on"] && (
                    <p className="text-[10px] sm:text-xs font-semibold text-destructive">
                      {fieldErrors["occurred_on"]}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                  <Tag className="size-3 text-primary" /> Category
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
                    className={`h-9 text-sm rounded-xl ${fieldErrors["category_id"] ? "border-destructive focus-visible:ring-destructive" : ""}`}
                  >
                    <SelectValue placeholder="Choose a category" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    {visible.map((c) => (
                      <SelectItem key={c.id} value={c.id} className="rounded-lg">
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
                    className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1"
                  >
                    <FileText className="size-3 text-primary" /> Note
                  </Label>
                  <span className="text-[9px] sm:text-[10px] text-muted-foreground font-medium">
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
                  placeholder="Lunch with the team..."
                  maxLength={300}
                  rows={2}
                  className={`min-h-[48px] text-sm py-1.5 rounded-xl ${fieldErrors["note"] ? "border-destructive focus-visible:ring-destructive" : ""}`}
                />
                {fieldErrors["note"] && (
                  <p className="text-[10px] sm:text-xs font-semibold text-destructive">
                    {fieldErrors["note"]}
                  </p>
                )}
              </div>
            </div>

            <DialogFooter className="grid grid-cols-2 gap-2 pt-2.5 sm:pt-3 sm:space-x-0">
              <Button
                type="button"
                variant="outline"
                disabled={mutation.isPending}
                onClick={() => onOpenChange(false)}
                className="w-full h-9 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 font-bold gap-1 bg-card border border-border text-foreground hover:bg-secondary hover:border-primary/50 shadow-xs rounded-full text-xs sm:text-sm cursor-pointer disabled:opacity-50"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={mutation.isPending}
                className="w-full h-9 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 font-extrabold gap-1 bg-[#1c1c1e] dark:bg-white hover:bg-[#2a2a2e] dark:hover:bg-slate-100 text-white dark:text-[#0c0d0e] shadow-sm border-0 rounded-full text-xs sm:text-sm cursor-pointer disabled:opacity-50"
              >
                {mutation.isPending ? (
                  <span className="flex items-center gap-1.5">
                    <Loader2 className="size-3.5 animate-spin" /> Saving…
                  </span>
                ) : existing ? (
                  "Save changes"
                ) : (
                  "Add transaction"
                )}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

