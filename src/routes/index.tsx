import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import {
  ArrowRight,
  BarChart3,
  Check,
  ChevronDown,
  FileSpreadsheet,
  Github,
  MessageSquare,
  Repeat,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  Twitter,
  Users,
  Wallet,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ledgerly — Track spending, budgets & AI money insights" },
      {
        name: "description",
        content:
          "Log spending in seconds, keep category budgets honest, let recurring bills post themselves, and finish each month with an AI-written review of your habits.",
      },
      { property: "og:title", content: "Ledgerly — Know exactly where your money went." },
      {
        property: "og:description",
        content:
          "Category budgets, recurring bills, charts, CSV import and an AI-written monthly money review.",
      },
    ],
  }),
  component: Landing,
});

/* ─── Sparkle decoration component ─────────────────────────────── */
function SparkleDecoration({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path
        d="M12 0L14.59 8.41L23 11L14.59 13.59L12 22L9.41 13.59L1 11L9.41 8.41L12 0Z"
        fill="currentColor"
      />
    </svg>
  );
}

/* ─── Inline SVG Donut Chart ───────────────────────────────────── */
function DonutChart() {
  return (
    <div className="relative w-full max-w-[180px] mx-auto">
      <svg viewBox="0 0 160 160" className="w-full h-auto">
        <circle cx="80" cy="80" r="60" fill="none" stroke="rgba(139,92,246,0.1)" strokeWidth="16" />
        <circle
          cx="80"
          cy="80"
          r="60"
          fill="none"
          stroke="url(#donut-grad-yellow)"
          strokeWidth="16"
          strokeDasharray="377"
          strokeDashoffset="100"
          strokeLinecap="round"
          transform="rotate(-90 80 80)"
          className="creato-ring-draw"
        />
        <circle
          cx="80"
          cy="80"
          r="60"
          fill="none"
          stroke="url(#donut-grad-cyan)"
          strokeWidth="16"
          strokeDasharray="377"
          strokeDashoffset="280"
          strokeLinecap="round"
          transform="rotate(170 80 80)"
        />
        <defs>
          <linearGradient id="donut-grad-yellow" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
          <linearGradient id="donut-grad-cyan" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#06b6d4" />
            <stop offset="100%" stopColor="#2563eb" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl sm:text-3xl font-medium text-white tracking-tight">756,098</span>
        <span className="text-xs text-slate-300 font-medium tracking-wide">Total Tracked</span>
      </div>
    </div>
  );
}

/* ─── Inline SVG Line Chart ────────────────────────────────────── */
function LineChart() {
  return (
    <svg viewBox="0 0 300 120" className="w-full h-auto">
      <defs>
        <linearGradient id="line-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(6,182,212,0.3)" />
          <stop offset="100%" stopColor="rgba(6,182,212,0)" />
        </linearGradient>
        <linearGradient id="line-stroke" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#06b6d4" />
          <stop offset="100%" stopColor="#60a5fa" />
        </linearGradient>
      </defs>
      {/* Grid lines */}
      {[20, 40, 60, 80, 100].map((y) => (
        <line
          key={y}
          x1="0"
          y1={y}
          x2="300"
          y2={y}
          stroke="rgba(255,255,255,0.04)"
          strokeWidth="1"
        />
      ))}
      {/* Area fill */}
      <path
        d="M0,100 L30,85 L60,90 L90,60 L120,70 L150,45 L180,55 L210,30 L240,35 L270,15 L300,20 L300,120 L0,120 Z"
        fill="url(#line-fill)"
      />
      {/* Line */}
      <path
        d="M0,100 L30,85 L60,90 L90,60 L120,70 L150,45 L180,55 L210,30 L240,35 L270,15 L300,20"
        fill="none"
        stroke="url(#line-stroke)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Dots */}
      {[
        [0, 100],
        [30, 85],
        [60, 90],
        [90, 60],
        [120, 70],
        [150, 45],
        [180, 55],
        [210, 30],
        [240, 35],
        [270, 15],
        [300, 20],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="3" fill="#06b6d4" stroke="#0a0e27" strokeWidth="1.5" />
      ))}
    </svg>
  );
}

/* ─── Mini Sparkline ───────────────────────────────────────────── */
function Sparkline({ color = "#06b6d4" }: { color?: string }) {
  return (
    <svg viewBox="0 0 80 30" className="w-16 h-6">
      <path
        d="M0,25 L10,20 L20,22 L30,15 L40,18 L50,10 L60,13 L70,5 L80,8"
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ─── Stat Card for hero dashboard ────────────────────────────── */
function StatCard({
  label,
  value,
  change,
  color,
}: {
  label: string;
  value: string;
  change: string;
  color: string;
}) {
  return (
    <div className="creato-glass rounded-xl p-3 sm:p-4 space-y-1.5 creato-border-glow">
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-300 font-medium">{label}</span>
        <Sparkline color={color} />
      </div>
      <div className="text-lg sm:text-xl font-medium text-white">{value}</div>
      <div className="text-xs font-medium" style={{ color }}>
        {change}
      </div>
    </div>
  );
}

const FEATURES = [
  {
    icon: BarChart3,
    title: "Charts that answer questions",
    body: "Six-month cash-flow trend, category donut and income-versus-expense bars — no spreadsheet gymnastics.",
  },
  {
    icon: Target,
    title: "Budgets per category",
    body: "Set a monthly ceiling for Food or Transport and watch the bar turn amber before it turns red.",
  },
  {
    icon: Repeat,
    title: "Recurring bills, handled",
    body: "Rent, subscriptions and salary get created automatically on the day they are due.",
  },
  {
    icon: FileSpreadsheet,
    title: "Bank CSV import",
    body: "Map your bank's columns once, preview every row, and duplicates are skipped for you.",
  },
  {
    icon: Sparkles,
    title: "AI monthly review",
    body: "A plain-language summary of where the money went, what changed, and three things to do next.",
  },
  {
    icon: ShieldCheck,
    title: "Private by default",
    body: "Every record is locked to your account with database-level access rules.",
  },
];

const ATTRIBUTES_TABS = [
  {
    id: "net-worth",
    label: "Net Worth & Spending",
    shortLabel: "Net Worth",
    icon: BarChart3,
    title: "Real-time Net Worth & Cash Flow Monitor",
    subtitle:
      "Track your full financial picture across bank accounts, investments, and expenses automatically.",
    badge: "Attribute 01",
    statLabel: "Total Net Worth",
    statValue: "$105,334",
    statChange: "+12.4% vs last month",
    highlights: [
      "Six-month cash flow trends with visual income vs expense bars",
      "Real-time balance updates across checking & savings accounts",
      "Automated net worth trajectory forecasting",
    ],
  },
  {
    id: "budgets",
    label: "Category Budgets",
    shortLabel: "Budgets",
    icon: Target,
    title: "Smart Category Caps & Overrun Alerts",
    subtitle:
      "Set realistic monthly limits per category and get amber warnings before you exceed your budget.",
    badge: "Attribute 02",
    statLabel: "Active Budgets",
    statValue: "6 Categories",
    statChange: "2 Categories near ceiling",
    highlights: [
      "Visual progress meters per category (Dining, Transport, Rent)",
      "Instant amber/red color triggers when approaching limits",
      "Flexible rollover options for positive monthly savings",
    ],
  },
  {
    id: "recurring",
    label: "Recurring Bills",
    shortLabel: "Bills",
    icon: Repeat,
    title: "Automated Bill & Subscription Scheduler",
    subtitle:
      "Never miss a payment. Rent, subscriptions, and salary auto-post seamlessly on due dates.",
    badge: "Attribute 03",
    statLabel: "Monthly Recurring",
    statValue: "$1,840 / mo",
    statChange: "4 active rules running",
    highlights: [
      "Idempotent auto-posting prevents double entries automatically",
      "Flexible schedules: weekly, monthly, quarterly, or yearly",
      "Upcoming due date calendar preview with notifications",
    ],
  },
  {
    id: "import",
    label: "Bank CSV Import",
    shortLabel: "Import",
    icon: FileSpreadsheet,
    title: "Seamless Bank Statement Column Mapping",
    subtitle:
      "Import transactions from any bank CSV in seconds with automatic column detection and deduplication.",
    badge: "Attribute 04",
    statLabel: "CSV Parsing",
    statValue: "100% Automated",
    statChange: "Skips duplicates instantly",
    highlights: [
      "One-click column mapping for Date, Amount, & Description",
      "Hash-based deduplication skips already-imported records",
      "Full preview modal before saving to your database",
    ],
  },
  {
    id: "ai-review",
    label: "AI Money Insights",
    shortLabel: "AI Review",
    icon: Sparkles,
    title: "Gemini 3.6 AI Monthly Financial Review",
    subtitle:
      "A plain-language monthly report analyzing your spending habits with 3 personalized money tips.",
    badge: "Attribute 05",
    statLabel: "AI Advisor",
    statValue: "Gemini 3.6",
    statChange: "Personalized advice",
    highlights: [
      "Zero made-up data — analyzed strictly from your real ledger",
      "Detailed category-by-category habit breakdown",
      "Actionable recommendations for cutting unnecessary costs",
    ],
  },
  {
    id: "security",
    label: "Bank-Grade Security",
    shortLabel: "Security",
    icon: ShieldCheck,
    title: "Database-Level Row-Level Security (RLS)",
    subtitle:
      "Your financial data is strictly private. RLS guarantees only your account can read your records.",
    badge: "Attribute 06",
    statLabel: "Encryption",
    statValue: "256-Bit SSL",
    statChange: "Locked to user ID",
    highlights: [
      "Row-Level Security enforced at Supabase database level",
      "No third-party tracking or monetization of your data",
      "Complete export & delete control whenever you choose",
    ],
  },
];

const FAQS = [
  {
    q: "Is Ledgerly really free?",
    a: "Yes. The Free plan has no time limit and includes unlimited manual transactions, 6 budget categories, CSV import, recurring rules, and 6-month trend charts. Pro adds AI reviews and more.",
  },
  {
    q: "How does the AI monthly review work?",
    a: "When you click 'Generate review', Ledgerly sends your real transaction data to Google Gemini 3.6 Flash. The AI returns a personalised markdown report covering where your money went, how it compares to last month, your budget results, and 3 specific action items.",
  },
  {
    q: "Is my data private?",
    a: "Absolutely. Every database table has Row-Level Security enabled. This means your records are enforced at the database level to be readable only by you — not even other authenticated users can see them.",
  },
  {
    q: "Can I import transactions from my bank?",
    a: "Yes, you can easily upload bank CSV statement files. Ledgerly automatically parses transactions, allows you to assign categories, and helps you import large histories in seconds.",
  },
  {
    q: "How do category budgets work?",
    a: "You can set monthly budget caps on your spending categories (e.g. Groceries, Dining Out). As you log transactions, progress indicators will track your spending in real time and warn you when you approach your limits.",
  },
  {
    q: "Can I share my ledger with family members?",
    a: "Yes! Our Team / Collaborative plan supports shared ledgers. You can invite up to 5 household members to join, view, and record expenses under a single unified dashboard.",
  },
  {
    q: "Can I export or delete my ledger records?",
    a: "Yes. You have full ownership of your data. You can download all your transaction data as a CSV spreadsheet at any time, or permanently delete your account and records instantly from settings.",
  },
];

function FaqSection() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section
      id="faq"
      className="py-16 sm:py-24 lg:py-32 relative overflow-hidden animate-fade-in-up opacity-0"
      style={{ animationDelay: "0.7s" }}
    >
      <div className="max-w-3xl mx-auto px-4 relative z-10">
        <div className="text-center mb-8 sm:mb-12">
          <div className="w-fit mx-auto inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-slate-300 text-xs font-medium uppercase tracking-wider mb-4">
            <ShieldCheck className="size-3.5 text-cyan-400" /> FAQ
          </div>
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-white">
            <span className="creato-title-text">Questions & </span>
            <span className="creato-gradient-text">answers</span>
          </h2>
          <p className="mt-3 text-slate-400 text-sm sm:text-base max-w-xl mx-auto font-normal">
            Everything you need to know before you start tracking.
          </p>
        </div>

        <div className="space-y-3.5">
          {FAQS.map((faq, i) => {
            const isOpen = open === i;
            return (
              <div
                key={i}
                className={`creato-glass rounded-2xl overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isOpen
                    ? "border-blue-500/30 bg-blue-950/20 shadow-none"
                    : "border-white/8 hover:border-white/20 hover:bg-white/[0.03]"
                }`}
              >
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left font-medium text-white cursor-pointer group select-none"
                >
                  <span
                    className={`text-sm sm:text-base leading-snug transition-colors duration-500 ${isOpen ? "text-white font-semibold" : "text-slate-200 group-hover:text-white"}`}
                  >
                    {faq.q}
                  </span>
                  <div
                    className={`p-1.5 rounded-full transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${isOpen ? "bg-blue-500/20 text-blue-400 rotate-180" : "text-slate-400 group-hover:text-slate-200 group-hover:bg-white/5"}`}
                  >
                    <ChevronDown className="size-4 sm:size-5 shrink-0 transition-transform duration-500" />
                  </div>
                </button>
                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-6 pb-5 text-sm sm:text-base text-slate-300/90 font-normal leading-relaxed border-t border-white/5 pt-3.5">
                      {faq.a}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ─── Active Preview rendering for tabs ───────────────────────── */
function ActivePreview({ id }: { id: string }) {
  switch (id) {
    case "net-worth":
      return (
        <div key="net-worth" className="flex flex-col h-full justify-between animate-fade-scale">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-indigo-400" />
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Net Worth Monitor
                </span>
              </div>
              <span className="text-xs text-slate-300 bg-white/5 border border-white/10 px-2.5 py-0.5 rounded-full font-medium">
                Live Balance
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="border border-white/5 bg-white/[0.02] rounded-xl p-3">
                <span className="text-xs text-slate-400 font-medium block">Checking & Savings</span>
                <span className="text-base sm:text-lg font-medium text-white mt-0.5 block">
                  $32,045.22
                </span>
                <div className="text-xs text-indigo-400 font-medium mt-0.5">Updated just now</div>
              </div>
              <div className="border border-white/5 bg-white/[0.02] rounded-xl p-3">
                <span className="text-xs text-slate-400 font-medium block">Investments</span>
                <span className="text-base sm:text-lg font-medium text-white mt-0.5 block">
                  $73,288.78
                </span>
                <div className="text-xs text-indigo-400 font-medium mt-0.5">Updated just now</div>
              </div>
            </div>
          </div>

          <div className="mt-4 border border-white/10 rounded-xl bg-white/[0.01] p-3 shadow-md">
            <LineChart />
          </div>
        </div>
      );
    case "budgets":
      return (
        <div key="budgets" className="flex flex-col h-full justify-between animate-fade-scale">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-cyan-400" />
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Smart Category Ceilings
                </span>
              </div>
              <span className="text-xs text-slate-300 bg-white/5 border border-white/10 px-2.5 py-0.5 rounded-full font-medium">
                Active Warnings
              </span>
            </div>

            <div className="space-y-3.5">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-medium text-slate-300">
                  <span>Groceries</span>
                  <span className="text-slate-400">$320 / $500</span>
                </div>
                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/8">
                  <div className="h-full bg-gradient-to-r from-emerald-500/80 to-teal-400/80 rounded-full w-[64%]" />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-medium text-slate-300">
                  <span>Dining Out</span>
                  <span className="text-cyan-400 font-semibold">$185 / $200 (92% Used)</span>
                </div>
                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/8">
                  <div className="h-full bg-gradient-to-r from-cyan-500/80 to-blue-500/80 rounded-full w-[92.5%]" />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-medium text-slate-300">
                  <span>Shopping</span>
                  <span className="text-slate-400">$45 / $150</span>
                </div>
                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/8">
                  <div className="h-full bg-gradient-to-r from-indigo-500/80 to-blue-400/80 rounded-full w-[30%]" />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-center border-t border-white/5 pt-4">
            <DonutChart />
          </div>
        </div>
      );
    case "recurring":
      return (
        <div key="recurring" className="flex flex-col h-full justify-between animate-fade-scale">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-indigo-400" />
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Auto-Post Calendar
                </span>
              </div>
              <span className="text-xs text-slate-300 bg-white/5 border border-white/10 px-2.5 py-0.5 rounded-full font-medium">
                Automatic scheduler
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-white/5 border border-white/5 hover:border-white/15 transition-all text-xs font-medium text-white">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] px-2 py-0.5 rounded bg-white/5 border border-white/10 text-slate-300 font-semibold">
                    Bill
                  </span>
                  <span>Rent & Utilities</span>
                </div>
                <div className="text-right">
                  <span className="font-semibold text-slate-200">-$1,200.00</span>
                  <div className="text-[10px] text-slate-400 mt-0.5">Due in 5 days</div>
                </div>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg bg-white/5 border border-white/5 hover:border-white/15 transition-all text-xs font-medium text-white">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 font-semibold border border-indigo-500/20">
                    Salary
                  </span>
                  <span>Tech Corp Inc.</span>
                </div>
                <div className="text-right">
                  <span className="font-semibold text-emerald-400">+$4,500.00</span>
                  <div className="text-[10px] text-slate-400 mt-0.5">Due in 10 days</div>
                </div>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg bg-white/5 border border-white/5 hover:border-white/15 transition-all text-xs font-medium text-white">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] px-2 py-0.5 rounded bg-white/5 border border-white/10 text-slate-300 font-semibold">
                    Sub
                  </span>
                  <span>Spotify Premium</span>
                </div>
                <div className="text-right">
                  <span className="font-semibold text-slate-200">-$14.99</span>
                  <div className="text-[10px] text-slate-400 mt-0.5">Due in 12 days</div>
                </div>
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-400 text-center mt-2 font-medium">
            💡 Transactions post automatically on due date. No manual inputs required.
          </div>
        </div>
      );
    case "import":
      return (
        <div key="import" className="flex flex-col h-full justify-between animate-fade-scale">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-cyan-400" />
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Column Mapper & Deduplicator
                </span>
              </div>
              <span className="text-xs text-slate-300 bg-white/5 border border-white/10 px-2.5 py-0.5 rounded-full font-medium">
                Zero Duplicates
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 bg-white/5 p-2 rounded-lg border border-white/10 text-xs text-slate-400 text-center">
              <div className="flex flex-col items-center">
                <span className="font-semibold text-slate-300 mb-0.5">Col A ➔ Date</span>
                <span className="text-[10px] opacity-80">Parsed correctly</span>
              </div>
              <div className="flex flex-col items-center border-x border-white/15">
                <span className="font-semibold text-slate-300 mb-0.5">Col B ➔ Description</span>
                <span className="text-[10px] opacity-80">Mapped to Name</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="font-semibold text-slate-300 mb-0.5">Col C ➔ Amount</span>
                <span className="text-[10px] opacity-80">Negative expense</span>
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between p-2 rounded-md bg-white/[0.02] border border-white/5 text-slate-300">
                <span>Dec 8 • Starbucks Coffee</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white">-$4.85</span>
                  <span className="text-[10px] text-emerald-400 bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10 font-semibold">
                    Ready
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between p-2 rounded-md bg-white/[0.02] border border-white/5 text-slate-300">
                <span>Dec 7 • Landlord Rent</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white">-$1,200.00</span>
                  <span className="text-[10px] text-emerald-400 bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10 font-semibold">
                    Ready
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between p-2 rounded-md bg-white/[0.02] border border-white/5 text-slate-500 line-through">
                <span>Dec 8 • Starbucks Coffee</span>
                <div className="flex items-center gap-2 not-line-through">
                  <span className="font-semibold text-slate-500 line-through">-$4.85</span>
                  <span className="text-[10px] text-amber-400 bg-amber-500/5 px-2 py-0.5 rounded border border-amber-500/10 font-semibold">
                    Duplicate
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-400 text-center mt-2 font-medium">
            🛡️ Safe import: we hash-check transactions to skip duplicates automatically.
          </div>
        </div>
      );
    case "ai-review":
      return (
        <div key="ai-review" className="flex flex-col h-full justify-between animate-fade-scale">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-cyan-400" />
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Gemini AI Advisor
                </span>
              </div>
              <span className="text-xs text-slate-300 bg-white/5 border border-white/10 px-2.5 py-0.5 rounded-full font-medium">
                AI Money Review
              </span>
            </div>

            <div className="border border-white/5 rounded-xl bg-white/[0.02] p-3 space-y-2.5">
              <div className="flex items-center justify-between border-b border-white/5 pb-2 text-xs font-medium text-slate-400">
                <span>Financial Habit Report</span>
                <span>AI Insights Generated</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed italic font-light">
                "Your dining expenses increased by 14% this month. Try setting a weekly cap of $40
                to save approximately $160 next month."
              </p>
              <div className="flex gap-1.5">
                <span className="text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2.5 py-0.5 rounded-full font-semibold">
                  Tip 1: Cap dining
                </span>
                <span className="text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2.5 py-0.5 rounded-full font-semibold">
                  Tip 2: Automate bills
                </span>
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-400 text-center mt-2 font-medium">
            ✨ AI review uses strictly your transactions. No external or data sharing.
          </div>
        </div>
      );
    case "security":
      return (
        <div key="security" className="flex flex-col h-full justify-between animate-fade-scale">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-cyan-400" />
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Database Row Level Security (RLS)
                </span>
              </div>
              <span className="text-xs text-slate-300 bg-white/5 border border-white/10 px-2.5 py-0.5 rounded-full font-medium">
                Verified Guard
              </span>
            </div>

            <div className="flex flex-col items-center justify-center p-4 border border-white/5 rounded-xl bg-white/[0.01] space-y-2">
              <div className="size-10 rounded-full bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                <ShieldCheck className="size-5" />
              </div>
              <div className="text-center">
                <span className="text-sm font-semibold text-white block">
                  Row-Level Security Enforced
                </span>
                <p className="text-xs text-slate-400 mt-1">
                  Enforced at the database layer; records are locked to your user ID.
                </p>
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded border border-white/5 bg-white/[0.01]">
                <span className="text-slate-300 font-medium font-mono">
                  select * where user_id = current_user()
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-emerald-400" />
                  <span className="text-emerald-400 font-semibold uppercase tracking-wider text-[10px]">
                    Access Granted
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded border border-white/5 bg-white/[0.01]">
                <span className="text-slate-400 font-mono">
                  select * where user_id = other_user()
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-rose-500" />
                  <span className="text-rose-400 font-semibold uppercase tracking-wider text-[10px]">
                    Access Blocked
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    default:
      return null;
  }
}

function Landing() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [activeTabId, setActiveTabId] = useState("net-worth");

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [router]);

  const activeTab = (ATTRIBUTES_TABS.find((t) => t.id === activeTabId) || ATTRIBUTES_TABS[0])!;

  return (
    <div className="dark min-h-screen creato-bg text-white font-sans antialiased overflow-x-clip relative">
      {/* ── Top Hero Section Ambient Deep Blue Glow (Vibrant & Balanced) ── */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-0">
        {/* Glow Place 1: Top Hero Header Section Only */}
        <div className="absolute top-[-5%] left-[20%] w-[700px] h-[700px] rounded-full bg-blue-600/[0.12] blur-[160px] animate-slow-breath" />
      </div>

      <Navbar isLanding />

      {/* ─── HERO SECTION ──────────────────────────────────────────── */}
      <section className="relative w-full pt-8 pb-10 lg:pt-14 lg:pb-20 overflow-hidden z-10">
        <div className="mx-auto max-w-[1360px] px-5 lg:px-8 w-full relative z-10">
          <div className="text-center max-w-4xl mx-auto space-y-6">
            {/* Badge */}
            <div className="w-fit mx-auto inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md">
              <span className="size-2 rounded-full bg-white/40 animate-pulse" />
              <span className="text-xs font-medium text-slate-300 uppercase tracking-wider">
                Smart Financial Tracking
              </span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-7xl lg:text-[80px] xl:text-[88px] font-bold leading-[1.08] tracking-tight text-white">
              <span className="creato-title-text">Master your </span>
              <span className="creato-gradient-text">finances</span>
              <br />
              <span className="creato-title-text">with AI insights</span>
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg lg:text-xl text-slate-300/90 leading-relaxed font-normal max-w-2xl mx-auto">
              Take complete control of your money with Ledgerly. Log your spending in seconds, keep
              category budgets honest, and let AI analyze your financial habits to help you save
              more.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 pt-2">
              {user ? (
                <>
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-white hover:bg-slate-200 text-[#0c0d0e] rounded-full font-semibold text-sm shadow-md hover:-translate-y-0.5 transition-all"
                  >
                    Go to Dashboard <ArrowRight className="size-4" />
                  </Link>
                  <a
                    href="#features"
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-white/5 backdrop-blur-md border border-white/10 text-white rounded-full font-medium text-sm hover:bg-white/10 hover:border-white/20 hover:-translate-y-0.5 transition-all"
                  >
                    Explore Features
                  </a>
                </>
              ) : (
                <>
                  <Link
                    to="/auth"
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-white hover:bg-slate-200 text-[#0c0d0e] rounded-full font-semibold text-sm shadow-md hover:-translate-y-0.5 transition-all"
                  >
                    Get Started <ArrowRight className="size-4" />
                  </Link>
                  <Link
                    to="/auth"
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-white/5 backdrop-blur-md border border-white/10 text-white rounded-full font-medium text-sm hover:bg-white/10 hover:border-white/20 hover:-translate-y-0.5 transition-all"
                  >
                    I have an account
                  </Link>
                </>
              )}
            </div>

            {/* Trust bar */}
            <div className="flex flex-wrap items-center justify-center gap-6 pt-4">
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="size-8 rounded-full border-2 border-black bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center text-xs font-medium text-white"
                    >
                      {String.fromCharCode(64 + i)}
                    </div>
                  ))}
                </div>
                <span className="text-xs sm:text-sm text-slate-300 font-medium">2,000+ users</span>
              </div>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="size-3.5 text-amber-400 fill-amber-400" />
                ))}
                <span className="text-xs sm:text-sm text-slate-300 font-medium ml-1">4.9/5</span>
              </div>
            </div>
          </div>

          {/* ─── INTERACTIVE SHOWCASE WIDGET (Compact details) ─────────── */}
          <div
            className="mt-12 sm:mt-16 w-full max-w-[1360px] mx-auto creato-glass rounded-3xl border border-white/10 p-5 sm:p-7 md:p-8 bg-slate-955/40 backdrop-blur-2xl relative overflow-hidden animate-fade-in-up opacity-0"
            style={{ animationDelay: "0.2s" }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch relative z-10">
              {/* Left Column: Selector Buttons & Highlights */}
              <div className="lg:col-span-4 xl:col-span-4 flex flex-col justify-between space-y-5 min-w-0">
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-slate-300 text-xs font-semibold uppercase tracking-wider">
                    <Sparkles className="size-3 text-cyan-400" /> Live Demo Showcase
                  </div>
                  <h3 className="text-xl sm:text-2xl xl:text-3xl font-medium text-white tracking-tight leading-snug break-words">
                    {activeTab.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 font-normal leading-relaxed">
                    {activeTab.subtitle}
                  </p>
                </div>

                {/* Responsive Tab Buttons (Flex-wrap on mobile/tablet, full-width vertical list on desktop) */}
                <div className="flex flex-wrap lg:flex-col gap-2 pb-1 lg:pb-0 w-full">
                  {ATTRIBUTES_TABS.map((tab) => {
                    const TabIcon = tab.icon;
                    const isActive = activeTabId === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTabId(tab.id)}
                        className={`flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-all duration-300 cursor-pointer ${
                          isActive
                            ? "bg-white text-slate-950 border-white shadow-none font-bold"
                            : "bg-white/5 border-white/5 text-slate-300 hover:bg-white/10 hover:border-white/15 hover:text-white"
                        }`}
                        title={tab.label}
                      >
                        <TabIcon
                          className={`size-4 shrink-0 ${isActive ? "text-slate-950" : "text-slate-400"}`}
                        />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Highlights checklist (Desktop only) */}
                <div className="hidden lg:block space-y-2 border-t border-white/5 pt-4">
                  {activeTab.highlights.map((h, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-2 text-xs text-slate-400 font-medium"
                    >
                      <Check className="size-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Virtual App Window */}
              <div className="lg:col-span-8 xl:col-span-8 flex flex-col justify-center min-w-0">
                <div className="w-full border border-white/12 rounded-2xl bg-[#090a10] backdrop-blur-2xl p-4 sm:p-6 relative flex flex-col justify-between min-h-[340px] sm:min-h-[380px] overflow-hidden">
                  {/* Window Chrome Header Bar */}
                  <div className="absolute top-4 left-4 flex gap-1.5 z-20">
                    <span className="size-2.5 rounded-full bg-[#ff5f56]" />
                    <span className="size-2.5 rounded-full bg-[#ffbd2e]" />
                    <span className="size-2.5 rounded-full bg-[#27c93f]" />
                  </div>

                  {/* Tab Render Screen */}
                  <div className="pt-6 flex-1 flex flex-col justify-between min-w-0">
                    <ActivePreview id={activeTabId} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION: STATS / PROOF ───────────────────────────────── */}
      <section className="py-8 sm:py-12 border-y border-white/5 bg-white/[0.01] relative overflow-hidden">
        <div className="mx-auto max-w-[1360px] px-5 lg:px-8 w-full relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 lg:gap-12 text-center">
            <div className="space-y-1">
              <div className="text-2xl sm:text-4xl font-bold text-white creato-gradient-text">
                $124M+
              </div>
              <div className="text-xs sm:text-sm text-slate-300 uppercase tracking-wider font-medium">
                Transactions Logged
              </div>
            </div>
            <div className="space-y-1">
              <div className="text-2xl sm:text-4xl font-bold text-white creato-gradient-text">
                15,000+
              </div>
              <div className="text-xs sm:text-sm text-slate-300 uppercase tracking-wider font-medium">
                Active Members
              </div>
            </div>
            <div className="space-y-1">
              <div className="text-2xl sm:text-4xl font-bold text-white creato-gradient-text">
                99.99%
              </div>
              <div className="text-xs sm:text-sm text-slate-300 uppercase tracking-wider font-medium">
                Service Uptime
              </div>
            </div>
            <div className="space-y-1">
              <div className="text-2xl sm:text-4xl font-bold text-white creato-gradient-text">
                4.9 / 5
              </div>
              <div className="text-xs sm:text-sm text-slate-300 uppercase tracking-wider font-medium">
                App Store Rating
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION: FEATURES ─────────────────────────────────────── */}
      <section
        id="features"
        className="py-10 sm:py-14 lg:py-16 px-4 sm:px-8 relative animate-fade-in-up opacity-0"
        style={{ animationDelay: "0.3s" }}
      >
        <div className="mx-auto max-w-7xl relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-6 md:mb-10">
            <div className="w-fit mx-auto inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-slate-300 text-xs font-medium uppercase tracking-wider mb-4">
              <Zap className="size-3.5" /> Features
            </div>
            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-white">
              <span className="creato-title-text">All the tools for financial </span>
              <span className="creato-gradient-text">mastery</span>
            </h2>
            <p className="mt-3 sm:mt-4 text-sm sm:text-base text-slate-400 font-normal max-w-2xl mx-auto">
              Ledgerly is built for tracking, forecasting, budgeting, and optimizing your balance
              securely without spreadsheets.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
            {FEATURES.map((feat, idx) => (
              <div
                key={idx}
                className="creato-glass rounded-2xl p-6 sm:p-7 creato-glass-hover space-y-4 group animate-fade-in-up opacity-0"
                style={{ animationDelay: `${0.4 + idx * 0.1}s` }}
              >
                <div className="flex items-center gap-3">
                  <div className="size-11 rounded-xl bg-white/10 border border-white/10 text-white flex items-center justify-center shrink-0 transition-all">
                    <feat.icon className="size-5" />
                  </div>
                  <h3 className="text-base sm:text-lg font-normal text-white">{feat.title}</h3>
                </div>
                <p className="text-sm text-slate-400 font-normal leading-relaxed">{feat.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION: HOW IT WORKS ─────────────────────────────────── */}
      <section
        id="how-it-works"
        className="py-12 sm:py-16 lg:py-20 px-4 sm:px-8 relative overflow-hidden"
      >
        <div className="mx-auto max-w-5xl relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
            <div className="w-fit mx-auto inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-slate-300 text-xs font-medium uppercase tracking-wider mb-4">
              <TrendingUp className="size-3.5" /> Workflow
            </div>
            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-white">
              <span className="creato-title-text">Three steps to </span>
              <span className="creato-gradient-text">clarity</span>
            </h2>
            <p className="mt-3 text-sm text-slate-400 max-w-xl mx-auto font-normal">
              No complex setups, no learning curve. Get complete clarity over your balances in under
              5 minutes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Step 1 */}
            <div className="creato-glass rounded-3xl p-6 sm:p-8 space-y-4 border border-white/5 bg-white/[0.01] hover:border-white/10 transition-all duration-300 relative">
              <div className="absolute top-4 right-6 text-5xl font-black text-white/5">01</div>
              <div className="size-12 rounded-2xl bg-white/5 border border-white/10 text-slate-200 flex items-center justify-center">
                <Sparkles className="size-6 text-white" />
              </div>
              <h3 className="text-lg font-bold text-white mt-4">1. Connect or Record</h3>
              <p className="text-xs sm:text-sm text-slate-400 font-normal leading-relaxed">
                Log your daily transactions manually using our fast hotkeys, or upload your bank CSV
                statement file.
              </p>
            </div>

            {/* Step 2 */}
            <div className="creato-glass rounded-3xl p-6 sm:p-8 space-y-4 border border-white/5 bg-white/[0.01] hover:border-white/10 transition-all duration-300 relative">
              <div className="absolute top-4 right-6 text-5xl font-black text-white/5">02</div>
              <div className="size-12 rounded-2xl bg-white/5 border border-white/10 text-slate-200 flex items-center justify-center">
                <Wallet className="size-6 text-white" />
              </div>
              <h3 className="text-lg font-bold text-white mt-4">2. Set Category Limits</h3>
              <p className="text-xs sm:text-sm text-slate-400 font-normal leading-relaxed">
                Define monthly budget caps for Food, Travel, Rent, and other categories to stay
                within your bounds.
              </p>
            </div>

            {/* Step 3 */}
            <div className="creato-glass rounded-3xl p-6 sm:p-8 space-y-4 border border-white/5 bg-white/[0.01] hover:border-white/10 transition-all duration-300 relative">
              <div className="absolute top-4 right-6 text-5xl font-black text-white/5">03</div>
              <div className="size-12 rounded-2xl bg-white/5 border border-white/10 text-slate-200 flex items-center justify-center">
                <Sparkles className="size-6 text-white" />
              </div>
              <h3 className="text-lg font-bold text-white mt-4">3. Analyze & Review</h3>
              <p className="text-xs sm:text-sm text-slate-400 font-normal leading-relaxed">
                Receive Gemini AI-driven monthly breakdowns, real-time metrics, and custom charts
                detailing savings rate.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION: PRICING ──────────────────────────────────────── */}
      <section
        id="pricing"
        className="py-10 sm:py-14 lg:py-16 px-4 sm:px-8 relative animate-fade-in-up opacity-0"
        style={{ animationDelay: "0.5s" }}
      >
        <div className="mx-auto max-w-7xl text-center relative z-10">
          <div className="w-fit mx-auto inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-slate-300 text-xs font-medium uppercase tracking-wider mb-4">
            <Wallet className="size-3.5" /> Pricing
          </div>
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-white">
            <span className="creato-title-text">Fair & </span>
            <span className="creato-gradient-text">transparent plans</span>
          </h2>
          <p className="mt-3 text-sm text-slate-400 max-w-xl mx-auto font-normal">
            Start tracking for free today. Upgrade anytime as your financial goals grow.
          </p>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto text-left items-stretch w-full">
            {/* Free Plan */}
            <div className="creato-glass rounded-3xl p-6 md:p-8 flex flex-col justify-between border border-white/5 bg-white/[0.01] hover:border-white/15 hover:bg-white/[0.03] transition-all duration-300 w-full">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Free Forever
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-white/5 text-slate-300 border border-white/10">
                    Starter
                  </span>
                </div>
                <div>
                  <div className="text-3xl md:text-4xl font-bold text-white">$0</div>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Perfect to get started tracking
                  </p>
                </div>

                <div className="border-t border-white/5 pt-4 space-y-2.5">
                  <div className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300">
                    <Check className="size-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Unlimited manual transactions</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300">
                    <Check className="size-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>6 category budget caps</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300">
                    <Check className="size-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Bank CSV statement import</span>
                  </div>
                </div>
              </div>

              <Link
                to="/auth"
                className="w-full py-3 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 text-white text-center font-semibold text-xs sm:text-sm hover:-translate-y-0.5 transition-all block mt-8"
              >
                Get Started
              </Link>
            </div>

            {/* Pro Plan */}
            <div className="creato-glass rounded-3xl p-6 md:p-8 flex flex-col justify-between relative border border-violet-500/40 bg-violet-950/[0.08] hover:border-violet-500/60 shadow-[0_20px_50px_rgba(139,92,246,0.08)] transition-all duration-300 md:-translate-y-2 w-full">
              <div className="absolute -top-3 right-6 bg-violet-600 text-white text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border border-violet-400/30">
                Most Popular
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-violet-400 uppercase tracking-wider">
                    Pro Edition
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-violet-500/10 text-violet-300 border border-violet-500/20">
                    AI Review
                  </span>
                </div>
                <div>
                  <div className="text-3xl md:text-4xl font-bold text-white">
                    $4.99 <span className="text-sm font-medium text-slate-400">/ mo</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 mt-1">
                    Unlock full financial powers
                  </p>
                </div>

                <div className="border-t border-violet-500/20 pt-4 space-y-2.5">
                  <div className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200">
                    <Check className="size-4 text-violet-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="font-semibold text-white">Everything in Free</strong>
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200">
                    <Check className="size-4 text-violet-400 shrink-0 mt-0.5" />
                    <span>Gemini AI monthly reviews</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200">
                    <Check className="size-4 text-violet-400 shrink-0 mt-0.5" />
                    <span>Unlimited category budgets</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200">
                    <Check className="size-4 text-violet-400 shrink-0 mt-0.5" />
                    <span>Customizable money insights</span>
                  </div>
                </div>
              </div>

              <Link
                to="/auth"
                className="w-full py-3 rounded-2xl bg-white text-[#0c0d0e] text-center font-semibold text-xs sm:text-sm hover:bg-slate-200 hover:-translate-y-0.5 transition-all block mt-8 shadow-lg shadow-violet-500/10"
              >
                Start Trial
              </Link>
            </div>

            {/* Team Plan */}
            <div className="creato-glass rounded-3xl p-6 md:p-8 flex flex-col justify-between border border-white/5 bg-white/[0.01] opacity-85 hover:opacity-100 hover:border-white/15 hover:bg-white/[0.03] transition-all duration-300 w-full">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Family / Team
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-white/5 text-slate-300 border border-white/10">
                    Multi-User
                  </span>
                </div>
                <div>
                  <div className="text-3xl md:text-4xl font-bold text-white">
                    $9.99 <span className="text-sm font-medium text-slate-400">/ mo</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Share ledgers with household
                  </p>
                </div>

                <div className="border-t border-white/5 pt-4 space-y-2.5">
                  <div className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300">
                    <Check className="size-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Shared household ledgers</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300">
                    <Check className="size-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Up to 5 collaborative members</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300">
                    <Check className="size-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Access control & tracking details</span>
                  </div>
                </div>
              </div>

              <Button
                disabled
                variant="secondary"
                className="w-full py-2 md:py-3 rounded-xl md:rounded-2xl font-semibold opacity-50 cursor-not-allowed border border-white/10 bg-white/5 text-white text-xs sm:text-sm mt-6 md:mt-8"
              >
                Coming Soon
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION: TESTIMONIALS ─────────────────────────────────── */}
      <section
        id="testimonials"
        className="py-12 sm:py-16 lg:py-20 px-4 sm:px-8 relative overflow-hidden"
      >
        <div className="mx-auto max-w-5xl relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
            <div className="w-fit mx-auto inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-slate-300 text-xs font-medium uppercase tracking-wider mb-4">
              <MessageSquare className="size-3.5" /> Reviews
            </div>
            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-white">
              <span className="creato-title-text">Loved by </span>
              <span className="creato-gradient-text">thousands</span>
            </h2>
            <p className="mt-3 text-sm text-slate-400 max-w-xl mx-auto font-normal">
              See how Ledgerly helps tech founders, developers, and families manage their financial
              health.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="creato-glass rounded-3xl p-6 sm:p-8 space-y-4 border border-white/5 bg-white/[0.01]">
              <div className="flex items-center gap-1 text-amber-400">
                <Star className="size-3.5 fill-amber-400" />
                <Star className="size-3.5 fill-amber-400" />
                <Star className="size-3.5 fill-amber-400" />
                <Star className="size-3.5 fill-amber-400" />
                <Star className="size-3.5 fill-amber-400" />
              </div>
              <p className="text-xs sm:text-sm text-slate-350 leading-relaxed font-normal">
                "The Row-Level Security sold it for me. I wanted my transaction data completely
                private from everyone else, and Ledgerly enforces that beautifully at the DB level.
                The Gemini AI monthly reviews are also incredibly smart!"
              </p>
              <div className="flex items-center gap-3 pt-2">
                <div className="size-8 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center font-bold text-xs text-white">
                  AH
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Alex H.</div>
                  <div className="text-[10px] text-slate-455">Software Engineer</div>
                </div>
              </div>
            </div>

            <div className="creato-glass rounded-3xl p-6 sm:p-8 space-y-4 border border-white/5 bg-white/[0.01]">
              <div className="flex items-center gap-1 text-amber-400">
                <Star className="size-3.5 fill-amber-400" />
                <Star className="size-3.5 fill-amber-400" />
                <Star className="size-3.5 fill-amber-400" />
                <Star className="size-3.5 fill-amber-400" />
                <Star className="size-3.5 fill-amber-400" />
              </div>
              <p className="text-xs sm:text-sm text-slate-350 leading-relaxed font-normal">
                "We share a ledger with my husband to track house bills and groceries. Being able to
                see spending rings updates in real time has completely cleared up our financial
                arguments. The UI looks incredibly clean and modern."
              </p>
              <div className="flex items-center gap-3 pt-2">
                <div className="size-8 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center font-bold text-xs text-white">
                  MS
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Maria S.</div>
                  <div className="text-[10px] text-slate-455">Family Administrator</div>
                </div>
              </div>
            </div>

            <div className="creato-glass rounded-3xl p-6 sm:p-8 space-y-4 border border-white/5 bg-white/[0.01]">
              <div className="flex items-center gap-1 text-amber-400">
                <Star className="size-3.5 fill-amber-400" />
                <Star className="size-3.5 fill-amber-400" />
                <Star className="size-3.5 fill-amber-400" />
                <Star className="size-3.5 fill-amber-400" />
                <Star className="size-3.5 fill-amber-400" />
              </div>
              <p className="text-xs sm:text-sm text-slate-355 leading-relaxed font-normal">
                "Ledgerly is precisely what I needed as a freelancer. Importing my bank CSV
                statements takes less than a minute, and the custom budget limits make sure I keep
                my business expenses isolated from personal ones."
              </p>
              <div className="flex items-center gap-3 pt-2">
                <div className="size-8 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center font-bold text-xs text-white">
                  DK
                </div>
                <div>
                  <div className="text-xs font-bold text-white">David K.</div>
                  <div className="text-[10px] text-slate-455">Creative Designer</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── FAQ SECTION ───────────────────────────────────────────── */}
      <div className="-mt-8">
        <FaqSection />
      </div>

      {/* ─── CTA BANNER SECTION ────────────────────────────────────── */}
      <section
        className="py-10 sm:py-12 px-4 sm:px-8 text-center relative overflow-hidden my-8 mx-4 sm:mx-8 max-w-6xl lg:mx-auto rounded-3xl animate-fade-in-up opacity-0"
        style={{
          background: "rgba(22, 23, 24, 0.65)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          border: "1px solid rgba(6, 182, 212, 0.2)",
          boxShadow: "0 20px 60px rgba(0, 0, 0, 0.4)",
          animationDelay: "0.8s",
        }}
      >
        {/* Soft internal gradient glow */}
        <div className="absolute inset-0 m-auto w-[350px] h-[180px] rounded-full bg-cyan-600/10 blur-[80px] pointer-events-none z-0" />

        <div className="mx-auto max-w-4xl space-y-3 relative z-10">
          <div className="w-fit mx-auto inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-white/5 text-slate-300 text-xs font-semibold uppercase">
            <Sparkles className="size-3.5" />
            <span>FINANCIAL FREEDOM STARTS HERE</span>
          </div>

          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-white leading-tight">
            <span className="creato-title-text">Ready to </span>
            <span className="creato-gradient-text">take control?</span>
          </h2>

          <p className="text-slate-400 text-base sm:text-lg max-w-xl mx-auto leading-relaxed font-normal">
            Join thousands who have already stopped wondering where their money went.
          </p>

          <div className="pt-4">
            <Link
              to="/auth"
              className="inline-flex items-center gap-2 px-8 py-4 bg-white hover:bg-slate-200 text-[#0c0d0e] rounded-full font-semibold text-base shadow-md hover:-translate-y-0.5 transition-all"
            >
              Start tracking for free <ArrowRight className="size-5" />
            </Link>
          </div>
        </div>
      </section>

      <Footer isLanding />
    </div>
  );
}
