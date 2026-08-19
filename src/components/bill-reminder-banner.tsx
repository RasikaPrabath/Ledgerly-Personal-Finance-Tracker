import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Bell, ChevronDown, ChevronUp, ChevronRight, Zap, CreditCard } from "lucide-react";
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
  const [isExpanded, setIsExpanded] = useState(false);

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
      <div className="rounded-[24px] p-4 sm:p-6 border border-amber-500/20 bg-amber-500/5 backdrop-blur-md transition-all duration-300 h-full flex flex-col justify-between shadow-sm">
        {/* Top Header */}
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2 min-w-0">
            <Bell className="size-4 animate-pulse text-amber-400" />
            <span className="text-sm font-extrabold text-foreground">Bill Reminders</span>
          </div>
          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 shrink-0">
            {upcomingBills.length} Due
          </span>
        </div>

        {/* Middle content showing total amount nicely, matching user card height */}
        <div className="my-3 flex-1 flex flex-col justify-center">
          <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider leading-none">
            Total Due (7 Days)
          </p>
          <p className="text-xl sm:text-2xl font-black text-amber-400 mt-1 leading-none">
            {formatMoney(totalUpcoming, currency)}
          </p>
        </div>

        {/* Bottom Actions Row */}
        <div className="flex items-center justify-between border-t border-white/5 pt-2 mt-auto gap-2">
          <Button
            onClick={() => setIsExpanded(!isExpanded)}
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-[10px] font-bold gap-1 text-muted-foreground hover:text-foreground hover:bg-white/5 cursor-pointer"
          >
            {isExpanded ? (
              <>Hide Details <ChevronUp className="size-3" /></>
            ) : (
              <>Show Details <ChevronDown className="size-3" /></>
            )}
          </Button>

          <div className="flex items-center gap-1.5">
            <Button
              onClick={() =>
                setConfirmTarget({ kind: "all", total: totalUpcoming, count: upcomingBills.length })
              }
              size="sm"
              className="h-7 px-3 rounded-full text-[10px] font-extrabold gap-1 bg-amber-500 hover:bg-amber-600 text-slate-950 cursor-pointer shadow-sm"
            >
              <Zap className="size-3 fill-current" /> Pay All
            </Button>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-7 px-2.5 rounded-full text-[10px] font-extrabold gap-0.5 border-white/10 hover:bg-white/5 cursor-pointer"
            >
              <Link to="/recurring">
                Rules <ChevronRight className="size-3" />
              </Link>
            </Button>
          </div>
        </div>

        {/* Collapsible Details Section - rendered inline below when expanded */}
        {isExpanded && (
          <div className="grid gap-1.5 grid-cols-1 sm:grid-cols-2 mt-3 pt-3 border-t border-white/10 animate-in fade-in-0 slide-in-from-top-1 duration-200 w-full">
            {upcomingBills.map((bill) => {
              const isOverdue = bill.next_run_on <= today;
              const daysLeft = Math.max(0, Math.ceil(
                (new Date(bill.next_run_on).getTime() - new Date(today).getTime()) / (1000 * 3600 * 24)
              ));

              return (
                <div
                  key={bill.id}
                  className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-card/60 border border-border/30 hover:border-amber-500/30 transition-all text-xs gap-2"
                >
                  <div className="min-w-0 flex-1 pr-1">
                    <div className="flex items-center gap-1.5 truncate">
                      <span
                        className="size-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: catColor.get(bill.category_id || "") || "#f59e0b" }}
                      />
                      <span className="font-extrabold text-foreground truncate">{bill.label}</span>
                    </div>
                    <p className="text-[9px] text-muted-foreground font-medium truncate pl-3">
                      {catName.get(bill.category_id || "") || "Bill"} • {bill.frequency}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right">
                      <p className="text-xs font-extrabold text-foreground tabular">
                        {formatMoney(bill.amount, currency)}
                      </p>
                      <span
                        className={`inline-block text-[8px] font-extrabold px-1.5 py-0.2 rounded-md border ${isOverdue
                          ? "bg-red-500/15 text-red-400 border-red-500/30"
                          : daysLeft <= 1
                            ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
                            : "bg-blue-500/15 text-blue-400 border-blue-500/30"
                          }`}
                      >
                        {isOverdue
                          ? "Due Today! 🚨"
                          : daysLeft === 1
                            ? "Due Tomorrow"
                            : `Due in ${daysLeft}d`}
                      </span>
                    </div>
                    <Button
                      onClick={() =>
                        setConfirmTarget({ kind: "single", id: bill.id, label: bill.label, amount: bill.amount })
                      }
                      size="sm"
                      variant="outline"
                      title={`Pay ${bill.label} now`}
                      className="h-6 px-2 text-[10px] font-bold border-amber-500/30 text-amber-400 hover:bg-amber-500/10 cursor-pointer shrink-0 rounded-lg"
                    >
                      Pay
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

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
