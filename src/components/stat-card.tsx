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
      grad: "radial-gradient(circle at 80% 20%, oklch(0.72 0.13 232 / 0.08), transparent 45%)",
    },
    positive: {
      text: "text-primary",
      glow: "",
      iconBg: "bg-primary/10 text-primary border border-primary/20",
      grad: "radial-gradient(circle at 80% 20%, oklch(0.78 0.15 162 / 0.1), transparent 45%)",
    },
    negative: {
      text: "text-destructive",
      glow: "",
      iconBg: "bg-destructive/10 text-destructive border border-destructive/20",
      grad: "radial-gradient(circle at 80% 20%, oklch(0.65 0.2 20 / 0.1), transparent 45%)",
    },
    warning: {
      text: "text-warning",
      glow: "",
      iconBg: "bg-warning/10 text-warning border border-warning/20",
      grad: "radial-gradient(circle at 80% 20%, oklch(0.82 0.15 82 / 0.1), transparent 45%)",
    },
  }[tone];

  return (
    <div
      className="glass-card glass-card-hover p-3 sm:p-6 rounded-2xl relative overflow-hidden transition-all duration-300 border border-border/40"
      style={{ backgroundImage: toneConfig.grad }}
    >
      <div className="flex items-center justify-between">
        <p className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-muted-foreground leading-tight">
          {label}
        </p>
        {icon && (
          <span className={cn("grid size-7 sm:size-8 place-items-center rounded-xl shrink-0", toneConfig.iconBg)}>
            {icon}
          </span>
        )}
      </div>
      <p className={cn("mt-2 sm:mt-3 text-xl sm:text-3xl font-extrabold tracking-tight tabular", toneConfig.text)}>
        {value}
      </p>
      {hint && <p className="mt-1 text-[10px] sm:text-xs text-muted-foreground font-semibold leading-tight">{hint}</p>}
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
