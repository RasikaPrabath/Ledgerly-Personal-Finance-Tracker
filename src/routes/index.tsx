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

function FaqSection() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section id="faq" className="py-20 border-t border-[#d2e9e2] relative overflow-hidden bg-[#f4faf8]">
      <div className="max-w-3xl mx-auto px-4">
        <div className="text-center mb-12">
          <div className="w-fit mx-auto inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border border-[#00846B]/30 bg-[#e6f7f2] text-[#00846B] text-xs font-bold tracking-wider uppercase mb-4">
            <ShieldCheck className="size-3.5" /> FAQ
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-[#2D1E54] tracking-tight">
            Questions & answers
          </h2>
          <p className="mt-4 text-gray-600 text-sm sm:text-base max-w-xl mx-auto font-medium">
            Everything you need to know before you start tracking.
          </p>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-[#d2e9e2] overflow-hidden transition-all duration-200 hover:border-[#00846B]"
            >
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left font-bold text-[#0f3830]"
              >
                <span className="text-sm sm:text-base leading-snug">{faq.q}</span>
                <ChevronDown
                  className={`size-5 shrink-0 text-gray-500 transition-transform duration-300 ${open === i ? "rotate-180 text-[#00846B]" : ""}`}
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
    <div className="min-h-screen bg-[#f4faf8] text-[#0f3830] font-sans antialiased overflow-x-hidden">
      <Navbar />

      {/* ─── 100% FULL DISPLAY HERO SECTION WITH HIGH-RESOLUTION BACKGROUND ────────────── */}
      <section className="relative w-full min-h-[700px] sm:min-h-[calc(100vh-64px)] lg:h-[calc(100vh-64px)] lg:min-h-[700px] flex items-center overflow-hidden border-b border-white/80 bg-[#c9e3d8] lg:bg-white">
        {/* Background Image spanning the entire hero section */}
        <div className="absolute inset-0 w-full h-full z-10 overflow-hidden bg-[#c9e3d8] lg:bg-white">
          <img
            src="/images/Gemini_Generated_Image_dcdwidcdwidcdwid.jpg"
            alt="Credit Karma & Mint Reimagined Hero Banner"
            className="w-full h-full object-cover object-[78%_25%] lg:object-right lg:-translate-y-16 lg:scale-105 lg:origin-top transition-transform"
            loading="eager"
            fetchPriority="high"
          />

          {/* Floating badges in top-right space for mobile & desktop */}
          <div className="absolute top-12 right-4 sm:top-14 sm:right-8 lg:top-16 lg:right-12 z-20 hidden sm:flex flex-col items-end gap-2 pointer-events-none">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full bg-white/90 border border-[#00846B]/30 text-[#00846B] text-[11px] sm:text-xs font-black shadow-md backdrop-blur-md">
              <Sparkles className="size-3.5 sm:size-4 text-[#00846B] animate-pulse" />
              <span>AI Spend Advisor</span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-xl bg-[#0f3830]/90 text-emerald-300 text-[10px] sm:text-xs font-bold shadow-xs backdrop-blur-md">
              <ShieldCheck className="size-3 sm:size-3.5 text-emerald-400" />
              <span>Bank-Grade Security</span>
            </div>
          </div>


        </div>

        <div className="mx-auto max-w-7xl px-5 lg:px-8 w-full relative z-20 pt-10 sm:pt-2 pb-10 sm:py-10 md:py-20">
          <div className="max-w-2xl text-left flex flex-col justify-center space-y-4 sm:space-y-6 max-sm:translate-y-6 lg:-mt-12">
            {/* Header Block */}
            <div className="space-y-2 sm:space-y-4 pt-2 sm:pt-0">
              {/* Premium Badge */}
              <div className="w-fit inline-flex items-center gap-1.5 sm:gap-2 px-2.5 py-0.5 sm:px-3.5 sm:py-1 rounded-full border border-[#00846B]/30 bg-white/80 text-[#0f3830] text-[10px] sm:text-xs font-bold tracking-wider uppercase backdrop-blur-xs max-sm:-translate-y-26">
                <span className="size-1.5 sm:size-2 rounded-full bg-[#3b82f6] animate-pulse" />
                <Sparkles className="size-3 sm:size-3.5 text-[#3b82f6]" />
                <span>POWERED BY GEMINI AI</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-2xl sm:text-5xl lg:text-[56px] font-black leading-[1.15] sm:leading-[1.1] tracking-tight text-[#0f3830] max-sm:-translate-y-22">
                Know exactly <span className="text-[#00846B]">where</span><br />
                <span className="text-[#1A56DB] bg-gradient-to-r from-[#1A56DB] to-[#2563EB] bg-clip-text text-transparent">your money went.</span>
              </h1>
            </div>

            {/* Subheadline (Full width layout on mobile) */}
            <p className="text-xs sm:text-base text-[#2e4742] leading-relaxed font-medium sm:font-semibold max-w-full sm:max-w-[380px] max-sm:-translate-y-22">
              Log spending in seconds, keep category budgets honest, let recurring bills post themselves, and finish each month with an AI-written review of your habits.
            </p>

            {/* Metrics Row (Centered on mobile) */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4 pt-16 sm:pt-2 mt-32 sm:mt-0 max-w-[310px] sm:max-w-md mx-auto sm:mx-0">
              {/* Card 1 */}
              <div className="group relative max-sm:bg-gradient-to-br max-sm:from-[#0f3830] max-sm:to-[#06241e] max-sm:border max-sm:border-emerald-500/40 max-sm:shadow-lg sm:bg-[#e6f4ef] sm:border sm:border-[#00846B]/30 sm:shadow-xs max-sm:rounded-full sm:rounded-xl px-3 py-2.5 sm:p-3.5 text-center sm:text-left backdrop-blur-md transition-all duration-200 overflow-hidden">
                <div className="flex items-center justify-center sm:justify-start gap-1.5 text-xs sm:text-lg font-black max-sm:text-emerald-300 sm:text-[#00846B] whitespace-nowrap">
                  <BarChart3 className="size-3.5 sm:size-4.5 max-sm:text-emerald-400 sm:text-[#00846B] shrink-0" />
                  <span>6 months</span>
                </div>
                <div className="text-[8px] sm:text-[10px] font-extrabold max-sm:text-emerald-200/90 sm:text-[#0f3830] tracking-wider uppercase mt-0.5 whitespace-nowrap">TREND HISTORY</div>
              </div>

              {/* Card 2 */}
              <div className="group relative max-sm:bg-gradient-to-br max-sm:from-[#1e3a8a] max-sm:to-[#0f172a] max-sm:border max-sm:border-blue-400/40 max-sm:shadow-lg sm:bg-[#e6f4ef] sm:border sm:border-[#00846B]/30 sm:shadow-xs max-sm:rounded-full sm:rounded-xl px-3 py-2.5 sm:p-3.5 text-center sm:text-left backdrop-blur-md transition-all duration-200 overflow-hidden">
                <div className="flex items-center justify-center sm:justify-start gap-1.5 text-xs sm:text-lg font-black max-sm:text-blue-300 sm:text-[#00846B] whitespace-nowrap">
                  <Sparkles className="size-3.5 sm:size-4.5 max-sm:text-amber-300 sm:text-[#3b82f6] animate-pulse shrink-0" />
                  <span>1 click</span>
                </div>
                <div className="text-[8px] sm:text-[10px] font-extrabold max-sm:text-blue-200/90 sm:text-[#0f3830] tracking-wider uppercase mt-0.5 whitespace-nowrap">AI REVIEWS</div>
              </div>

              {/* Card 3 */}
              <div className="group relative max-sm:bg-gradient-to-br max-sm:from-[#4c1d95] max-sm:to-[#1e1b4b] max-sm:border max-sm:border-purple-400/40 max-sm:shadow-lg sm:bg-[#e6f4ef] sm:border sm:border-[#00846B]/30 sm:shadow-xs max-sm:rounded-full sm:rounded-xl px-3 py-2.5 sm:p-3.5 text-center sm:text-left backdrop-blur-md transition-all duration-200 overflow-hidden">
                <div className="flex items-center justify-center sm:justify-start gap-1.5 text-xs sm:text-lg font-black max-sm:text-purple-300 sm:text-[#00846B] whitespace-nowrap">
                  <FileSpreadsheet className="size-3.5 sm:size-4.5 max-sm:text-purple-300 sm:text-[#00846B] shrink-0" />
                  <span>0 dupes</span>
                </div>
                <div className="text-[8px] sm:text-[10px] font-extrabold max-sm:text-purple-200/90 sm:text-[#0f3830] tracking-wider uppercase mt-0.5 whitespace-nowrap">CSV IMPORTS</div>
              </div>
            </div>

            {/* Action Buttons (ONLY buttons centered on mobile) */}
            <div className="flex flex-wrap justify-center sm:justify-start gap-4 sm:gap-5 pt-3 mt-3 sm:mt-0 w-full sm:w-auto">
              {user ? (
                <Link
                  to="/dashboard"
                  className="inline-flex items-center justify-center px-6 py-3.5 sm:px-8 sm:py-4 max-sm:bg-[#d2efe4] max-sm:hover:bg-[#c2e9dc] max-sm:text-[#05382c] max-sm:border-2 max-sm:border-[#00846B]/40 max-sm:rounded-full sm:bg-[#00846B] sm:hover:bg-[#00705a] sm:text-white sm:rounded-xl font-extrabold text-xs sm:text-base transition-all duration-300 shadow-lg shadow-[#00846B]/30 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                >
                  Go to dashboard <ArrowRight className="ml-1.5 sm:ml-2 size-4 sm:size-5" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/auth"
                    className="inline-flex items-center justify-center px-6 py-3.5 sm:px-8 sm:py-4 max-sm:bg-[#d2efe4] max-sm:hover:bg-[#c2e9dc] max-sm:text-[#05382c] max-sm:border-2 max-sm:border-[#00846B]/40 max-sm:rounded-full sm:bg-[#00846B] sm:hover:bg-[#00705a] sm:text-white sm:rounded-xl font-extrabold text-xs sm:text-base transition-all duration-300 shadow-lg shadow-[#00846B]/30 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                  >
                    Start tracking free <ArrowRight className="ml-1.5 sm:ml-2 size-4 sm:size-5" />
                  </Link>
                  <Link
                    to="/auth"
                    className="inline-flex items-center justify-center px-6 py-3.5 sm:px-8 sm:py-4 max-sm:bg-[#dbeafe] max-sm:hover:bg-[#bfdbfe] max-sm:text-[#1e3a8a] max-sm:border-2 max-sm:border-[#1A56DB]/40 max-sm:rounded-full sm:bg-[#e6f4ef] sm:hover:bg-[#d8efe5] sm:text-[#0f3830] sm:border sm:border-[#00846B]/30 sm:rounded-xl font-extrabold text-xs sm:text-base transition-all duration-300 shadow-xs hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                  >
                    I have an account
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION: FEATURES ─────────────────────────────────────────────── */}
      <section id="features" className="py-20 px-4 sm:px-8 bg-white border-b border-[#e2f2ed]">
        <div className="mx-auto max-w-7xl">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="w-fit mx-auto inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border border-[#00846B]/30 bg-[#e6f7f2] text-[#00846B] text-xs font-bold tracking-wider uppercase mb-4">
              <Zap className="size-3.5" /> Features
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#2D1E54] tracking-tight">
              Everything you need for total money clarity
            </h2>
            <p className="mt-4 text-base sm:text-lg text-gray-600 font-medium">
              Simple, powerful tools built for people who want to understand their financial habits.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {FEATURES.map((feat, idx) => (
              <div
                key={idx}
                className="bg-[#f8faf9] rounded-2xl p-6 border border-[#d2e9e2] hover:border-[#00846B] transition-all duration-300 hover:shadow-lg space-y-4 group"
              >
                <div className="size-12 rounded-xl bg-[#e6f7f2] text-[#00846B] flex items-center justify-center group-hover:bg-[#00846B] group-hover:text-white transition-colors duration-300">
                  <feat.icon className="size-6" />
                </div>
                <h3 className="text-xl font-bold text-[#0f3830]">{feat.title}</h3>
                <p className="text-sm text-gray-600 font-normal leading-relaxed">{feat.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── ATTRIBUTES TABS SHOWCASE SECTION ──────────────────────────────── */}
      <section className="py-16 sm:py-24 px-4 sm:px-8 bg-[#f4faf8] border-b border-[#e2f2ed]">
        <div className="mx-auto max-w-7xl">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-3xl sm:text-4xl font-black text-[#0f3830] tracking-tight">
              Everything you loved about Mint, reimagined for Ledgerly
            </h2>
            <p className="mt-3 text-base text-gray-600 font-medium">
              Explore interactive feature tabs below to inspect live capabilities.
            </p>
          </div>

          {/* ATTRIBUTE TABS BAR */}
          <div className="flex items-center justify-center gap-2 overflow-x-auto pb-4 no-scrollbar">
            <div className="flex items-center gap-1.5 p-1.5 bg-white border border-[#d2e9e2] rounded-2xl shadow-xs">
              {ATTRIBUTES_TABS.map((tab) => {
                const isActive = tab.id === activeTabId;
                const IconComponent = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTabId(tab.id)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 shrink-0 cursor-pointer ${isActive
                      ? "bg-[#00846B] text-white shadow-md scale-[1.02]"
                      : "text-gray-600 hover:text-[#005944] hover:bg-[#e6f7f2]"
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
          <div className="mt-6 bg-white rounded-3xl p-6 sm:p-10 border border-[#d2e9e2] shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e6f7f2] border border-[#b2e5d8] text-[#00846B] text-xs font-extrabold uppercase tracking-wider">
                  <Sparkles className="size-3.5 text-[#00D09C]" />
                  <span>{activeTab.badge}</span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0f3830]">
                  {activeTab.title}
                </h3>

                <p className="text-base text-gray-600 leading-relaxed font-normal">
                  {activeTab.subtitle}
                </p>

                <div className="space-y-3 pt-2">
                  {activeTab.highlights.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3 text-sm font-semibold text-gray-800">
                      <Check className="size-5 text-[#00846B] shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="rounded-2xl p-6 sm:p-8 border border-[#cceee5] bg-[#f0faf7] shadow-md space-y-4">
                  <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm space-y-4">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                      <div className="flex items-center gap-2">
                        <div className="size-9 rounded-lg bg-[#00846B] text-white flex items-center justify-center font-bold">
                          <activeTab.icon className="size-5" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-gray-500 uppercase">{activeTab.statLabel}</div>
                          <div className="text-xl font-extrabold text-[#005944]">{activeTab.statValue}</div>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
                        {activeTab.statChange}
                      </span>
                    </div>
                    <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-[#00846B] w-[85%] rounded-full" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION: PRICING ──────────────────────────────────────────────── */}
      <section id="pricing" className="py-20 px-4 sm:px-8 bg-white border-b border-[#e2f2ed]">
        <div className="mx-auto max-w-7xl text-center">
          <div className="w-fit mx-auto inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border border-[#00846B]/30 bg-[#e6f7f2] text-[#00846B] text-xs font-bold tracking-wider uppercase mb-4">
            <Wallet className="size-3.5" /> Pricing
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#2D1E54] tracking-tight">
            Fair & transparent plans
          </h2>
          <p className="mt-4 text-base sm:text-lg text-gray-600 font-medium max-w-xl mx-auto">
            Start tracking for free today. Upgrade anytime as your financial goals grow.
          </p>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto text-left">
            {/* Free Plan */}
            <div className="bg-[#f8faf9] p-8 rounded-2xl border border-[#d2e9e2] space-y-6 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-[#00846B] uppercase tracking-wider">Free Forever</span>
                <div className="text-3xl font-black text-[#0f3830] mt-2">$0</div>
                <p className="text-xs text-gray-500 font-medium mt-1">Unlimited tracking, 100% free</p>
                <ul className="mt-6 space-y-3 text-sm font-semibold text-gray-700">
                  <li className="flex items-center gap-2"><Check className="size-4 text-[#00846B]" /> Unlimited transactions</li>
                  <li className="flex items-center gap-2"><Check className="size-4 text-[#00846B]" /> 6 Category budget caps</li>
                  <li className="flex items-center gap-2"><Check className="size-4 text-[#00846B]" /> Bank CSV file import</li>
                  <li className="flex items-center gap-2"><Check className="size-4 text-[#00846B]" /> 6-Month cash flow charts</li>
                </ul>
              </div>
              <Link to="/auth" className="w-full py-3 rounded-xl bg-[#00846B] text-white text-center font-bold text-sm block">
                Get Started Free
              </Link>
            </div>

            {/* Pro Plan */}
            <div className="bg-[#f0faf7] p-8 rounded-2xl border-2 border-[#00846B] space-y-6 flex flex-col justify-between relative shadow-md">
              <div className="absolute -top-3 right-6 bg-[#00846B] text-white text-[10px] font-black uppercase px-3 py-1 rounded-full">
                Most Popular
              </div>
              <div>
                <span className="text-xs font-bold text-[#00846B] uppercase tracking-wider">Pro Edition</span>
                <div className="text-3xl font-black text-[#005944] mt-2">$4.99 <span className="text-xs text-gray-500 font-normal">/ mo</span></div>
                <p className="text-xs text-gray-500 font-medium mt-1">Everything in Free + AI Review</p>
                <ul className="mt-6 space-y-3 text-sm font-semibold text-gray-800">
                  <li className="flex items-center gap-2"><Check className="size-4 text-[#00846B]" /> Everything in Free</li>
                  <li className="flex items-center gap-2"><Check className="size-4 text-[#00846B]" /> Gemini 3.6 AI Monthly Reviews</li>
                  <li className="flex items-center gap-2"><Check className="size-4 text-[#00846B]" /> Unlimited category budgets</li>
                  <li className="flex items-center gap-2"><Check className="size-4 text-[#00846B]" /> Automated bill scheduling</li>
                </ul>
              </div>
              <Link to="/auth" className="w-full py-3 rounded-xl bg-[#00846B] hover:bg-[#00705a] text-white text-center font-bold text-sm block shadow-sm">
                Start 14-Day Free Trial
              </Link>
            </div>

            {/* Team Plan */}
            <div className="bg-[#f8faf9] p-8 rounded-2xl border border-[#d2e9e2] space-y-6 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Family / Team</span>
                <div className="text-3xl font-black text-[#0f3830] mt-2">$9.99 <span className="text-xs text-gray-500 font-normal">/ mo</span></div>
                <p className="text-xs text-gray-500 font-medium mt-1">Shared budgets for households</p>
                <ul className="mt-6 space-y-3 text-sm font-semibold text-gray-700">
                  <li className="flex items-center gap-2"><Check className="size-4 text-[#00846B]" /> Everything in Pro</li>
                  <li className="flex items-center gap-2"><Check className="size-4 text-[#00846B]" /> Up to 5 family seats</li>
                  <li className="flex items-center gap-2"><Check className="size-4 text-[#00846B]" /> Shared household ledgers</li>
                </ul>
              </div>
              <Button disabled variant="secondary" className="w-full font-bold opacity-50 cursor-not-allowed">
                Coming Soon
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION: ABOUT ────────────────────────────────────────────────── */}
      <section id="about" className="py-20 px-4 sm:px-8 bg-[#f4faf8] border-b border-[#e2f2ed]">
        <div className="mx-auto max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="w-fit inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border border-[#00846B]/30 bg-[#e6f7f2] text-[#00846B] text-xs font-bold tracking-wider uppercase">
              <Users className="size-3.5" /> About Ledgerly
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-[#2D1E54] tracking-tight leading-tight">
              Built for people who want to understand money, not fight it.
            </h2>
            <p className="text-gray-600 leading-relaxed font-medium">
              Ledgerly started as a side project by a small team of engineers tired of spreadsheet
              juggling and opaque banking apps. We believed personal finance should give you a
              clear, honest picture — not anxiety.
            </p>
            <div className="flex gap-4 pt-2">
              <a
                href="https://github.com/RasikaPrabath/fullcycle-engineer"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#d2e9e2] bg-white text-xs font-bold text-gray-700 hover:text-[#00846B] transition-colors"
              >
                <Github className="size-4" /> View on GitHub
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#d2e9e2] bg-white text-xs font-bold text-gray-700 hover:text-[#00846B] transition-colors"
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
              <div key={s.label} className="bg-white rounded-2xl border border-[#d2e9e2] p-6 shadow-xs">
                <span className="text-3xl font-black text-[#00846B]">{s.value}</span>
                <span className="block mt-2 text-xs font-bold uppercase tracking-wider text-gray-500">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION: FAQ ──────────────────────────────────────────────────── */}
      <FaqSection />

      {/* ─── CTA BANNER SECTION ───────────────────────────────────────────── */}
      <section className="py-20 px-4 sm:px-8 bg-gradient-to-br from-[#0f3830] via-[#006853] to-[#00846B] text-white text-center relative overflow-hidden border-t border-[#0f3830]">
        {/* Ambient Glowing Blobs */}
        <div className="absolute -top-24 -left-24 size-72 bg-[#00D09C]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 size-72 bg-[#3b82f6]/20 rounded-full blur-3xl pointer-events-none" />

        <div className="mx-auto max-w-4xl space-y-6 relative z-10">
          <div className="w-fit mx-auto inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/20 bg-white/10 text-white text-xs font-black uppercase tracking-wider backdrop-blur-md">
            <Sparkles className="size-4 text-[#00D09C] animate-pulse" />
            <span>FINANCIAL FREEDOM STARTS HERE</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight drop-shadow-sm">
            Ready to take control?
          </h2>

          <p className="text-emerald-100 text-sm sm:text-lg max-w-xl mx-auto leading-relaxed font-medium">
            Join thousands who have already stopped wondering where their money went.
          </p>

          <div className="pt-2">
            <Link
              to="/auth"
              className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl bg-white hover:bg-emerald-50 text-[#006853] font-black text-base sm:text-lg shadow-2xl transition-all duration-300 hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
            >
              <span>Start tracking for free</span>
              <ArrowRight className="size-5 text-[#006853]" />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
