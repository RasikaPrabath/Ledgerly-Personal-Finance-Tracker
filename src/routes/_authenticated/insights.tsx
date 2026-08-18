import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { MonthPicker } from "@/components/month-picker";
import { EmptyState } from "@/components/stat-card";
import { Button } from "@/components/ui/button";
import { summariesQuery } from "@/lib/queries";
import { generateMonthlySummary } from "@/lib/ai.functions";
import { currentMonth, monthLabel } from "@/lib/dates";

export const Route = createFileRoute("/_authenticated/insights")({
  head: () => ({
    meta: [
      { title: "AI insights — Ledgerly" },
      {
        name: "description",
        content:
          "Generate a plain-language monthly review of your spending habits with three concrete next steps.",
      },
      { property: "og:title", content: "AI insights — Ledgerly" },
      {
        property: "og:description",
        content: "An AI-written monthly money review with actionable next steps.",
      },
    ],
  }),
  component: InsightsPage,
});

/** Minimal markdown renderer for headings, bullets and bold text. */
function Markdown({ text }: { text: string }) {
  const blocks = text.split("\n");
  return (
    <div className="space-y-2">
      {blocks.map((line, i) => {
        const bold = (s: string) =>
          s.split(/\*\*(.+?)\*\*/g).map((part, j) =>
            j % 2 === 1 ? (
              <strong key={j} className="font-semibold text-foreground">
                {part}
              </strong>
            ) : (
              <span key={j}>{part}</span>
            ),
          );
        if (line.startsWith("## "))
          return (
            <h3
              key={i}
              className="pt-3 text-sm font-bold uppercase tracking-wider text-foreground/80 dark:text-white/70"
            >
              {line.slice(3)}
            </h3>
          );
        if (line.startsWith("# "))
          return (
            <h2 key={i} className="pt-2 text-lg font-semibold">
              {line.slice(2)}
            </h2>
          );
        if (/^\s*[-*]\s/.test(line))
          return (
            <p key={i} className="flex gap-2 text-sm leading-relaxed text-muted-foreground">
              <span className="text-foreground/50 dark:text-white/40 shrink-0">•</span>
              <span>{bold(line.replace(/^\s*[-*]\s/, ""))}</span>
            </p>
          );
        if (!line.trim()) return null;
        return (
          <p key={i} className="text-sm leading-relaxed text-muted-foreground">
            {bold(line)}
          </p>
        );
      })}
    </div>
  );
}

function InsightsPage() {
  const [month, setMonth] = useState(currentMonth());
  const queryClient = useQueryClient();
  const { data: summaries = [], isPending } = useQuery(summariesQuery());
  const generate = useServerFn(generateMonthlySummary);

  const mutation = useMutation({
    mutationFn: () => generate({ data: { month } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["summaries"] });
      toast.success("Review ready");
    },
    onError: (e) =>
      toast.error(e instanceof Error ? e.message : "Could not generate the review right now"),
  });

  return (
    <AppShell
      title="AI insights"
      description="A written review of your month: what happened, what changed, and what to do next."
      actions={
        <>
          <MonthPicker value={month} onChange={setMonth} />
          <Button
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}
            className="hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 font-extrabold gap-1.5 bg-primary dark:bg-white hover:bg-primary-hover dark:hover:bg-slate-100 text-white dark:text-[#0c0d0e] shadow-sm border-0 rounded-full cursor-pointer"
          >
            <Sparkles className="size-4" />
            {mutation.isPending ? "Writing…" : `Review ${monthLabel(month)}`}
          </Button>
        </>
      }
    >
      {isPending ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : summaries.length ? (
        <div className="space-y-4">
          {summaries.map((s) => (
            <article key={s.id} className="rounded-2xl border border-border/60 dark:border-white/6 bg-card dark:bg-[#161718] p-6 shadow-sm">
              <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold">{monthLabel(s.month)}</h2>
                <span className="text-xs text-muted-foreground font-medium">
                  generated {new Date(s.created_at).toLocaleDateString()}
                </span>
              </header>
              <Markdown text={s.content} />
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No reviews yet"
          body="Pick a month with transactions in it and generate your first review. You'll get a headline, a category breakdown, a comparison with last month, and three next steps."
          action={
            <Button
              onClick={() => mutation.mutate()}
              disabled={mutation.isPending}
              className="hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 font-extrabold gap-1.5 bg-primary dark:bg-white hover:bg-primary-hover dark:hover:bg-slate-100 text-white dark:text-[#0c0d0e] shadow-sm border-0 rounded-full cursor-pointer"
            >
              <Sparkles className="size-4" /> Generate review
            </Button>
          }
        />
      )}
    </AppShell>
  );
}
