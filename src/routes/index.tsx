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
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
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
    <section
      id="faq"
      className="py-16 sm:py-20 border-t border-[#d2e9e2] relative overflow-hidden bg-[#f4faf8]"
    >
      <div className="max-w-3xl mx-auto px-4">
        <div className="text-center mb-12">
          <div className="w-fit mx-auto inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#0a4a35] to-[#0d5c42] text-white text-xs font-bold uppercase tracking-wider shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_4px_12px_rgba(10,74,53,0.2)] mb-4">
            <ShieldCheck className="size-3.5" /> FAQ
          </div>
          <h2 className="text-2xl sm:text-4xl font-bold text-[#0f3830] tracking-tight">
            Questions & answers
          </h2>
          <p className="mt-3 text-gray-600 text-sm sm:text-base max-w-xl mx-auto font-medium">
            Everything you need to know before you start tracking.
          </p>
        </div>

        <div className="space-y-4">
          {FAQS.map((faq, i) => (
            <div
              key={i}
              className="bg-white/80 backdrop-blur-md rounded-2xl border border-[#d2e9e2] shadow-[inset_0_1px_2px_rgba(255,255,255,0.9),0_8px_25px_-5px_rgba(10,74,53,0.06)] overflow-hidden transition-all duration-300 hover:border-[#0a4a35]/40 hover:shadow-[inset_0_1px_2px_rgba(255,255,255,1),0_16px_36px_-8px_rgba(10,74,53,0.12)]"
            >
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left font-bold text-[#0f3830]"
              >
                <span className="text-sm sm:text-base leading-snug">{faq.q}</span>
                <ChevronDown
                  className={`size-5 shrink-0 text-gray-500 transition-transform duration-300 ${open === i ? "rotate-180 text-[#0a4a35]" : ""}`}
                />
              </button>
              {open === i && (
                <div className="px-6 pb-5 text-sm text-gray-600 font-medium leading-relaxed border-t border-gray-100/80 pt-3">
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

      {/* ─── HERO SECTION WITH FRESH WETLOOK ────────────────────────────── */}
      <section className="relative w-full min-h-0 py-3 sm:py-8 lg:py-0 sm:min-h-[calc(100vh-64px)] lg:h-[calc(100vh-64px)] lg:min-h-[700px] flex items-stretch pt-2 sm:pt-6 lg:pt-8 overflow-hidden border-b border-gray-100/80 bg-white">
        {/* Background Image spanning the entire hero section */}
        <div className="absolute inset-0 w-full h-full z-10 overflow-hidden bg-white flex items-start justify-center lg:block">
          {/* Mobile View Image */}
          <img
            src="/images/Gemini_Generated_Image_dcdwidcdwidcdwid.png"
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

        <div className="mx-auto max-w-7xl px-5 lg:px-8 w-full relative z-20 h-full flex flex-col justify-between pt-0 pb-2 sm:pb-6 lg:pb-8">
          <div className="max-w-2xl lg:max-w-3xl text-left flex flex-col justify-between lg:justify-start space-y-4 sm:space-y-6 lg:space-y-8 h-full">
            {/* Top Text Block - Anchored cleanly at top of hero section */}
            <div className="space-y-2 sm:space-y-3 lg:space-y-4 pt-1 sm:pt-2">
              {/* Fresh Wetlook Gemini AI Label */}
              <div className="w-fit inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/80 backdrop-blur-md border border-[#0a4a35]/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_4px_12px_rgba(10,74,53,0.06)] text-xs lg:text-sm font-black uppercase tracking-wider text-[#0a4a35]">
                <GeminiLogo className="size-5 lg:size-6 shrink-0" color="#0a4a35" />
                <span className="font-extrabold text-[#0a4a35]">POWERED BY</span>
                <span className="text-[#0a4a35] font-black text-sm lg:text-lg tracking-widest">
                  GEMINI
                </span>
                <span className="text-[#0a4a35] font-black text-xs lg:text-sm">AI</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-3xl sm:text-5xl lg:text-[54px] xl:text-[60px] font-extrabold leading-[1.15] lg:leading-[1.12] tracking-tight text-[#0f3830] max-w-[210px] sm:max-w-none">
                Know exactly <span className="text-[#0a4a35]">where</span>
                <br />
                <span className="text-[#0a4a35]">your money went.</span>
              </h1>

              {/* Subheadline */}
              <p className="text-xs sm:text-sm lg:text-base text-gray-800 leading-relaxed font-medium max-w-full sm:max-w-[290px] lg:max-w-[340px]">
                Log spending in seconds, keep category budgets honest, let recurring bills post
                themselves, and finish each month with an AI-written review of your habits.
              </p>
            </div>

            {/* Bottom Controls & Action Buttons Block */}
            <div className="space-y-3 sm:space-y-4 pt-2 sm:pt-4 lg:pt-0 mt-1 sm:mt-2 lg:mt-3">
              {/* Metrics Row - Wetlook Translucent Glass Pills */}
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3 w-fit py-1">
                <div className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-2 rounded-2xl bg-white/85 backdrop-blur-md border border-[#0a4a35]/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),0_8px_20px_-4px_rgba(10,74,53,0.08)] hover:border-[#0a4a35]/50 hover:shadow-[inset_0_1px_1px_rgba(255,255,255,1),0_12px_28px_-4px_rgba(10,74,53,0.15)] transition-all">
                  <BarChart3 className="size-3.5 sm:size-4 shrink-0 text-[#0a4a35]" />
                  <span className="text-xs sm:text-sm font-bold text-[#0f3830] whitespace-nowrap">
                    6 months
                  </span>
                  <span className="text-[9px] sm:text-[10px] font-bold text-[#0a4a35] uppercase tracking-wider whitespace-nowrap">
                    TREND HISTORY
                  </span>
                </div>

                <div className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-2 rounded-2xl bg-white/85 backdrop-blur-md border border-[#0a4a35]/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),0_8px_20px_-4px_rgba(10,74,53,0.08)] hover:border-[#0a4a35]/50 hover:shadow-[inset_0_1px_1px_rgba(255,255,255,1),0_12px_28px_-4px_rgba(10,74,53,0.15)] transition-all">
                  <Sparkles className="size-3.5 sm:size-4 shrink-0 text-[#0a4a35]" />
                  <span className="text-xs sm:text-sm font-bold text-[#0f3830] whitespace-nowrap">
                    1 click
                  </span>
                  <span className="text-[9px] sm:text-[10px] font-bold text-[#0a4a35] uppercase tracking-wider whitespace-nowrap">
                    AI REVIEWS
                  </span>
                </div>

                <div className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-2 rounded-2xl bg-white/85 backdrop-blur-md border border-[#0a4a35]/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),0_8px_20px_-4px_rgba(10,74,53,0.08)] hover:border-[#0a4a35]/50 hover:shadow-[inset_0_1px_1px_rgba(255,255,255,1),0_12px_28px_-4px_rgba(10,74,53,0.15)] transition-all">
                  <FileSpreadsheet className="size-3.5 sm:size-4 shrink-0 text-[#0a4a35]" />
                  <span className="text-xs sm:text-sm font-bold text-[#0f3830] whitespace-nowrap">
                    0 dupes
                  </span>
                  <span className="text-[9px] sm:text-[10px] font-bold text-[#0a4a35] uppercase tracking-wider whitespace-nowrap">
                    CSV IMPORTS
                  </span>
                </div>

                <div className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-2 rounded-2xl bg-white/85 backdrop-blur-md border border-[#0a4a35]/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),0_8px_20px_-4px_rgba(10,74,53,0.08)] hover:border-[#0a4a35]/50 hover:shadow-[inset_0_1px_1px_rgba(255,255,255,1),0_12px_28px_-4px_rgba(10,74,53,0.15)] transition-all">
                  <ShieldCheck className="size-3.5 sm:size-4 shrink-0 text-[#0a4a35]" />
                  <span className="text-xs sm:text-sm font-bold text-[#0f3830] whitespace-nowrap">
                    100% private
                  </span>
                  <span className="text-[9px] sm:text-[10px] font-bold text-[#0a4a35] uppercase tracking-wider whitespace-nowrap">
                    RLS SECURE
                  </span>
                </div>
              </div>

              {/* Action Buttons - Wetlook Sheen Styling */}
              <div className="flex flex-row flex-wrap sm:flex-nowrap items-center justify-start gap-3 sm:gap-4 pt-2 sm:pt-3 lg:pt-2 w-full max-w-full sm:max-w-md">
                {user ? (
                  <>
                    <Link
                      to="/dashboard"
                      className="flex-1 sm:flex-none inline-flex items-center justify-center px-5 py-3 sm:px-7 sm:py-3.5 lg:px-8 lg:py-4 bg-gradient-to-br from-[#0a4a35] via-[#0d5c42] to-[#073828] text-white rounded-2xl font-bold text-xs sm:text-base lg:text-lg border border-white/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_10px_25px_-5px_rgba(10,74,53,0.35)] hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_16px_35px_-5px_rgba(10,74,53,0.45)] hover:-translate-y-0.5 transition-all cursor-pointer whitespace-nowrap"
                    >
                      Go to dashboard <ArrowRight className="ml-2 size-4 lg:size-5" />
                    </Link>
                    <a
                      href="#features"
                      className="flex-1 sm:flex-none inline-flex items-center justify-center px-4 py-3 sm:px-6 sm:py-3.5 bg-white/80 backdrop-blur-md text-[#0f3830] border border-[#0a4a35]/25 rounded-2xl font-bold text-xs sm:text-base shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),0_6px_20px_rgba(10,74,53,0.06)] hover:bg-[#f0faf7] hover:border-[#0a4a35]/50 hover:-translate-y-0.5 transition-all cursor-pointer whitespace-nowrap text-center"
                    >
                      Explore features
                    </a>
                  </>
                ) : (
                  <>
                    <Link
                      to="/auth"
                      className="flex-1 inline-flex items-center justify-center px-3.5 py-3 sm:px-6 sm:py-3.5 lg:px-7 lg:py-4 bg-gradient-to-br from-[#0a4a35] via-[#0d5c42] to-[#073828] text-white rounded-2xl font-bold text-xs sm:text-base lg:text-lg border border-white/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_10px_25px_-5px_rgba(10,74,53,0.35)] hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_16px_35px_-5px_rgba(10,74,53,0.45)] hover:-translate-y-0.5 transition-all cursor-pointer whitespace-nowrap text-center"
                    >
                      Start tracking free{" "}
                      <ArrowRight className="ml-1.5 size-3.5 sm:size-4 lg:size-5" />
                    </Link>
                    <Link
                      to="/auth"
                      className="flex-1 inline-flex items-center justify-center px-3.5 py-3 sm:px-6 sm:py-3.5 lg:px-7 lg:py-4 bg-white/80 backdrop-blur-md text-[#0f3830] border border-[#0a4a35]/25 rounded-2xl font-bold text-xs sm:text-base lg:text-lg shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),0_6px_20px_rgba(10,74,53,0.06)] hover:bg-[#f0faf7] hover:border-[#0a4a35]/50 hover:-translate-y-0.5 transition-all cursor-pointer whitespace-nowrap text-center"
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
      <section
        id="features"
        className="pt-5 pb-10 sm:py-16 lg:py-20 px-4 sm:px-8 bg-white border-b border-[#e2f2ed]"
      >
        <div className="mx-auto max-w-7xl">
          <div className="text-center max-w-3xl mx-auto mb-6 sm:mb-10 md:mb-14">
            <div className="w-fit mx-auto inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#0a4a35] to-[#0d5c42] text-white text-xs font-bold uppercase tracking-wider shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_4px_12px_rgba(10,74,53,0.2)] mb-3 sm:mb-4">
              <Zap className="size-3.5" /> Features
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold text-[#0f3830] tracking-tight">
              Everything you need for total money clarity
            </h2>
            <p className="mt-2 sm:mt-3 text-sm sm:text-base text-gray-600 font-medium">
              Simple, powerful tools built for people who want to understand their financial habits.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {FEATURES.map((feat, idx) => (
              <div
                key={idx}
                className="bg-gradient-to-br from-white/90 to-[#f4faf8]/80 backdrop-blur-md rounded-2xl p-6 border border-[#d2e9e2] shadow-[inset_0_1px_2px_rgba(255,255,255,0.9),0_10px_30px_-5px_rgba(10,74,53,0.06)] hover:shadow-[inset_0_1px_2px_rgba(255,255,255,1),0_20px_40px_-8px_rgba(10,74,53,0.12)] hover:border-[#0a4a35]/30 hover:-translate-y-1 transition-all duration-300 space-y-3"
              >
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-xl bg-gradient-to-br from-[#0a4a35] to-[#073828] text-white flex items-center justify-center shrink-0 border border-white/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_4px_12px_rgba(10,74,53,0.2)]">
                    <feat.icon className="size-5" />
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-[#0f3830]">{feat.title}</h3>
                </div>
                <p className="text-sm text-gray-600 font-medium leading-relaxed">{feat.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION: HOW IT WORKS ────────────────────────────────────────── */}
      <section
        id="how-it-works"
        className="py-16 sm:py-20 px-4 sm:px-8 bg-[#f4faf8] border-b border-[#e2f2ed]"
      >
        <div className="mx-auto max-w-7xl">
          <div className="text-center max-w-2xl mx-auto mb-10 md:mb-12">
            <div className="w-fit mx-auto inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#0a4a35] to-[#0d5c42] text-white text-xs font-bold uppercase tracking-wider shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_4px_12px_rgba(10,74,53,0.2)] mb-3">
              <Sparkles className="size-3.5" /> Simple 3-Step Process
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold text-[#0f3830] tracking-tight">
              How Ledgerly works in 3 simple steps
            </h2>
            <p className="mt-2 text-base text-gray-600 font-medium">
              Managing your money doesn't have to be complicated. Start organizing your finances in
              minutes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 max-w-5xl mx-auto">
            {/* Step 1 */}
            <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-[#d2e9e2] shadow-[inset_0_1px_2px_rgba(255,255,255,0.9),0_10px_30px_-5px_rgba(10,74,53,0.06)] hover:shadow-[inset_0_1px_2px_rgba(255,255,255,1),0_20px_40px_-8px_rgba(10,74,53,0.12)] hover:border-[#0a4a35]/30 hover:-translate-y-1 transition-all duration-300 space-y-3">
              <div className="size-10 rounded-xl bg-gradient-to-br from-[#0a4a35] to-[#073828] text-white flex items-center justify-center font-extrabold text-sm border border-white/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_4px_12px_rgba(10,74,53,0.2)]">
                01
              </div>
              <h3 className="text-lg font-bold text-[#0f3830]">1. Log or Import</h3>
              <p className="text-sm text-gray-600 leading-relaxed font-medium">
                Quickly log daily spending manually or import your bank statement CSV file with
                smart deduplication.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-[#d2e9e2] shadow-[inset_0_1px_2px_rgba(255,255,255,0.9),0_10px_30px_-5px_rgba(10,74,53,0.06)] hover:shadow-[inset_0_1px_2px_rgba(255,255,255,1),0_20px_40px_-8px_rgba(10,74,53,0.12)] hover:border-[#0a4a35]/30 hover:-translate-y-1 transition-all duration-300 space-y-3">
              <div className="size-10 rounded-xl bg-gradient-to-br from-[#0a4a35] to-[#073828] text-white flex items-center justify-center font-extrabold text-sm border border-white/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_4px_12px_rgba(10,74,53,0.2)]">
                02
              </div>
              <h3 className="text-lg font-bold text-[#0f3830]">2. Set Budget Caps</h3>
              <p className="text-sm text-gray-600 leading-relaxed font-medium">
                Define monthly spending ceilings for groceries, dining, and bills with clear warning
                indicators before you overspend.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-[#d2e9e2] shadow-[inset_0_1px_2px_rgba(255,255,255,0.9),0_10px_30px_-5px_rgba(10,74,53,0.06)] hover:shadow-[inset_0_1px_2px_rgba(255,255,255,1),0_20px_40px_-8px_rgba(10,74,53,0.12)] hover:border-[#0a4a35]/30 hover:-translate-y-1 transition-all duration-300 space-y-3">
              <div className="size-10 rounded-xl bg-gradient-to-br from-[#0a4a35] to-[#073828] text-white flex items-center justify-center font-extrabold text-sm border border-white/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_4px_12px_rgba(10,74,53,0.2)]">
                03
              </div>
              <h3 className="text-lg font-bold text-[#0f3830]">3. AI Monthly Reviews</h3>
              <p className="text-sm text-gray-600 leading-relaxed font-medium">
                Get a clear, plain-language financial summary generated by Gemini AI with 3
                actionable tips for next month.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── ATTRIBUTES TABS SHOWCASE SECTION ──────────────────────────────── */}
      <section className="py-16 sm:py-20 px-4 sm:px-8 bg-white border-b border-[#e2f2ed]">
        <div className="mx-auto max-w-7xl">
          <div className="text-center max-w-3xl mx-auto mb-8 md:mb-12">
            <h2 className="text-2xl sm:text-4xl font-bold text-[#0f3830] tracking-tight">
              Everything you loved about Mint, reimagined for Ledgerly
            </h2>
            <p className="mt-2 text-base text-gray-600 font-medium">
              Explore interactive feature tabs below to inspect live capabilities.
            </p>
          </div>

          {/* ATTRIBUTE TABS BAR */}
          <div className="flex items-center justify-center gap-2 overflow-x-auto pb-4 no-scrollbar">
            <div className="flex items-center gap-2 p-2 bg-white/80 backdrop-blur-md border border-[#d2e9e2] rounded-2xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_6px_20px_rgba(10,74,53,0.05)]">
              {ATTRIBUTES_TABS.map((tab) => {
                const isActive = tab.id === activeTabId;
                const IconComponent = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTabId(tab.id)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 shrink-0 cursor-pointer ${
                      isActive
                        ? "bg-gradient-to-r from-[#0a4a35] to-[#0d5c42] text-white border border-white/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_6px_16px_rgba(10,74,53,0.25)]"
                        : "bg-transparent text-gray-700 hover:text-[#0a4a35] hover:bg-white/60"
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
          <div className="mt-6 bg-[#f8faf9]/90 backdrop-blur-md rounded-3xl p-6 sm:p-10 border border-[#d2e9e2] shadow-[inset_0_1px_2px_rgba(255,255,255,0.95),0_16px_40px_-10px_rgba(10,74,53,0.08)]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-5">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#0a4a35] to-[#0d5c42] text-white text-xs font-bold uppercase tracking-wider shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_4px_12px_rgba(10,74,53,0.2)]">
                  <Sparkles className="size-3.5 text-white" />
                  <span>{activeTab.badge}</span>
                </div>

                <h3 className="text-xl sm:text-2xl font-bold text-[#0f3830]">{activeTab.title}</h3>

                <p className="text-base text-gray-600 leading-relaxed font-medium">
                  {activeTab.subtitle}
                </p>

                <div className="space-y-3 pt-1">
                  {activeTab.highlights.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 text-sm font-semibold text-gray-800"
                    >
                      <div className="size-5 rounded-md bg-[#e6f7f2] border border-[#0a4a35]/25 flex items-center justify-center shrink-0 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9)]">
                        <Check className="size-3.5 text-[#0a4a35]" />
                      </div>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="rounded-2xl p-6 sm:p-8 border border-[#cceee5] bg-white/90 backdrop-blur-md shadow-[inset_0_1px_2px_rgba(255,255,255,0.95),0_12px_32px_rgba(10,74,53,0.06)] space-y-4">
                  <div className="bg-[#f8faf9] rounded-xl p-5 border border-[#d2e9e2] space-y-4 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_4px_16px_rgba(10,74,53,0.04)]">
                    <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                      <div className="flex items-center gap-3">
                        <div className="size-10 rounded-xl bg-gradient-to-br from-[#0a4a35] to-[#073828] text-white flex items-center justify-center font-bold border border-white/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_4px_12px_rgba(10,74,53,0.2)]">
                          <activeTab.icon className="size-5" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                            {activeTab.statLabel}
                          </div>
                          <div className="text-xl font-bold text-[#0a4a35]">
                            {activeTab.statValue}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-white bg-gradient-to-r from-[#0a4a35] to-[#0d5c42] px-3 py-1.5 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_4px_12px_rgba(10,74,53,0.2)]">
                        {activeTab.statChange}
                      </span>
                    </div>
                    <div className="w-full h-3 bg-gray-200/80 rounded-full overflow-hidden border border-gray-300/60 p-0.5">
                      <div className="h-full bg-gradient-to-r from-[#0a4a35] to-[#00d09c] w-[85%] rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.4)]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION: PRICING ──────────────────────────────────────────────── */}
      <section
        id="pricing"
        className="py-16 sm:py-20 px-4 sm:px-8 bg-[#f4faf8] border-b border-[#e2f2ed]"
      >
        <div className="mx-auto max-w-7xl text-center">
          <div className="w-fit mx-auto inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#0a4a35] to-[#0d5c42] text-white text-xs font-bold uppercase tracking-wider shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_4px_12px_rgba(10,74,53,0.2)] mb-4">
            <Wallet className="size-3.5" /> Pricing
          </div>
          <h2 className="text-2xl sm:text-4xl font-bold text-[#0f3830] tracking-tight">
            Fair & transparent plans
          </h2>
          <p className="mt-3 text-base text-gray-600 font-medium max-w-xl mx-auto">
            Start tracking for free today. Upgrade anytime as your financial goals grow.
          </p>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto text-left">
            {/* Free Plan */}
            <div className="bg-white/90 backdrop-blur-md p-8 rounded-3xl border border-[#d2e9e2] shadow-[inset_0_1px_2px_rgba(255,255,255,0.9),0_12px_36px_-8px_rgba(10,74,53,0.07)] hover:shadow-[inset_0_1px_2px_rgba(255,255,255,1),0_24px_48px_-10px_rgba(10,74,53,0.14)] hover:border-[#0a4a35]/30 hover:-translate-y-1 transition-all duration-300 space-y-6 flex flex-col justify-between">
              <div>
                <span className="text-xs font-extrabold text-[#0a4a35] uppercase tracking-wider">
                  Free Forever
                </span>
                <div className="text-4xl font-bold text-[#0f3830] mt-2">$0</div>
                <p className="text-xs text-gray-500 font-medium mt-1">
                  Unlimited tracking, 100% free
                </p>
                <ul className="mt-6 space-y-3.5 text-sm font-semibold text-gray-700">
                  <li className="flex items-center gap-2.5">
                    <Check className="size-4 text-[#0a4a35]" /> Unlimited transactions
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="size-4 text-[#0a4a35]" /> 6 Category budget caps
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="size-4 text-[#0a4a35]" /> Bank CSV file import
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="size-4 text-[#0a4a35]" /> 6-Month cash flow charts
                  </li>
                </ul>
              </div>
              <Link
                to="/auth"
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#0a4a35] to-[#0d5c42] hover:from-[#073828] hover:to-[#0a4a35] text-white text-center font-bold text-sm border border-white/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_8px_20px_rgba(10,74,53,0.25)] hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_12px_28px_rgba(10,74,53,0.35)] hover:-translate-y-0.5 transition-all block"
              >
                Get Started Free
              </Link>
            </div>

            {/* Pro Plan */}
            <div className="bg-white/95 backdrop-blur-md p-8 rounded-3xl border-2 border-[#0a4a35] shadow-[inset_0_1px_2px_rgba(255,255,255,0.95),0_16px_44px_-8px_rgba(10,74,53,0.15)] hover:shadow-[inset_0_1px_2px_rgba(255,255,255,1),0_28px_56px_-10px_rgba(10,74,53,0.22)] hover:-translate-y-1 transition-all duration-300 space-y-6 flex flex-col justify-between relative">
              <div className="absolute -top-3.5 right-6 bg-gradient-to-r from-[#0a4a35] to-[#0d5c42] text-white text-[10px] font-extrabold uppercase px-3.5 py-1 rounded-full border border-white/30 shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_4px_12px_rgba(10,74,53,0.25)]">
                Most Popular
              </div>
              <div>
                <span className="text-xs font-extrabold text-[#0a4a35] uppercase tracking-wider">
                  Pro Edition
                </span>
                <div className="text-4xl font-bold text-[#0a4a35] mt-2">
                  $4.99 <span className="text-xs text-gray-500 font-medium">/ mo</span>
                </div>
                <p className="text-xs text-gray-500 font-medium mt-1">
                  Everything in Free + AI Review
                </p>
                <ul className="mt-6 space-y-3.5 text-sm font-semibold text-gray-800">
                  <li className="flex items-center gap-2.5">
                    <Check className="size-4 text-[#0a4a35]" /> Everything in Free
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="size-4 text-[#0a4a35]" /> Gemini 3.6 AI Monthly Reviews
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="size-4 text-[#0a4a35]" /> Unlimited category budgets
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="size-4 text-[#0a4a35]" /> Automated bill scheduling
                  </li>
                </ul>
              </div>
              <Link
                to="/auth"
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#0a4a35] to-[#0d5c42] hover:from-[#073828] hover:to-[#0a4a35] text-white text-center font-bold text-sm border border-white/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_8px_20px_rgba(10,74,53,0.25)] hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_12px_28px_rgba(10,74,53,0.35)] hover:-translate-y-0.5 transition-all block"
              >
                Start 14-Day Free Trial
              </Link>
            </div>

            {/* Team Plan */}
            <div className="bg-white/90 backdrop-blur-md p-8 rounded-3xl border border-[#d2e9e2] shadow-[inset_0_1px_2px_rgba(255,255,255,0.9),0_12px_36px_-8px_rgba(10,74,53,0.07)] space-y-6 flex flex-col justify-between">
              <div>
                <span className="text-xs font-extrabold text-gray-500 uppercase tracking-wider">
                  Family / Team
                </span>
                <div className="text-4xl font-bold text-[#0f3830] mt-2">
                  $9.99 <span className="text-xs text-gray-500 font-medium">/ mo</span>
                </div>
                <p className="text-xs text-gray-500 font-medium mt-1">
                  Shared budgets for households
                </p>
                <ul className="mt-6 space-y-3.5 text-sm font-semibold text-gray-700">
                  <li className="flex items-center gap-2.5">
                    <Check className="size-4 text-[#0a4a35]" /> Everything in Pro
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="size-4 text-[#0a4a35]" /> Up to 5 family seats
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="size-4 text-[#0a4a35]" /> Shared household ledgers
                  </li>
                </ul>
              </div>
              <Button
                disabled
                variant="secondary"
                className="w-full py-3.5 rounded-2xl font-bold opacity-50 cursor-not-allowed border border-gray-200 bg-gray-100/80"
              >
                Coming Soon
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION: ABOUT ────────────────────────────────────────────────── */}
      <section
        id="about"
        className="py-16 sm:py-20 px-4 sm:px-8 bg-white border-b border-[#e2f2ed]"
      >
        <div className="mx-auto max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="w-fit inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#0a4a35] to-[#0d5c42] text-white text-xs font-bold uppercase tracking-wider shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_4px_12px_rgba(10,74,53,0.2)]">
              <Users className="size-3.5" /> About Ledgerly
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold text-[#0f3830] tracking-tight leading-tight">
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
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl border border-[#d2e9e2] bg-white/80 backdrop-blur-md text-xs font-bold text-gray-700 hover:text-[#0a4a35] hover:border-[#0a4a35]/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_6px_20px_rgba(10,74,53,0.06)] transition-all"
              >
                <Github className="size-4" /> View on GitHub
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl border border-[#d2e9e2] bg-white/80 backdrop-blur-md text-xs font-bold text-gray-700 hover:text-[#0a4a35] hover:border-[#0a4a35]/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_6px_20px_rgba(10,74,53,0.06)] transition-all"
              >
                <Twitter className="size-4" /> Follow updates
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-6">
            {[
              { value: "100%", label: "Open source" },
              { value: "6", label: "Core features" },
              { value: "0", label: "Ads or tracking" },
              { value: "MIT", label: "Licensed freely" },
            ].map((s) => (
              <div
                key={s.label}
                className="bg-white/80 backdrop-blur-md rounded-2xl border border-[#d2e9e2] shadow-[inset_0_1px_2px_rgba(255,255,255,0.9),0_8px_24px_-4px_rgba(10,74,53,0.06)] hover:shadow-[inset_0_1px_2px_rgba(255,255,255,1),0_16px_36px_-6px_rgba(10,74,53,0.12)] hover:border-[#0a4a35]/30 transition-all p-6 text-center"
              >
                <span className="text-3xl font-extrabold text-[#0a4a35]">{s.value}</span>
                <span className="block mt-2 text-xs font-bold uppercase tracking-wider text-gray-500">
                  {s.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION: FAQ ──────────────────────────────────────────────────── */}
      <FaqSection />

      {/* ─── CTA BANNER SECTION ───────────────────────────────────────────── */}
      <section className="py-16 sm:py-20 px-4 sm:px-8 bg-gradient-to-br from-[#0a4a35] via-[#0d5c42] to-[#073828] text-white text-center relative overflow-hidden my-12 mx-4 sm:mx-8 max-w-6xl lg:mx-auto rounded-3xl border border-white/20 shadow-[inset_0_1px_2px_rgba(255,255,255,0.35),0_20px_50px_-10px_rgba(10,74,53,0.4)]">
        <div className="mx-auto max-w-4xl space-y-5 relative z-10">
          <div className="w-fit mx-auto inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/30 bg-white/10 backdrop-blur-md text-white text-xs font-extrabold uppercase shadow-[inset_0_1px_1px_rgba(255,255,255,0.3)]">
            <Sparkles className="size-3.5 text-emerald-200" />
            <span>FINANCIAL FREEDOM STARTS HERE</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
            Ready to take control?
          </h2>

          <p className="text-emerald-100 text-base sm:text-lg max-w-xl mx-auto leading-relaxed font-medium">
            Join thousands who have already stopped wondering where their money went.
          </p>

          <div className="pt-2">
            <p className="text-base sm:text-lg font-bold text-emerald-200">
              Start tracking for free
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
