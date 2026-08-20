import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { usePrivacyVault } from "@/components/privacy-vault-provider";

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
  tone?:
    | "neutral"
    | "positive"
    | "negative"
    | "warning"
    | "pastelBlue"
    | "pastelYellow"
    | "pastelGreen"
    | "pastelRed"
    | "pastelCyan"
    | "pastelPurple";
  icon?: ReactNode | undefined;
}) {
  const { isPrivacyMode } = usePrivacyVault();
  const displayValue = isPrivacyMode ? "••••••" : value;
  const toneConfig = {
    neutral: {
      text: "text-foreground",
      glow: "",
      iconBg: "bg-muted/40 text-muted-foreground",
      grad: "var(--tone-neutral-grad)",
      cardBg: "glass-card bg-card/45 dark:bg-[#161718]/80 dark:border-white/5",
    },
    positive: {
      text: "text-emerald-600 dark:text-emerald-400",
      glow: "",
      iconBg:
        "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20",
      grad: "var(--tone-positive-grad)",
      cardBg: "glass-card bg-card/45 dark:bg-[#161718]/80 dark:border-white/5",
    },
    negative: {
      text: "text-[#ff3b30] dark:text-[#ff453a]",
      glow: "",
      iconBg: "bg-[#ff3b30]/10 text-[#ff3b30] dark:text-[#ff453a] border border-[#ff3b30]/20",
      grad: "var(--tone-negative-grad)",
      cardBg: "glass-card bg-card/45 dark:bg-[#161718]/80 dark:border-white/5",
    },
    warning: {
      text: "text-[#d97706] dark:text-[#f59e0b]",
      glow: "",
      iconBg: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20",
      grad: "var(--tone-warning-grad)",
      cardBg: "glass-card bg-card/45 dark:bg-[#161718]/80 dark:border-white/5",
    },
    pastelBlue: {
      text: "text-blue-500 dark:text-blue-400 font-bold",
      glow: "",
      iconBg: "bg-blue-500/10 text-blue-500 dark:text-blue-400 border border-blue-500/20",
      grad: "",
      cardBg: "glass-card bg-card/60 dark:bg-[#161718]/90 dark:border-blue-500/20 shadow-md",
    },
    pastelYellow: {
      text: "text-amber-500 dark:text-amber-400 font-bold",
      glow: "",
      iconBg: "bg-amber-500/10 text-amber-500 dark:text-amber-400 border border-amber-500/20",
      grad: "",
      cardBg: "glass-card bg-card/60 dark:bg-[#090a0d]/90 dark:border-amber-500/20 shadow-md",
    },
    pastelGreen: {
      text: "text-emerald-500 dark:text-emerald-400 font-bold",
      glow: "",
      iconBg:
        "bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 border border-emerald-500/20",
      grad: "",
      cardBg: "glass-card bg-card/60 dark:bg-[#161718]/90 dark:border-emerald-500/20 shadow-md",
    },
    pastelRed: {
      text: "text-[#ff3b30] dark:text-[#ff453a] font-bold",
      glow: "",
      iconBg: "bg-[#ff3b30]/10 text-[#ff3b30] dark:text-[#ff453a] border border-[#ff3b30]/20",
      grad: "",
      cardBg: "glass-card bg-card/60 dark:bg-[#090a0d]/90 dark:border-[#ff453a]/20 shadow-md",
    },
    pastelCyan: {
      text: "text-cyan-500 dark:text-cyan-400 font-bold",
      glow: "",
      iconBg: "bg-cyan-500/10 text-cyan-500 dark:text-cyan-400 border border-cyan-500/20",
      grad: "",
      cardBg: "glass-card bg-card/60 dark:bg-[#161718]/90 dark:border-cyan-500/20 shadow-md",
    },
    pastelPurple: {
      text: "text-cyan-500 dark:text-cyan-400 font-bold",
      glow: "",
      iconBg: "bg-cyan-500/10 text-cyan-500 dark:text-cyan-400 border border-cyan-500/20",
      grad: "",
      cardBg: "glass-card bg-card/60 dark:bg-[#161718]/90 dark:border-cyan-500/20 shadow-md",
    },
  }[tone];

  return (
    <div
      className={cn(
        "p-4 sm:p-5 rounded-2xl relative overflow-hidden transition-all duration-300 shadow-md",
        toneConfig.cardBg,
      )}
      style={toneConfig.grad ? { backgroundImage: toneConfig.grad } : undefined}
    >
      <div className="flex items-center justify-between">
        <p
          className={cn(
            "text-[10px] sm:text-xs font-semibold uppercase tracking-wider leading-tight text-muted-foreground font-bold",
          )}
        >
          {label}
        </p>
        {icon && (
          <span
            className={cn(
              "grid size-7 sm:size-8 place-items-center rounded-lg shrink-0",
              toneConfig.iconBg,
            )}
          >
            {icon}
          </span>
        )}
      </div>
      <p
        className={cn("mt-3 text-lg sm:text-2xl font-bold tracking-tight tabular", toneConfig.text)}
      >
        {displayValue}
      </p>
      {hint && (
        <p
          className={cn(
            "mt-1 text-[10px] sm:text-xs font-semibold leading-tight text-muted-foreground/80",
          )}
        >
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
