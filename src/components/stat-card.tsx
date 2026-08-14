import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  tone = "neutral",
  icon,
}: {
  label: string;
  value: string;
  hint?: string | undefined;
  tone?: "neutral" | "positive" | "negative" | "warning";
  icon?: ReactNode | undefined;
}) {
  const toneConfig = {
    neutral: {
      text: "text-foreground",
      glow: "",
      iconBg: "bg-muted/40 text-muted-foreground",
      grad: "var(--tone-neutral-grad)",
    },
    positive: {
      text: "text-emerald-600 dark:text-emerald-400",
      glow: "",
      iconBg:
        "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20",
      grad: "var(--tone-positive-grad)",
    },
    negative: {
      text: "text-[#ff3b30] dark:text-[#ff453a]",
      glow: "",
      iconBg: "bg-[#ff3b30]/10 text-[#ff3b30] dark:text-[#ff453a] border border-[#ff3b30]/20",
      grad: "var(--tone-negative-grad)",
    },
    warning: {
      text: "text-amber-600 dark:text-amber-400",
      glow: "",
      iconBg: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20",
      grad: "var(--tone-warning-grad)",
    },
  }[tone];

  return (
    <div
      className="glass-card glass-card-hover p-3 sm:p-6 rounded-2xl relative overflow-hidden transition-all duration-300"
      style={{ backgroundImage: toneConfig.grad }}
    >
      <div className="flex items-center justify-between">
        <p className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-muted-foreground leading-tight">
          {label}
        </p>
        {icon && (
          <span
            className={cn(
              "grid size-7 sm:size-8 place-items-center rounded-xl shrink-0",
              toneConfig.iconBg,
            )}
          >
            {icon}
          </span>
        )}
      </div>
      <p
        className={cn(
          "mt-2 sm:mt-3 text-xl sm:text-3xl font-extrabold tracking-tight tabular",
          toneConfig.text,
        )}
      >
        {value}
      </p>
      {hint && (
        <p className="mt-1 text-[10px] sm:text-xs text-muted-foreground font-semibold leading-tight">
          {hint}
        </p>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="glass-card p-10 text-center rounded-2xl max-w-2xl mx-auto border-dashed border-border/40 relative overflow-hidden bg-gradient-to-b from-card/30 to-card/10">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,oklch(0.78_0.15_162_/_0.05),transparent_60%)]" />
      <h3 className="text-lg font-bold tracking-tight relative z-10">{title}</h3>
      <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground leading-relaxed relative z-10">
        {body}
      </p>
      {action && <div className="mt-6 flex justify-center relative z-10">{action}</div>}
    </div>
  );
}

export function BudgetBar({ percent }: { percent: number }) {
  const pct = Math.max(0, Math.min(100, percent));
  const tone =
    pct >= 100
      ? "bg-gradient-to-r from-destructive to-destructive/80 shadow-[0_0_8px_rgba(239,68,68,0.4)]"
      : pct >= 80
        ? "bg-gradient-to-r from-warning to-warning/80 shadow-[0_0_8px_rgba(245,158,11,0.4)]"
        : "bg-gradient-to-r from-primary to-primary/80 shadow-[0_0_8px_rgba(34,197,94,0.4)]";
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-secondary/40 border border-border/10">
      <div
        className={cn("h-full rounded-full transition-all duration-500", tone)}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
