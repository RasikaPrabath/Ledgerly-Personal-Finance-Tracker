import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Bell, ChevronRight, Zap, CreditCard } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { recurringQuery, categoriesQuery, profileQuery } from "@/lib/queries";
import { materializeDueRecurring, payRecurringRule } from "@/lib/finance.functions";
import { todayISO } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { Button } from "@/components/ui/button";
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

type ConfirmTarget =
  | { kind: "single"; id: string; label: string; amount: number }
  | { kind: "all"; total: number; count: number };

export function BillReminderBanner() {
  const queryClient = useQueryClient();
  const { data: rules = [] } = useQuery(recurringQuery());
  const { data: categories = [] } = useQuery(categoriesQuery());
  const { data: profile } = useQuery(profileQuery());
  const materialize = useServerFn(materializeDueRecurring);
  const paySingle = useServerFn(payRecurringRule);

  const currency = profile?.currency ?? "LKR";
  const today = todayISO();

  const [confirmTarget, setConfirmTarget] = useState<ConfirmTarget | null>(null);
  const [isPaying, setIsPaying] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  // 7 days in future
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + 7);
  const maxDueDate = futureDate.toISOString().slice(0, 10);

  const upcomingBills = rules.filter((r) => {
    if (!r.active) return false;
    if (r.end_date && r.next_run_on > r.end_date) return false;
    return r.next_run_on <= maxDueDate;
  });

  const catName = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories]);
  const catColor = useMemo(() => new Map(categories.map((c) => [c.id, c.color])), [categories]);

  const handleConfirm = async () => {
    if (!confirmTarget) return;
    setIsPaying(true);
    try {
      if (confirmTarget.kind === "single") {
        await paySingle({ data: { ruleId: confirmTarget.id } });
        toast.success(`Recorded payment for ${confirmTarget.label}!`);
      } else {
        const res = await materialize({ data: { includeUpcoming: true } });
        if (res.created > 0) {
          toast.success(`Posted ${res.created} recurring bill(s)!`);
        } else {
          toast.info("All bills are up to date!");
        }
      }
      queryClient.invalidateQueries({ queryKey: ["recurring"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      setIsOpen(false);
    } catch (err) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : "Failed to process payment");
    } finally {
      setIsPaying(false);
      setConfirmTarget(null);
    }
  };

  if (upcomingBills.length === 0) return null;

  const totalUpcoming = upcomingBills.reduce((sum, r) => sum + r.amount, 0);

  return (
    <>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <button className="inline-flex items-center justify-center size-6 rounded-full bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/25 transition-all cursor-pointer relative shrink-0 ml-1.5 focus:outline-none">
            <Bell className="size-3.5 animate-pulse text-amber-400" />
            <span className="absolute -top-1 -right-1 size-3.5 rounded-full bg-red-500 border border-background text-[8px] font-black text-white flex items-center justify-center leading-none">
              {upcomingBills.length}
            </span>
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-80 p-3 rounded-2xl glass-card border border-border/50 bg-[#0c0d0e]/95 backdrop-blur-xl shadow-2xl z-50">
          <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-white/10">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-xs font-extrabold text-foreground truncate">
                Bill Reminders
              </span>
              <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 shrink-0">
                {upcomingBills.length} Due
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <Button
                onClick={() =>
                  setConfirmTarget({ kind: "all", total: totalUpcoming, count: upcomingBills.length })
                }
                size="sm"
                className="h-5 px-2 rounded-full text-[9px] font-bold gap-1 bg-amber-500 hover:bg-amber-600 text-slate-950 shrink-0 cursor-pointer shadow-xs"
              >
                <Zap className="size-2.5 fill-current" /> Pay All
              </Button>
            </div>
          </div>

          <div className="max-h-60 overflow-y-auto space-y-1.5 pr-0.5 scrollbar-thin scrollbar-thumb-white/10">
            {upcomingBills.map((bill) => {
              const isOverdue = bill.next_run_on <= today;
              const daysLeft = Math.max(0, Math.ceil(
                (new Date(bill.next_run_on).getTime() - new Date(today).getTime()) / (1000 * 3600 * 24)
              ));

              return (
                <div
                  key={bill.id}
                  className="flex items-center justify-between px-2 py-1.5 rounded-xl bg-white/5 border border-white/5 hover:border-amber-500/30 transition-all text-xs gap-2"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1 truncate">
                      <span
                        className="size-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: catColor.get(bill.category_id || "") || "#f59e0b" }}
                      />
                      <span className="font-extrabold text-foreground text-[11px] truncate">{bill.label}</span>
                    </div>
                    <div className="flex items-center gap-1.5 pl-2.5 mt-0.5">
                      <span
                        className={`inline-block text-[8px] font-extrabold px-1 rounded-sm border ${
                          isOverdue
                            ? "bg-red-500/15 text-red-400 border-red-500/20"
                            : daysLeft <= 1
                              ? "bg-amber-500/15 text-amber-400 border-amber-500/20"
                              : "bg-blue-500/15 text-blue-400 border-blue-500/20"
                        }`}
                      >
                        {isOverdue
                          ? "Today"
                          : daysLeft === 1
                            ? "1d left"
                            : `${daysLeft}d left`}
                      </span>
                      <span className="text-[9px] text-muted-foreground/80 font-bold tabular">
                        {formatMoney(bill.amount, currency)}
                      </span>
                    </div>
                  </div>

                  <Button
                    onClick={() =>
                      setConfirmTarget({ kind: "single", id: bill.id, label: bill.label, amount: bill.amount })
                    }
                    size="sm"
                    variant="outline"
                    title={`Pay ${bill.label} now`}
                    className="h-5 px-1.5 text-[9px] font-bold border-amber-500/30 text-amber-400 hover:bg-amber-500/10 cursor-pointer shrink-0 rounded-md"
                  >
                    Pay
                  </Button>
                </div>
              );
            })}
          </div>

          <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between text-[10px] text-muted-foreground font-semibold">
            <span>7-day total: <strong className="text-amber-400">{formatMoney(totalUpcoming, currency)}</strong></span>
            <Button
              asChild
              variant="link"
              size="sm"
              className="h-auto p-0 text-[10px] font-bold text-amber-400 hover:text-amber-300 gap-0.5"
            >
              <Link to="/recurring">
                Rules <ChevronRight className="size-3" />
              </Link>
            </Button>
          </div>
        </PopoverContent>
      </Popover>

      {/* Confirm Payment Dialog */}
      <AlertDialog open={!!confirmTarget} onOpenChange={(open) => !open && setConfirmTarget(null)}>
        <AlertDialogContent className="w-[90vw] max-w-[350px] sm:w-full sm:max-w-md rounded-2xl p-4 sm:p-6 glass-card border border-border/50 bg-[#0c0d0e]/95 backdrop-blur-xl shadow-2xl z-50">
          <AlertDialogHeader className="text-left space-y-2">
            <AlertDialogTitle className="flex items-center gap-2.5 text-base sm:text-lg font-extrabold text-foreground">
              <div className="size-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
                <CreditCard className="size-4 text-amber-400" />
              </div>
              {confirmTarget?.kind === "all" ? "Pay All Bills?" : "Confirm Payment?"}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs sm:text-sm font-medium text-muted-foreground leading-relaxed pt-1">
              {confirmTarget?.kind === "all" ? (
                <>
                  Are you sure you want to record{" "}
                  <strong className="text-foreground">{confirmTarget.count} bill(s)</strong>? Total:{" "}
                  <strong className="text-amber-400">{formatMoney(confirmTarget.total, currency)}</strong>
                </>
              ) : (
                <>
                  Record payment for{" "}
                  <span className="font-bold text-foreground">"{confirmTarget?.label}"</span>?{" "}
                  <strong className="text-amber-400">
                    {confirmTarget ? formatMoney(confirmTarget.amount, currency) : ""}
                  </strong>{" "}
                  will be added as a transaction.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="grid grid-cols-2 gap-2.5 sm:gap-3 mt-5">
            <AlertDialogCancel
              onClick={() => setConfirmTarget(null)}
              className="w-full font-bold rounded-full text-xs sm:text-sm h-10 border-border/60 hover:bg-secondary cursor-pointer mt-0"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleConfirm();
              }}
              disabled={isPaying}
              className="w-full font-bold rounded-full bg-amber-500 text-slate-950 hover:bg-amber-600 text-xs sm:text-sm h-10 gap-2 cursor-pointer shadow-none border-0"
            >
              {isPaying ? "Processing…" : "Confirm Pay"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
