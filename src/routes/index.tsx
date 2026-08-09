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
    subtitle: "Track your full financial picture across bank accounts, investments, and expenses automatically.",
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
    subtitle: "Set realistic monthly limits per category and get amber warnings before you exceed your budget.",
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
    subtitle: "Never miss a payment. Rent, subscriptions, and salary auto-post seamlessly on due dates.",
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
    subtitle: "Import transactions from any bank CSV in seconds with automatic column detection and deduplication.",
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
    subtitle: "A plain-language monthly report analyzing your spending habits with 3 personalized money tips.",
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
    subtitle: "Your financial data is strictly private. RLS guarantees only your account can read your records.",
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
  {
    q: "Can I import from any bank?",
    a: "If your bank can export a CSV file (most can via internet banking), you can import it. Ledgerly lets you map any column layout to the required date, amount, and description fields.",
  },
  {
    q: "What happens if I import the same CSV twice?",
    a: "Nothing bad — Ledgerly generates a deduplication hash for every imported row. Re-importing the same file skips all existing rows and only inserts genuinely new ones.",
  },
];

function GeminiLogo({ className = "size-4", color }: { className?: string; color?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="gemini-sparkle-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4285F4" />
          <stop offset="35%" stopColor="#9B51E0" />
          <stop offset="70%" stopColor="#EA4335" />
          <stop offset="100%" stopColor="#FBBC05" />
        </linearGradient>
      </defs>
      <path
        d="M12 0C12 6.627 6.627 12 0 12C6.627 12 12 17.373 12 24C12 17.373 17.373 12 24 12C17.373 12 12 6.627 12 0Z"
        fill={color || "url(#gemini-sparkle-grad)"}
      />
    </svg>
  );
}

function FaqSection() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section id="faq" className="py-16 sm:py-20 border-t border-[#d2e9e2] relative overflow-hidden bg-[#f4faf8]">
      <div className="max-w-3xl mx-auto px-4">
        <div className="text-center mb-12">
          <div className="w-fit mx-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-none bg-[#0a4a35] text-white text-xs font-semibold uppercase mb-4">
            <ShieldCheck className="size-3.5" /> FAQ
          </div>
          <h2 className="text-2xl sm:text-4xl font-bold text-[#0f3830] tracking-tight">
            Questions & answers
          </h2>
          <p className="mt-3 text-gray-600 text-sm sm:text-base max-w-xl mx-auto font-normal">
            Everything you need to know before you start tracking.
          </p>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, i) => (
            <div
              key={i}
              className="bg-white rounded-none border-2 border-[#d2e9e2] overflow-hidden transition-all duration-200 hover:border-[#0a4a35]"
            >
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left font-semibold text-[#0f3830]"
              >
                <span className="text-sm sm:text-base leading-snug">{faq.q}</span>
                <ChevronDown
                  className={`size-5 shrink-0 text-gray-500 transition-transform duration-300 ${open === i ? "rotate-180 text-[#0a4a35]" : ""}`}
                />
              </button>
              {open === i && (
                <div className="px-6 pb-5 text-sm text-gray-600 font-normal leading-relaxed border-t border-gray-100 pt-3">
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
    <div className="min-h-screen bg-[#f8faf9] text-[#0f3830] font-sans antialiased overflow-x-clip">
      <Navbar />

      {/* ─── HERO SECTION WITH SIMPLE TYPOGRAPHY ────────────────────────────── */}
      {/* ─── HERO SECTION WITH SIMPLE TYPOGRAPHY ────────────────────────────── */}
      <section className="relative w-full min-h-0 py-6 sm:py-8 lg:py-0 sm:min-h-[calc(100vh-64px)] lg:h-[calc(100vh-64px)] lg:min-h-[700px] flex items-stretch pt-4 sm:pt-6 lg:pt-8 overflow-hidden border-b border-gray-100 bg-white">
        {/* Background Image spanning the entire hero section */}
        <div className="absolute inset-0 w-full h-full z-10 overflow-hidden bg-white flex items-start justify-center lg:block">
          {/* Mobile View Image */}
          <img
            src="/images/Gemini_Generated_Image_dcdwidcdwidcdwid.jpg"
            alt="Ledgerly Hero Mobile Banner"
            className="w-full h-auto max-h-[360px] sm:max-h-[440px] object-contain -mt-4 sm:-mt-6 lg:hidden transition-transform"
            loading="eager"
            fetchPriority="high"
          />

          {/* Desktop View Image */}
          <img
            src="/images/hero_desktop_banner.png"
            alt="Ledgerly Hero Desktop Banner"
            className="hidden lg:block lg:w-full lg:h-full lg:object-cover lg:object-right lg:-translate-y-6 lg:scale-105 transition-transform"
            loading="eager"
            fetchPriority="high"
          />
        </div>

        <div className="mx-auto max-w-7xl px-5 lg:px-8 w-full relative z-20 h-full flex flex-col justify-between pt-0 pb-4 sm:pb-6 lg:pb-8">
          <div className="max-w-2xl lg:max-w-3xl text-left flex flex-col justify-between lg:justify-start space-y-4 sm:space-y-6 lg:space-y-8 h-full">
            {/* Top Text Block - Anchored cleanly at top of hero section */}
            <div className="space-y-2 sm:space-y-3 lg:space-y-4 pt-1 sm:pt-2">
              {/* 2D Highlighted Gemini AI Label (NO SURROUNDING BOX) */}
              <div className="w-fit inline-flex items-center gap-2 text-xs lg:text-sm font-black uppercase tracking-wider text-[#0a4a35]">
                <GeminiLogo className="size-5 lg:size-6 shrink-0" color="#0a4a35" />
                <span className="font-extrabold text-[#0a4a35]">POWERED BY</span>
                <span className="text-[#0a4a35] font-black text-sm lg:text-lg tracking-widest">
                  GEMINI
                </span>
                <span className="text-[#0a4a35] font-black text-xs lg:text-sm">AI</span>
              </div>

              {/* Main Simple Headline - Positioned at top */}
              <h1 className="text-3xl sm:text-5xl lg:text-[54px] xl:text-[60px] font-extrabold leading-[1.15] lg:leading-[1.12] tracking-tight text-[#0f3830] max-w-[210px] sm:max-w-none">
                Know exactly <span className="text-[#0a4a35]">where</span><br />
                <span className="text-[#0a4a35]">your money went.</span>
              </h1>

              {/* Simple Subheadline - Positioned at top */}
              <p className="text-xs sm:text-sm lg:text-base text-gray-800 leading-relaxed font-medium max-w-full sm:max-w-[290px] lg:max-w-[340px]">
                Log spending in seconds, keep category budgets honest, let recurring bills post themselves, and finish each month with an AI-written review of your habits.
              </p>
            </div>

            {/* Bottom Controls & Action Buttons Block */}
            <div className="space-y-3 sm:space-y-4 pt-2 sm:pt-4 lg:pt-0 mt-1 sm:mt-2 lg:mt-3">
              {/* Metrics Row - Modern Floating Glass Pill Badges */}
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-3 max-w-[360px] sm:max-w-md lg:max-w-xl py-1">
                <div className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-full bg-white/90 lg:bg-[#e2f4ee]/70 border border-[#0a4a35]/30 hover:border-[#0a4a35] shadow-xs transition-all">
                  <BarChart3 className="size-3.5 sm:size-4 shrink-0 text-[#0a4a35]" />
                  <span className="text-xs sm:text-sm font-black text-[#0f3830] whitespace-nowrap">6 months</span>
                  <span className="text-[9px] sm:text-[10px] font-bold text-[#0a4a35] uppercase tracking-wider whitespace-nowrap">TREND HISTORY</span>
                </div>

                <div className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-full bg-white/90 lg:bg-[#e2f4ee]/70 border border-[#0a4a35]/30 hover:border-[#0a4a35] shadow-xs transition-all">
                  <Sparkles className="size-3.5 sm:size-4 shrink-0 text-[#0a4a35]" />
                  <span className="text-xs sm:text-sm font-black text-[#0f3830] whitespace-nowrap">1 click</span>
                  <span className="text-[9px] sm:text-[10px] font-bold text-[#0a4a35] uppercase tracking-wider whitespace-nowrap">AI REVIEWS</span>
                </div>

                <div className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-full bg-white/90 lg:bg-[#e2f4ee]/70 border border-[#0a4a35]/30 hover:border-[#0a4a35] shadow-xs transition-all">
                  <FileSpreadsheet className="size-3.5 sm:size-4 shrink-0 text-[#0a4a35]" />
                  <span className="text-xs sm:text-sm font-black text-[#0f3830] whitespace-nowrap">0 dupes</span>
                  <span className="text-[9px] sm:text-[10px] font-bold text-[#0a4a35] uppercase tracking-wider whitespace-nowrap">CSV IMPORTS</span>
                </div>

                <div className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-full bg-white/90 lg:bg-[#e2f4ee]/70 border border-[#0a4a35]/30 hover:border-[#0a4a35] shadow-xs transition-all">
                  <ShieldCheck className="size-3.5 sm:size-4 shrink-0 text-[#0a4a35]" />
                  <span className="text-xs sm:text-sm font-black text-[#0f3830] whitespace-nowrap">100% private</span>
                  <span className="text-[9px] sm:text-[10px] font-bold text-[#0a4a35] uppercase tracking-wider whitespace-nowrap">RLS SECURE</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-row flex-wrap sm:flex-nowrap items-center justify-start gap-2.5 sm:gap-4 pt-2 sm:pt-3 lg:pt-2 w-full max-w-full sm:max-w-md">
                {user ? (
                  <>
                    <Link
                      to="/dashboard"
                      className="flex-1 sm:flex-none inline-flex items-center justify-center px-5 py-3 sm:px-7 sm:py-3.5 lg:px-8 lg:py-4 bg-[#0a4a35] hover:bg-[#073828] text-white rounded-none font-semibold text-xs sm:text-base lg:text-lg transition-colors shadow-sm cursor-pointer whitespace-nowrap"
                    >
                      Go to dashboard <ArrowRight className="ml-2 size-4 lg:size-5" />
                    </Link>
                    <a
                      href="#features"
                      className="flex-1 sm:flex-none inline-flex items-center justify-center px-4 py-3 sm:px-6 sm:py-3.5 bg-white hover:bg-[#f0faf7] text-[#0f3830] border border-[#00846B]/30 rounded-none font-semibold text-xs sm:text-base transition-colors shadow-xs cursor-pointer whitespace-nowrap text-center"
                    >
                      Explore features
                    </a>
                  </>
                ) : (
                  <>
                    <Link
                      to="/auth"
                      className="flex-1 inline-flex items-center justify-center px-3.5 py-3 sm:px-6 sm:py-3.5 lg:px-7 lg:py-4 bg-[#0a4a35] hover:bg-[#073828] text-white rounded-none font-semibold text-xs sm:text-base lg:text-lg transition-colors shadow-sm cursor-pointer whitespace-nowrap text-center"
                    >
                      Start tracking free <ArrowRight className="ml-1.5 size-3.5 sm:size-4 lg:size-5" />
                    </Link>
                    <Link
                      to="/auth"
                      className="flex-1 inline-flex items-center justify-center px-3.5 py-3 sm:px-6 sm:py-3.5 lg:px-7 lg:py-4 bg-white hover:bg-[#f0faf7] text-[#0f3830] border border-[#00846B]/30 rounded-none font-semibold text-xs sm:text-base lg:text-lg transition-colors shadow-xs cursor-pointer whitespace-nowrap text-center"
                    >
                      I have an account
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION: FEATURES ─────────────────────────────────────────────── */}
      <section id="features" className="pt-2 pb-12 sm:pt-3 sm:pb-16 px-4 sm:px-8 bg-white border-b border-[#e2f2ed]">
        <div className="mx-auto max-w-7xl">
          <div className="text-center max-w-3xl mx-auto mb-5 sm:mb-8 md:mb-14">
            <div className="w-fit mx-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-none bg-[#0a4a35] text-white text-xs font-semibold uppercase mb-4">
              <Zap className="size-3.5" /> Features
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold text-[#0f3830] tracking-tight">
              Everything you need for total money clarity
            </h2>
            <p className="mt-3 text-base text-gray-600 font-normal">
              Simple, powerful tools built for people who want to understand their financial habits.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-8 divide-y divide-[#d2e9e2] md:divide-y-0">
            {FEATURES.map((feat, idx) => (
              <div
                key={idx}
                className="bg-[#f8faf9] rounded-none p-3.5 sm:p-5 lg:p-6 border border-[#d2e9e2] md:border-2 md:border-[#d2e9e2] hover:border-[#0a4a35] transition-colors duration-200 space-y-2 pt-5 first:pt-3.5 md:pt-5 pb-5 md:pb-6 border-b border-[#d2e9e2]"
              >
                <div className="flex items-center gap-2.5">
                  <div className="size-8 sm:size-9 lg:size-10 rounded-none bg-[#0a4a35] text-white flex items-center justify-center shrink-0">
                    <feat.icon className="size-4 sm:size-5" />
                  </div>
                  <h3 className="text-sm sm:text-base lg:text-lg font-bold text-[#0f3830]">{feat.title}</h3>
                </div>
                <p className="text-xs sm:text-sm text-gray-600 font-normal leading-relaxed">{feat.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION: HOW IT WORKS ────────────────────────────────────────── */}
      <section id="how-it-works" className="py-16 sm:py-20 px-4 sm:px-8 bg-[#f4faf8] border-b border-[#e2f2ed]">
        <div className="mx-auto max-w-7xl">
          <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-8 md:mb-12">
            <div className="w-fit mx-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-none bg-[#0a4a35] text-white text-xs font-semibold uppercase mb-3">
              <Sparkles className="size-3.5" /> Simple 3-Step Process
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold text-[#0f3830] tracking-tight">
              How Ledgerly works in 3 simple steps
            </h2>
            <p className="mt-2 text-base text-gray-600 font-normal">
              Managing your money doesn't have to be complicated. Start organizing your finances in minutes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {/* Step 1 */}
            <div className="bg-white rounded-none p-6 border-2 border-[#d2e9e2] hover:border-[#0a4a35] transition-colors">
              <div className="size-9 rounded-none bg-[#0a4a35] text-white flex items-center justify-center font-bold text-sm mb-4">
                01
              </div>
              <h3 className="text-base font-bold text-[#0f3830] mb-2">1. Log or Import Transactions</h3>
              <p className="text-sm text-gray-600 leading-relaxed font-normal">
                Quickly log daily spending manually or import your bank statement CSV file with smart deduplication.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-white rounded-none p-6 border-2 border-[#d2e9e2] hover:border-[#0a4a35] transition-colors">
              <div className="size-9 rounded-none bg-[#0a4a35] text-white flex items-center justify-center font-bold text-sm mb-4">
                02
              </div>
              <h3 className="text-base font-bold text-[#0f3830] mb-2">2. Set Category Budget Caps</h3>
              <p className="text-sm text-gray-600 leading-relaxed font-normal">
                Define monthly spending ceilings for groceries, dining, and bills with clear warning indicators before you overspend.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-white rounded-none p-6 border-2 border-[#d2e9e2] hover:border-[#0a4a35] transition-colors">
              <div className="size-9 rounded-none bg-[#0a4a35] text-white flex items-center justify-center font-bold text-sm mb-4">
                03
              </div>
              <h3 className="text-base font-bold text-[#0f3830] mb-2">3. Receive AI Monthly Reviews</h3>
              <p className="text-sm text-gray-600 leading-relaxed font-normal">
                Get a clear, plain-language financial summary generated by Gemini AI with 3 actionable tips for next month.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── ATTRIBUTES TABS SHOWCASE SECTION ──────────────────────────────── */}
      <section className="py-16 sm:py-20 px-4 sm:px-8 bg-white border-b border-[#e2f2ed]">
        <div className="mx-auto max-w-7xl">
          <div className="text-center max-w-3xl mx-auto mb-6 sm:mb-8 md:mb-12">
            <h2 className="text-2xl sm:text-4xl font-bold text-[#0f3830] tracking-tight">
              Everything you loved about Mint, reimagined for Ledgerly
            </h2>
            <p className="mt-2 text-base text-gray-600 font-normal">
              Explore interactive feature tabs below to inspect live capabilities.
            </p>
          </div>

          {/* ATTRIBUTE TABS BAR */}
          <div className="flex items-center justify-center gap-2 overflow-x-auto pb-4 no-scrollbar">
            <div className="flex items-center gap-1.5 p-1.5 bg-[#f8faf9] border-2 border-[#d2e9e2] rounded-none">
              {ATTRIBUTES_TABS.map((tab) => {
                const isActive = tab.id === activeTabId;
                const IconComponent = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTabId(tab.id)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-none text-xs sm:text-sm font-semibold transition-all duration-200 shrink-0 cursor-pointer ${isActive
                      ? "bg-[#0a4a35] text-white shadow-xs"
                      : "text-gray-600 hover:text-[#0a4a35] hover:bg-white"
                      }`}
                  >
                    <IconComponent className="size-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ACTIVE TAB DISPLAY CARD */}
          <div className="mt-6 bg-[#f8faf9] rounded-none p-6 sm:p-10 border-2 border-[#d2e9e2]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-none bg-[#0a4a35] text-white text-xs font-bold uppercase">
                  <Sparkles className="size-3.5 text-white" />
                  <span>{activeTab.badge}</span>
                </div>

                <h3 className="text-xl sm:text-2xl font-bold text-[#0f3830]">
                  {activeTab.title}
                </h3>

                <p className="text-base text-gray-600 leading-relaxed font-normal">
                  {activeTab.subtitle}
                </p>

                <div className="space-y-2.5 pt-1">
                  {activeTab.highlights.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3 text-sm font-medium text-gray-800">
                      <Check className="size-4.5 text-[#0a4a35] shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="rounded-none p-6 sm:p-8 border-2 border-[#cceee5] bg-white space-y-4">
                  <div className="bg-[#f8faf9] rounded-none p-5 border border-gray-200 space-y-4">
                    <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                      <div className="flex items-center gap-2">
                        <div className="size-9 rounded-none bg-[#0a4a35] text-white flex items-center justify-center font-bold">
                          <activeTab.icon className="size-5" />
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-gray-500 uppercase">{activeTab.statLabel}</div>
                          <div className="text-xl font-bold text-[#0a4a35]">{activeTab.statValue}</div>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-white bg-[#0a4a35] px-2.5 py-1 rounded-none">
                        {activeTab.statChange}
                      </span>
                    </div>
                    <div className="w-full h-3 bg-gray-200 rounded-none overflow-hidden">
                      <div className="h-full bg-[#0a4a35] w-[85%] rounded-none" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION: PRICING ──────────────────────────────────────────────── */}
      <section id="pricing" className="py-16 sm:py-20 px-4 sm:px-8 bg-[#f4faf8] border-b border-[#e2f2ed]">
        <div className="mx-auto max-w-7xl text-center">
          <div className="w-fit mx-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-none bg-[#0a4a35] text-white text-xs font-semibold uppercase mb-4">
            <Wallet className="size-3.5" /> Pricing
          </div>
          <h2 className="text-2xl sm:text-4xl font-bold text-[#0f3830] tracking-tight">
            Fair & transparent plans
          </h2>
          <p className="mt-3 text-base text-gray-600 font-normal max-w-xl mx-auto">
            Start tracking for free today. Upgrade anytime as your financial goals grow.
          </p>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto text-left">
            {/* Free Plan */}
            <div className="bg-white p-7 rounded-none border-2 border-[#d2e9e2] space-y-6 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-[#0a4a35] uppercase tracking-wider">Free Forever</span>
                <div className="text-3xl font-bold text-[#0f3830] mt-2">$0</div>
                <p className="text-xs text-gray-500 font-normal mt-1">Unlimited tracking, 100% free</p>
                <ul className="mt-6 space-y-3 text-sm font-medium text-gray-700">
                  <li className="flex items-center gap-2"><Check className="size-4 text-[#0a4a35]" /> Unlimited transactions</li>
                  <li className="flex items-center gap-2"><Check className="size-4 text-[#0a4a35]" /> 6 Category budget caps</li>
                  <li className="flex items-center gap-2"><Check className="size-4 text-[#0a4a35]" /> Bank CSV file import</li>
                  <li className="flex items-center gap-2"><Check className="size-4 text-[#0a4a35]" /> 6-Month cash flow charts</li>
                </ul>
              </div>
              <Link to="/auth" className="w-full py-3 rounded-none bg-[#0a4a35] hover:bg-[#073828] text-white text-center font-semibold text-sm block">
                Get Started Free
              </Link>
            </div>

            {/* Pro Plan */}
            <div className="bg-white p-7 rounded-none border-2 border-[#0a4a35] space-y-6 flex flex-col justify-between relative">
              <div className="absolute -top-3 right-6 bg-[#0a4a35] text-white text-[10px] font-bold uppercase px-3 py-1 rounded-none">
                Most Popular
              </div>
              <div>
                <span className="text-xs font-bold text-[#0a4a35] uppercase tracking-wider">Pro Edition</span>
                <div className="text-3xl font-bold text-[#0a4a35] mt-2">$4.99 <span className="text-xs text-gray-500 font-normal">/ mo</span></div>
                <p className="text-xs text-gray-500 font-normal mt-1">Everything in Free + AI Review</p>
                <ul className="mt-6 space-y-3 text-sm font-medium text-gray-800">
                  <li className="flex items-center gap-2"><Check className="size-4 text-[#0a4a35]" /> Everything in Free</li>
                  <li className="flex items-center gap-2"><Check className="size-4 text-[#0a4a35]" /> Gemini 3.6 AI Monthly Reviews</li>
                  <li className="flex items-center gap-2"><Check className="size-4 text-[#0a4a35]" /> Unlimited category budgets</li>
                  <li className="flex items-center gap-2"><Check className="size-4 text-[#0a4a35]" /> Automated bill scheduling</li>
                </ul>
              </div>
              <Link to="/auth" className="w-full py-3 rounded-none bg-[#0a4a35] hover:bg-[#073828] text-white text-center font-semibold text-sm block">
                Start 14-Day Free Trial
              </Link>
            </div>

            {/* Team Plan */}
            <div className="bg-white p-7 rounded-none border-2 border-[#d2e9e2] space-y-6 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Family / Team</span>
                <div className="text-3xl font-bold text-[#0f3830] mt-2">$9.99 <span className="text-xs text-gray-500 font-normal">/ mo</span></div>
                <p className="text-xs text-gray-500 font-normal mt-1">Shared budgets for households</p>
                <ul className="mt-6 space-y-3 text-sm font-medium text-gray-700">
                  <li className="flex items-center gap-2"><Check className="size-4 text-[#0a4a35]" /> Everything in Pro</li>
                  <li className="flex items-center gap-2"><Check className="size-4 text-[#0a4a35]" /> Up to 5 family seats</li>
                  <li className="flex items-center gap-2"><Check className="size-4 text-[#0a4a35]" /> Shared household ledgers</li>
                </ul>
              </div>
              <Button disabled variant="secondary" className="w-full font-semibold opacity-50 cursor-not-allowed rounded-none">
                Coming Soon
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION: ABOUT ────────────────────────────────────────────────── */}
      <section id="about" className="py-16 sm:py-20 px-4 sm:px-8 bg-white border-b border-[#e2f2ed]">
        <div className="mx-auto max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="w-fit inline-flex items-center gap-1.5 px-3 py-1 rounded-none bg-[#0a4a35] text-white text-xs font-semibold uppercase">
              <Users className="size-3.5" /> About Ledgerly
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold text-[#0f3830] tracking-tight leading-tight">
              Built for people who want to understand money, not fight it.
            </h2>
            <p className="text-gray-600 leading-relaxed font-normal">
              Ledgerly started as a side project by a small team of engineers tired of spreadsheet
              juggling and opaque banking apps. We believed personal finance should give you a
              clear, honest picture — not anxiety.
            </p>
            <div className="flex gap-4 pt-2">
              <a
                href="https://github.com/RasikaPrabath/fullcycle-engineer"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-none border border-[#d2e9e2] bg-[#f8faf9] text-xs font-semibold text-gray-700 hover:text-[#0a4a35] transition-colors"
              >
                <Github className="size-4" /> View on GitHub
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-none border border-[#d2e9e2] bg-[#f8faf9] text-xs font-semibold text-gray-700 hover:text-[#0a4a35] transition-colors"
              >
                <Twitter className="size-4" /> Follow updates
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { value: "100%", label: "Open source" },
              { value: "6", label: "Core features" },
              { value: "0", label: "Ads or tracking" },
              { value: "MIT", label: "Licensed freely" },
            ].map((s) => (
              <div key={s.label} className="bg-[#f8faf9] rounded-none border-2 border-[#d2e9e2] p-6 text-center">
                <span className="text-3xl font-bold text-[#0a4a35]">{s.value}</span>
                <span className="block mt-2 text-xs font-semibold uppercase tracking-wider text-gray-500">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION: FAQ ──────────────────────────────────────────────────── */}
      <FaqSection />

      {/* ─── CTA BANNER SECTION ───────────────────────────────────────────── */}
      <section className="py-16 sm:py-20 px-4 sm:px-8 bg-[#0a4a35] text-white text-center relative overflow-hidden">
        <div className="mx-auto max-w-4xl space-y-5 relative z-10">
          <div className="w-fit mx-auto inline-flex items-center gap-2 px-4 py-1 rounded-none border border-white/30 bg-white/10 text-white text-xs font-bold uppercase">
            <Sparkles className="size-3.5 text-emerald-200" />
            <span>FINANCIAL FREEDOM STARTS HERE</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-bold text-white tracking-tight leading-tight">
            Ready to take control?
          </h2>

          <p className="text-emerald-100 text-base sm:text-lg max-w-xl mx-auto leading-relaxed font-normal">
            Join thousands who have already stopped wondering where their money went.
          </p>

          {/* Normal static text (No link / No button / No navigation) */}
          <div className="pt-2">
            <p className="text-base sm:text-lg font-semibold text-emerald-200/90">
              Start tracking for free
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
