import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Bell, Zap, CreditCard, ChevronRight } from "lucide-react";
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
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

type ConfirmTarget =
  | { kind: "single"; id: string; label: string; amount: number }
  | { kind: "all"; total: number; count: number };

export function BillReminderBanner({ variant = "bell" }: { variant?: "bell" | "section" }) {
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

  // Render Section Variant (No popover, full details grid card)
  if (variant === "section") {
    return (
      <section className="glass-card p-4 rounded-[20px] border border-amber-500/15 bg-gradient-to-br from-amber-500/[0.03] to-transparent backdrop-blur-md w-full mb-5 relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-amber-500/[0.03] blur-[40px] pointer-events-none" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/[0.06] mb-3 relative z-10">
          <div className="flex items-center gap-2.5">
            <div className="size-8 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400 shrink-0">
              <Bell className="size-4 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-foreground flex items-center gap-2">
                Bill Reminders
                <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  {upcomingBills.length} Due
                </span>
              </h3>
              <p className="text-[10px] text-muted-foreground mt-0.5 font-medium">
                Recurring payments scheduled or due in the next 7 days.
              </p>
            </div>
          </div>
          <Button
            onClick={() =>
              setConfirmTarget({ kind: "all", total: totalUpcoming, count: upcomingBills.length })
            }
            size="sm"
            className="h-7.5 px-3 rounded-full text-[10px] font-black uppercase tracking-wider gap-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-md border-0 cursor-pointer self-start sm:self-center"
          >
            <Zap className="size-3 fill-current" /> Pay All ({formatMoney(totalUpcoming, currency)})
          </Button>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 relative z-10">
          {upcomingBills.map((bill) => {
            const isOverdue = bill.next_run_on <= today;
            const daysLeft = Math.max(
              0,
              Math.ceil(
                (new Date(bill.next_run_on).getTime() - new Date(today).getTime()) /
                  (1000 * 3600 * 24),
              ),
            );

            return (
              <div
                key={bill.id}
                className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04] hover:border-amber-500/30 transition-all text-xs gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 truncate">
                    <span
                      className="size-2 rounded-full shrink-0"
                      style={{ backgroundColor: catColor.get(bill.category_id || "") || "#f59e0b" }}
                    />
                    <span className="font-extrabold text-foreground text-[11px] truncate">
                      {bill.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 pl-3.5 mt-1">
                    <span
                      className={`inline-block text-[8px] font-extrabold px-1 rounded-sm border ${
                        isOverdue
                          ? "bg-red-500/15 text-red-400 border-red-500/20"
                          : daysLeft <= 1
                            ? "bg-amber-500/15 text-amber-400 border-amber-500/20"
                            : "bg-blue-500/15 text-blue-400 border-blue-500/20"
                      }`}
                    >
                      {isOverdue ? "Today" : daysLeft === 1 ? "1d left" : `${daysLeft}d left`}
                    </span>
                    <span className="text-[9px] text-muted-foreground font-bold tabular">
                      {formatMoney(bill.amount, currency)}
                    </span>
                  </div>
                </div>

                <Button
                  onClick={() =>
                    setConfirmTarget({
                      kind: "single",
                      id: bill.id,
                      label: bill.label,
                      amount: bill.amount,
                    })
                  }
                  size="sm"
                  variant="outline"
                  className="h-6.5 px-2 text-[10px] font-black border-amber-500/30 text-amber-400 hover:bg-amber-500/10 cursor-pointer shrink-0 rounded-md"
                >
                  Pay
                </Button>
              </div>
            );
          })}
        </div>

        {/* Confirm Payment Dialog */}
        <AlertDialog
          open={!!confirmTarget}
          onOpenChange={(open) => !open && setConfirmTarget(null)}
        >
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
                    <strong className="text-foreground">{confirmTarget.count} bill(s)</strong>?
                    Total:{" "}
                    <strong className="text-amber-400">
                      {formatMoney(confirmTarget.total, currency)}
                    </strong>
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
      </section>
    );
  }

  // Render Bell Variant (Popup, default/fallback)
  return (
    <>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <button className="inline-flex items-center justify-center size-7 rounded-full bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 border border-amber-500/30 shadow-[0_0_12px_rgba(245,158,11,0.25)] transition-all cursor-pointer relative shrink-0 focus:outline-none">
            <Bell className="size-3.5 animate-pulse text-amber-400" />
            <span className="absolute -top-1 -right-1 size-3.5 rounded-full bg-red-500 border border-background text-[8px] font-black text-white flex items-center justify-center leading-none">
              {upcomingBills.length}
            </span>
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="end"
          className="w-80 p-3 rounded-2xl glass-card border border-border/50 bg-[#0c0d0e]/95 backdrop-blur-xl shadow-2xl z-50"
        >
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
                  setConfirmTarget({
                    kind: "all",
                    total: totalUpcoming,
                    count: upcomingBills.length,
                  })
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
              const daysLeft = Math.max(
                0,
                Math.ceil(
                  (new Date(bill.next_run_on).getTime() - new Date(today).getTime()) /
                    (1000 * 3600 * 24),
                ),
              );

              return (
                <div
                  key={bill.id}
                  className="flex items-center justify-between px-2 py-1.5 rounded-xl bg-white/5 border border-white/5 hover:border-amber-500/30 transition-all text-xs gap-2"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1 truncate">
                      <span
                        className="size-1.5 rounded-full shrink-0"
                        style={{
                          backgroundColor: catColor.get(bill.category_id || "") || "#f59e0b",
                        }}
                      />
                      <span className="font-extrabold text-foreground text-[11px] truncate">
                        {bill.label}
                      </span>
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
                        {isOverdue ? "Today" : daysLeft === 1 ? "1d left" : `${daysLeft}d left`}
                      </span>
                      <span className="text-[9px] text-muted-foreground/80 font-bold tabular">
                        {formatMoney(bill.amount, currency)}
                      </span>
                    </div>
                  </div>

                  <Button
                    onClick={() =>
                      setConfirmTarget({
                        kind: "single",
                        id: bill.id,
                        label: bill.label,
                        amount: bill.amount,
                      })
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
            <span>
              7-day total:{" "}
              <strong className="text-amber-400">{formatMoney(totalUpcoming, currency)}</strong>
            </span>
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
                  <strong className="text-amber-400">
                    {formatMoney(confirmTarget.total, currency)}
                  </strong>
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
