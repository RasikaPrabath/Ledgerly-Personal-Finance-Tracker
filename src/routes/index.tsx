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
  Repeat,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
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
          stroke="url(#donut-grad-purple)"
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
          <linearGradient id="donut-grad-purple" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl sm:text-3xl font-semibold text-white">756,098</span>
        <span className="text-[10px] text-slate-400 font-medium">Total Tracked</span>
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
          <stop offset="0%" stopColor="rgba(139,92,246,0.3)" />
          <stop offset="100%" stopColor="rgba(139,92,246,0)" />
        </linearGradient>
        <linearGradient id="line-stroke" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#8b5cf6" />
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
        <circle key={i} cx={x} cy={y} r="3" fill="#8b5cf6" stroke="#0a0e27" strokeWidth="1.5" />
      ))}
    </svg>
  );
}

/* ─── Mini Sparkline ───────────────────────────────────────────── */
function Sparkline({ color = "#8b5cf6" }: { color?: string }) {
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
        <span className="text-[10px] sm:text-xs text-slate-400 font-medium">{label}</span>
        <Sparkline color={color} />
      </div>
      <div className="text-lg sm:text-xl font-semibold text-white">{value}</div>
      <div className="text-[10px] font-semibold" style={{ color }}>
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
    a: "Yes. The Free plan has no time limit and includes unlimited transactions, 6 budget categories, CSV import, recurring rules, and 6-month trend charts. Pro adds AI reviews and more.",
  },
  {
    q: "How does the AI monthly review work?",
    a: "When you click 'Generate review', Ledgerly sends your real transaction data to Google Gemini 3.6 Flash. The AI returns a personalised markdown report covering where your money went, how it compares to last month, your budget results, and 3 specific action items.",
  },
  {
    q: "Is my financial data private?",
    a: "Absolutely. Every database table has Row-Level Security enabled. This means your records are enforced at the database level to be readable only by you — not even other authenticated users can see them.",
  },
];

function FaqSection() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section id="faq" className="py-16 sm:py-24 lg:py-32 relative overflow-hidden animate-fade-in-up opacity-0" style={{ animationDelay: "0.7s" }}>
      <div className="max-w-3xl mx-auto px-4 relative z-10">
        <div className="text-center mb-8">
          <div className="w-fit mx-auto inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-slate-300 text-xs font-medium uppercase tracking-wider mb-4">
            <ShieldCheck className="size-3.5" /> FAQ
          </div>
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-white">
            <span className="creato-title-text">Questions & </span>
            <span className="creato-gradient-text">answers</span>
          </h2>
          <p className="mt-3 text-slate-400 text-sm sm:text-base max-w-xl mx-auto font-normal">
            Everything you need to know before you start tracking.
          </p>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, i) => (
            <div
              key={i}
              className="creato-glass rounded-2xl overflow-hidden transition-all duration-300 hover:border-white/15"
            >
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left font-medium text-white cursor-pointer"
              >
                <span className="text-sm sm:text-base leading-snug">{faq.q}</span>
                <ChevronDown
                  className={`size-5 shrink-0 text-slate-400 transition-transform duration-300 ${open === i ? "rotate-180" : ""}`}
                />
              </button>
              {open === i && (
                <div className="px-6 pb-5 text-sm text-slate-400 font-medium leading-relaxed border-t border-white/5 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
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
        <div className="flex flex-col h-full justify-between animate-fade-in">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-indigo-400" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">Net Worth Monitor</span>
              </div>
              <span className="text-[9px] text-slate-300 bg-white/5 border border-white/10 px-2 py-0.5 rounded-full font-medium">Live Balance</span>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="border border-white/5 bg-white/[0.02] rounded-xl p-3">
                <span className="text-[10px] text-slate-450 font-medium block">Checking & Savings</span>
                <span className="text-sm sm:text-base font-semibold text-white mt-0.5">$32,045.22</span>
                <div className="text-[9px] text-indigo-400 font-semibold mt-0.5">Updated just now</div>
              </div>
              <div className="border border-white/5 bg-white/[0.02] rounded-xl p-3">
                <span className="text-[10px] text-slate-450 font-medium block">Investments</span>
                <span className="text-sm sm:text-base font-semibold text-white mt-0.5">$73,288.78</span>
                <div className="text-[9px] text-indigo-400 font-semibold mt-0.5">Updated just now</div>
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
        <div className="flex flex-col h-full justify-between animate-fade-in">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-violet-400" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">Smart Category Ceilings</span>
              </div>
              <span className="text-[9px] text-slate-300 bg-white/5 border border-white/10 px-2 py-0.5 rounded-full font-medium">Active Warnings</span>
            </div>

            <div className="space-y-3.5">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-medium text-slate-300">
                  <span>Groceries</span>
                  <span className="text-slate-450">$320 / $500</span>
                </div>
                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/8">
                  <div className="h-full bg-gradient-to-r from-emerald-500/80 to-teal-400/80 rounded-full w-[64%]" />
                </div>
              </div>
              
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-medium text-slate-300">
                  <span>Dining Out</span>
                  <span className="text-violet-400 font-semibold">$185 / $200 (92% Used)</span>
                </div>
                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/8">
                  <div className="h-full bg-gradient-to-r from-violet-500/80 to-indigo-400/80 rounded-full w-[92.5%]" />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-medium text-slate-300">
                  <span>Shopping</span>
                  <span className="text-slate-450">$45 / $150</span>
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
        <div className="flex flex-col h-full justify-between animate-fade-in">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-indigo-455" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">Auto-Post Calendar</span>
              </div>
              <span className="text-[9px] text-slate-300 bg-white/5 border border-white/10 px-2 py-0.5 rounded-full font-medium">Automatic scheduler</span>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-white/5 border border-white/5 hover:border-white/15 transition-all text-[11px] font-medium text-white">
                <div className="flex items-center gap-2">
                  <span className="text-[8px] px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-slate-300 font-bold">Bill</span>
                  <span>Rent & Utilities</span>
                </div>
                <div className="text-right">
                  <span className="font-semibold text-slate-200">-$1,200.00</span>
                  <div className="text-[8px] text-slate-450 mt-0.5">Due in 5 days</div>
                </div>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg bg-white/5 border border-white/5 hover:border-white/15 transition-all text-[11px] font-medium text-white">
                <div className="flex items-center gap-2">
                  <span className="text-[8px] px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 font-bold border border-indigo-500/20">Salary</span>
                  <span>Tech Corp Inc.</span>
                </div>
                <div className="text-right">
                  <span className="font-semibold text-emerald-400">+$4,500.00</span>
                  <div className="text-[8px] text-slate-450 mt-0.5">Due in 10 days</div>
                </div>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg bg-white/5 border border-white/5 hover:border-white/15 transition-all text-[11px] font-medium text-white">
                <div className="flex items-center gap-2">
                  <span className="text-[8px] px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-slate-300 font-bold">Sub</span>
                  <span>Spotify Premium</span>
                </div>
                <div className="text-right">
                  <span className="font-semibold text-slate-200">-$14.99</span>
                  <div className="text-[8px] text-slate-450 mt-0.5">Due in 12 days</div>
                </div>
              </div>
            </div>
          </div>

          <div className="text-[10px] text-slate-500 text-center mt-2 font-medium">
            💡 Transactions post automatically on due date. No manual inputs required.
          </div>
        </div>
      );
    case "import":
      return (
        <div className="flex flex-col h-full justify-between animate-fade-in">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-violet-400" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">Column Mapper & Deduplicator</span>
              </div>
              <span className="text-[9px] text-slate-300 bg-white/5 border border-white/10 px-2 py-0.5 rounded-full font-medium">Zero Duplicates</span>
            </div>

            <div className="grid grid-cols-3 gap-2 bg-white/5 p-2 rounded-lg border border-white/10 text-[9px] text-slate-400 text-center">
              <div className="flex flex-col items-center">
                <span className="font-bold text-slate-300 mb-0.5">Col A ➔ Date</span>
                <span className="text-[8px] opacity-75">Parsed correctly</span>
              </div>
              <div className="flex flex-col items-center border-x border-white/15">
                <span className="font-bold text-slate-300 mb-0.5">Col B ➔ Description</span>
                <span className="text-[8px] opacity-75">Mapped to Name</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="font-bold text-slate-300 mb-0.5">Col C ➔ Amount</span>
                <span className="text-[8px] opacity-75">Negative expense</span>
              </div>
            </div>

            <div className="space-y-1.5 text-[10px]">
              <div className="flex items-center justify-between p-2 rounded-md bg-white/[0.02] border border-white/5 text-slate-300">
                <span>Dec 8 • Starbucks Coffee</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white">-$4.85</span>
                  <span className="text-[8px] text-emerald-400 bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10 font-bold">Ready</span>
                </div>
              </div>
              <div className="flex items-center justify-between p-2 rounded-md bg-white/[0.02] border border-white/5 text-slate-300">
                <span>Dec 7 • Landlord Rent</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white">-$1,200.00</span>
                  <span className="text-[8px] text-emerald-400 bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10 font-bold">Ready</span>
                </div>
              </div>
              <div className="flex items-center justify-between p-2 rounded-md bg-white/[0.02] border border-white/5 text-slate-500 line-through">
                <span>Dec 8 • Starbucks Coffee</span>
                <div className="flex items-center gap-2 not-line-through">
                  <span className="font-semibold text-slate-500 line-through">-$4.85</span>
                  <span className="text-[8px] text-amber-450 bg-amber-500/5 px-2 py-0.5 rounded border border-amber-500/10 font-bold">Duplicate</span>
                </div>
              </div>
            </div>
          </div>

          <div className="text-[10px] text-slate-500 text-center mt-2 font-medium">
            🛡️ Safe import: we hash-check transactions to skip duplicates automatically.
          </div>
        </div>
      );
    case "ai-review":
      return (
        <div className="flex flex-col h-full justify-between animate-fade-in">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-violet-400" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">Gemini AI Advisor</span>
              </div>
              <span className="text-[9px] text-slate-300 bg-white/5 border border-white/10 px-2 py-0.5 rounded-full font-medium">AI Money Review</span>
            </div>

            <div className="border border-white/5 rounded-xl bg-white/[0.02] p-3 space-y-2.5">
              <div className="flex items-center justify-between border-b border-white/5 pb-2 text-[9px] font-medium text-slate-500">
                <span>Financial Habit Report</span>
                <span>AI Insights Generated</span>
              </div>
              <p className="text-[11px] text-slate-350 leading-relaxed italic">
                "Your dining expenses increased by 14% this month. Try setting a weekly cap of $40 to save approximately $160 next month."
              </p>
              <div className="flex gap-1.5">
                <span className="text-[8px] bg-violet-500/10 text-violet-400 border border-violet-500/20 px-2.5 py-0.5 rounded-full font-semibold">Tip 1: Cap dining</span>
                <span className="text-[8px] bg-violet-500/10 text-violet-400 border border-violet-500/20 px-2.5 py-0.5 rounded-full font-semibold">Tip 2: Automate bills</span>
              </div>
            </div>
          </div>

          <div className="text-[10px] text-slate-500 text-center mt-2 font-medium">
            ✨ AI review uses strictly your transactions. No external or data sharing.
          </div>
        </div>
      );
    case "security":
      return (
        <div className="flex flex-col h-full justify-between animate-fade-in">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-indigo-400" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">Database Row Level Security (RLS)</span>
              </div>
              <span className="text-[9px] text-slate-350 bg-white/5 border border-white/10 px-2 py-0.5 rounded-full font-medium">Verified Guard</span>
            </div>

            <div className="flex flex-col items-center justify-center p-4 border border-white/5 rounded-xl bg-white/[0.01] space-y-2">
              <div className="size-10 rounded-full bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
                <ShieldCheck className="size-5" />
              </div>
              <div className="text-center">
                <span className="text-xs font-semibold text-white block">Row-Level Security Enforced</span>
                <p className="text-[10px] text-slate-450 mt-1">Enforced at the database layer; records are locked to your user ID.</p>
              </div>
            </div>

            <div className="space-y-1.5 text-[9.5px]">
              <div className="flex items-center justify-between p-2.5 rounded border border-white/5 bg-white/[0.01]">
                <span className="text-slate-300 font-medium font-mono">select * where user_id = current_user()</span>
                <div className="flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-emerald-400" />
                  <span className="text-emerald-400 font-bold uppercase tracking-wider text-[8px]">Access Granted</span>
                </div>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded border border-white/5 bg-white/[0.01]">
                <span className="text-slate-400 font-mono">select * where user_id = other_user()</span>
                <div className="flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-rose-500" />
                  <span className="text-rose-400 font-bold uppercase tracking-wider text-[8px]">Access Blocked</span>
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
      {/* Premium Dark Glow Background Elements */}
      <div className="absolute top-[-15%] left-[10%] w-[650px] h-[650px] rounded-full bg-violet-600/[0.18] blur-[165px] pointer-events-none z-0" />
      <div className="absolute top-[35%] right-[-10%] w-[750px] h-[750px] rounded-full bg-indigo-500/[0.15] blur-[180px] pointer-events-none z-0" />
      <div className="absolute bottom-[5%] left-[5%] w-[650px] h-[650px] rounded-full bg-violet-600/[0.18] blur-[165px] pointer-events-none z-0" />

      <Navbar isLanding />

      {/* ─── HERO SECTION ──────────────────────────────────────────── */}
      <section className="relative w-full pt-8 pb-10 lg:pt-14 lg:pb-20 overflow-hidden">
        <div className="mx-auto max-w-7xl px-5 lg:px-8 w-full relative z-10">
          <div className="text-center max-w-4xl mx-auto space-y-6">
            {/* Badge */}
            <div className="w-fit mx-auto inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md">
              <span className="size-2 rounded-full bg-white/40 animate-pulse" />
              <span className="text-xs font-medium text-slate-300 uppercase tracking-wider">
                Smart Financial Tracking
              </span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-7xl lg:text-[80px] xl:text-[88px] font-extrabold leading-[1.05] tracking-tighter text-white">
              <span className="creato-title-text">Master your </span>
              <span className="creato-gradient-text">finances</span>
              <br />
              <span className="creato-title-text">with AI insights</span>
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-slate-400 leading-relaxed font-normal max-w-2xl mx-auto">
              Take complete control of your money with Ledgerly.
              Log your spending in seconds, keep category budgets honest, and let AI analyze your financial habits to help you save more.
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
                      className="size-8 rounded-full border-2 border-black bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center text-[10px] font-medium text-white"
                    >
                      {String.fromCharCode(64 + i)}
                    </div>
                  ))}
                </div>
                <span className="text-xs text-slate-400 font-medium">2,000+ users</span>
              </div>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="size-3.5 text-amber-400 fill-amber-400" />
                ))}
                <span className="text-xs text-slate-400 font-medium ml-1">4.9/5</span>
              </div>
            </div>
          </div>

          {/* ─── INTERACTIVE SHOWCASE WIDGET (Compact details) ─────────── */}
          <div className="mt-16 w-full max-w-5xl mx-auto creato-glass rounded-3xl border border-white/10 p-6 md:p-8 bg-slate-955/40 backdrop-blur-2xl relative overflow-hidden animate-fade-in-up opacity-0" style={{ animationDelay: "0.2s" }}>
            {/* Background Soft Glows */}
            <div className="absolute -top-40 -right-40 w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-violet-600/10 rounded-full blur-[100px] pointer-events-none" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch relative z-10">
              {/* Left Column: Selector Buttons & Highlights */}
              <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
                <div className="space-y-3.5">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-slate-300 text-[10px] font-bold uppercase tracking-wider">
                    <Sparkles className="size-3 text-purple-400" /> Live Demo Showcase
                  </div>
                  <h3 className="text-xl sm:text-2xl font-semibold text-white tracking-tight leading-snug">
                    {activeTab.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 font-normal leading-relaxed">
                    {activeTab.subtitle}
                  </p>
                </div>

                {/* Vertical tabs for desktop, horizontal scroll tabs for mobile */}
                <div className="flex lg:flex-col overflow-x-auto lg:overflow-visible gap-2 pb-2 lg:pb-0 no-scrollbar">
                  {ATTRIBUTES_TABS.map((tab) => {
                    const TabIcon = tab.icon;
                    const isActive = activeTabId === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTabId(tab.id)}
                        className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl border text-xs font-semibold whitespace-nowrap transition-all duration-300 cursor-pointer ${
                          isActive
                            ? "bg-white text-slate-950 border-white shadow-[0_4px_20px_rgba(255,255,255,0.15)]"
                            : "bg-white/5 border-white/5 text-slate-400 hover:bg-white/10 hover:border-white/10 hover:text-white"
                        }`}
                      >
                        <TabIcon className={`size-4 ${isActive ? "text-slate-950" : "text-slate-400"}`} />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Highlights checklist (Desktop only) */}
                <div className="hidden lg:block space-y-2 border-t border-white/5 pt-4">
                  {activeTab.highlights.map((h, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-slate-400 font-medium">
                      <Check className="size-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Virtual App Window */}
              <div className="lg:col-span-7 flex flex-col justify-center">
                <div className="w-full border border-white/10 rounded-2xl bg-black/50 backdrop-blur-xl p-5 md:p-6 shadow-2xl relative flex flex-col justify-between min-h-[350px] md:min-h-[380px]">
                  {/* Window Chrome Header Bar */}
                  <div className="absolute top-4 left-4 flex gap-1.5 z-20">
                    <span className="size-2 rounded-full bg-[#ff5f56]" />
                    <span className="size-2 rounded-full bg-[#ffbd2e]" />
                    <span className="size-2 rounded-full bg-[#27c93f]" />
                  </div>
                  
                  {/* Tab Render Screen */}
                  <div className="pt-6 flex-1 flex flex-col justify-between">
                    <ActivePreview id={activeTabId} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION: FEATURES ─────────────────────────────────────── */}
      <section id="features" className="py-10 sm:py-14 lg:py-16 px-4 sm:px-8 relative animate-fade-in-up opacity-0" style={{ animationDelay: "0.3s" }}>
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
              Ledgerly is built for tracking, forecasting, budgeting, and optimizing your balance securely without spreadsheets.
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

      {/* ─── SECTION: PRICING ──────────────────────────────────────── */}
      <section id="pricing" className="py-10 sm:py-14 lg:py-16 px-4 sm:px-8 relative animate-fade-in-up opacity-0" style={{ animationDelay: "0.5s" }}>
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

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5 max-w-5xl mx-auto text-left">
            {/* Free Plan */}
            <div className="creato-glass rounded-2xl p-6 flex flex-col justify-between animate-fade-in-up opacity-0" style={{ animationDelay: "0.6s" }}>
              <div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Free Forever</span>
                <div className="text-3xl font-semibold text-white mt-1.5">$0</div>
                <p className="text-xs text-slate-400 mt-2">Unlimited transactions, 6 category budget caps, bank CSV file import.</p>
              </div>
              <Link to="/auth" className="w-full py-2.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-white text-center font-medium text-xs hover:-translate-y-0.5 transition-all block mt-5">
                Get Started
              </Link>
            </div>

            {/* Pro Plan */}
            <div className="creato-glass rounded-2xl p-6 flex flex-col justify-between relative animate-fade-in-up opacity-0" style={{ animationDelay: "0.7s", background: "rgba(22, 23, 24, 0.6)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", border: "1.5px solid rgba(139, 92, 246, 0.35)", boxShadow: "0 10px 40px rgba(139, 92, 246, 0.08), inset 0 1px 0 rgba(255,255,255,0.05)" }}>
              <div className="absolute -top-3 right-4 bg-white text-[#0c0d0e] text-[9px] font-bold uppercase px-2.5 py-0.5 rounded-full">Popular</div>
              <div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Pro Edition</span>
                <div className="text-3xl font-semibold text-white mt-1.5">$4.99 <span className="text-xs text-slate-500 font-medium">/ mo</span></div>
                <p className="text-xs text-slate-400 mt-2">Everything in Free + Gemini AI Reviews & unlimited budgets.</p>
              </div>
              <Link to="/auth" className="w-full py-2.5 rounded-full bg-white text-[#0c0d0e] text-center font-semibold text-xs hover:bg-slate-200 hover:-translate-y-0.5 transition-all block mt-5">
                Start Trial
              </Link>
            </div>

            {/* Team Plan */}
            <div className="creato-glass rounded-2xl p-6 flex flex-col justify-between animate-fade-in-up opacity-0" style={{ animationDelay: "0.8s" }}>
              <div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Family / Team</span>
                <div className="text-3xl font-semibold text-white mt-1.5">$9.99 <span className="text-xs text-slate-500 font-medium">/ mo</span></div>
                <p className="text-xs text-slate-400 mt-2">Shared household ledgers for up to 5 members.</p>
              </div>
              <Button disabled variant="secondary" className="w-full py-2.5 rounded-full font-medium opacity-40 cursor-not-allowed border border-white/10 bg-white/5 text-white text-xs mt-5">
                Coming Soon
              </Button>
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
          border: "1px solid rgba(139, 92, 246, 0.2)",
          boxShadow: "0 20px 60px rgba(0, 0, 0, 0.4)",
          animationDelay: "0.8s",
        }}
      >
        {/* Soft internal gradient glow */}
        <div className="absolute inset-0 m-auto w-[350px] h-[180px] rounded-full bg-violet-600/10 blur-[80px] pointer-events-none z-0" />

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
