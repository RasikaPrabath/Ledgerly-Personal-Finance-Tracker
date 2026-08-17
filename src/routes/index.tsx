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

export const Route = createFileRoute("/")(
  {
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
    loader: async () => {
      const { data } = await supabase.auth.getSession();
      return { user: data.session?.user ?? null };
    },
    component: Landing,
  },
);

/* ─── Sparkle decoration component ─────────────────────────────── */
function SparkleDecoration({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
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
          cx="80" cy="80" r="60" fill="none"
          stroke="url(#donut-grad-yellow)" strokeWidth="16"
          strokeDasharray="377" strokeDashoffset="100"
          strokeLinecap="round"
          transform="rotate(-90 80 80)"
          className="creato-ring-draw"
        />
        <circle
          cx="80" cy="80" r="60" fill="none"
          stroke="url(#donut-grad-purple)" strokeWidth="16"
          strokeDasharray="377" strokeDashoffset="280"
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
        <span className="text-2xl sm:text-3xl font-extrabold text-white">756,098</span>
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
        <line key={y} x1="0" y1={y} x2="300" y2={y} stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
      ))}
      {/* Area fill */}
      <path
        d="M0,100 L30,85 L60,90 L90,60 L120,70 L150,45 L180,55 L210,30 L240,35 L270,15 L300,20 L300,120 L0,120 Z"
        fill="url(#line-fill)"
      />
      {/* Line */}
      <path
        d="M0,100 L30,85 L60,90 L90,60 L120,70 L150,45 L180,55 L210,30 L240,35 L270,15 L300,20"
        fill="none" stroke="url(#line-stroke)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
      />
      {/* Dots */}
      {[
        [0, 100], [30, 85], [60, 90], [90, 60], [120, 70], [150, 45], [180, 55], [210, 30], [240, 35], [270, 15], [300, 20],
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
        fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      />
    </svg>
  );
}

/* ─── Stat Card for hero dashboard ────────────────────────────── */
function StatCard({ label, value, change, color }: { label: string; value: string; change: string; color: string }) {
  return (
    <div className="creato-glass rounded-xl p-3 sm:p-4 space-y-1.5 creato-border-glow">
      <div className="flex items-center justify-between">
        <span className="text-[10px] sm:text-xs text-slate-400 font-medium">{label}</span>
        <Sparkline color={color} />
      </div>
      <div className="text-lg sm:text-xl font-extrabold text-white">{value}</div>
      <div className="text-[10px] font-semibold" style={{ color }}>{change}</div>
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
    <section
      id="faq"
      className="py-16 sm:py-24 relative overflow-hidden"
    >
      {/* Subtle background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-600/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-3xl mx-auto px-4 relative z-10">
        <div className="text-center mb-12">
          <div className="w-fit mx-auto inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-violet-600/20 to-indigo-600/20 border border-violet-500/20 text-violet-300 text-xs font-bold uppercase tracking-wider mb-4">
            <ShieldCheck className="size-3.5" /> FAQ
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Questions & answers
          </h2>
          <p className="mt-3 text-slate-400 text-sm sm:text-base max-w-xl mx-auto font-medium">
            Everything you need to know before you start tracking.
          </p>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, i) => (
            <div
              key={i}
              className="creato-glass rounded-2xl overflow-hidden transition-all duration-300 hover:border-violet-500/30"
            >
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left font-bold text-white cursor-pointer"
              >
                <span className="text-sm sm:text-base leading-snug">{faq.q}</span>
                <ChevronDown
                  className={`size-5 shrink-0 text-violet-400 transition-transform duration-300 ${open === i ? "rotate-180" : ""}`}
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

function Landing() {
  const router = useRouter();
  const { user: initialUser } = Route.useLoaderData();
  const [user, setUser] = useState<User | null>(initialUser);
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
    <div className="dark min-h-screen creato-bg text-white font-sans antialiased overflow-x-clip">
      <Navbar isLanding />

      {/* ─── FLOATING SPARKLE DECORATIONS ───────────────────────────── */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <SparkleDecoration className="absolute top-[15%] right-[10%] size-3 text-violet-400/40 creato-sparkle-float" />
        <SparkleDecoration className="absolute top-[25%] left-[5%] size-4 text-indigo-400/30 creato-sparkle-slow" />
        <SparkleDecoration className="absolute top-[55%] right-[15%] size-2.5 text-amber-400/30 creato-sparkle-pulse" />
        <SparkleDecoration className="absolute top-[75%] left-[12%] size-3 text-violet-400/25 creato-sparkle-float" />
        <SparkleDecoration className="absolute top-[40%] right-[25%] size-2 text-blue-400/30 creato-sparkle-slow" />
        <SparkleDecoration className="absolute bottom-[20%] right-[8%] size-3.5 text-violet-300/20 creato-sparkle-pulse" />
        <Star className="absolute top-[10%] left-[20%] size-3 text-amber-400/30 creato-sparkle-float" style={{ animationDelay: "1s" }} />
        <Star className="absolute top-[65%] right-[30%] size-2.5 text-violet-300/25 creato-sparkle-slow" style={{ animationDelay: "2s" }} />
      </div>

      {/* ─── HERO SECTION ──────────────────────────────────────────── */}
      <section className="relative w-full min-h-[calc(100vh-80px)] flex items-center py-16 sm:py-20 lg:py-0 overflow-hidden">
        {/* Background radial glows */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-gradient-to-b from-violet-600/8 via-indigo-600/5 to-transparent rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[400px] bg-gradient-to-t from-blue-600/5 to-transparent rounded-full blur-[80px] pointer-events-none" />

        <div className="mx-auto max-w-7xl px-5 lg:px-8 w-full relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            {/* Left: Text content */}
            <div className="space-y-6 sm:space-y-8">
              {/* Badge */}
              <div className="w-fit inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-violet-600/15 to-indigo-600/15 border border-violet-500/25 backdrop-blur-md">
                <span className="size-2 rounded-full bg-violet-400 animate-pulse" />
                <span className="text-xs font-bold text-violet-300 uppercase tracking-wider">
                  Smart Financial Tracking
                </span>
              </div>

              {/* Headline */}
              <h1 className="text-4xl sm:text-5xl lg:text-[56px] xl:text-[64px] font-extrabold leading-[1.1] tracking-tight">
                Grow your{" "}
                <span className="creato-gradient-text">business</span>
                <br />
                to the next level
              </h1>

              {/* Subtitle */}
              <p className="text-base sm:text-lg text-slate-400 leading-relaxed font-medium max-w-lg">
                Our goal is to be at the heart of creative services industry as a digital enabler.
                Log spending in seconds, keep category budgets honest, and let AI review your financial habits.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-row items-center justify-start gap-3 sm:gap-4 pt-2 flex-nowrap w-full overflow-x-auto no-scrollbar">
                {user ? (
                  <>
                    <Link
                      to="/dashboard"
                      className="inline-flex shrink-0 w-auto justify-center items-center gap-2 px-5 py-3 sm:px-7 sm:py-3.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-full font-bold text-xs sm:text-sm shadow-[0_8px_30px_rgba(139,92,246,0.3)] hover:shadow-[0_12px_40px_rgba(139,92,246,0.4)] hover:-translate-y-0.5 transition-all"
                    >
                      Go to Dashboard <ArrowRight className="size-3.5 sm:size-4" />
                    </Link>
                    <a
                      href="#features"
                      className="inline-flex shrink-0 w-auto justify-center items-center gap-2 px-5 py-3 sm:px-6 sm:py-3.5 bg-white/5 backdrop-blur-md border border-white/10 text-white rounded-full font-bold text-xs sm:text-sm hover:bg-white/10 hover:border-white/20 hover:-translate-y-0.5 transition-all"
                    >
                      Explore Features
                    </a>
                  </>
                ) : (
                  <>
                    <Link
                      to="/auth"
                      className="inline-flex shrink-0 w-auto justify-center items-center gap-2 px-5 py-3 sm:px-7 sm:py-3.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-full font-bold text-xs sm:text-sm shadow-[0_8px_30px_rgba(139,92,246,0.3)] hover:shadow-[0_12px_40px_rgba(139,92,246,0.4)] hover:-translate-y-0.5 transition-all"
                    >
                      Get Started <ArrowRight className="size-3.5 sm:size-4" />
                    </Link>
                    <Link
                      to="/auth"
                      className="inline-flex shrink-0 w-auto justify-center items-center gap-2 px-5 py-3 sm:px-6 sm:py-3.5 bg-white/5 backdrop-blur-md border border-white/10 text-white rounded-full font-bold text-xs sm:text-sm hover:bg-white/10 hover:border-white/20 hover:-translate-y-0.5 transition-all"
                    >
                      I have an account
                    </Link>
                  </>
                )}
              </div>

              {/* Trust bar */}
              <div className="flex items-center gap-6 pt-2">
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-2">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="size-8 rounded-full border-2 border-[#0a0e27] bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-[10px] font-bold text-white">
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

            {/* Right: Hero Person & Finance Dashboard Image */}
            <div className="relative lg:pl-8">
              {/* Glow behind image */}
              <div className="absolute inset-0 bg-gradient-to-r from-violet-600/20 to-indigo-600/20 rounded-3xl blur-[60px] scale-105 pointer-events-none" />

              <div className="relative creato-float-dashboard-mobile lg:creato-float-dashboard">
                {/* Hero Image container */}
                <div className="rounded-3xl overflow-hidden border border-violet-500/30 shadow-[0_25px_60px_rgba(0,0,0,0.6)] box-border group">
                  <img
                    src="/images/hero_dashboard.png"
                    alt="Ledgerly Smart Personal Finance Analytics"
                    className="w-full h-auto object-cover rounded-3xl transition-transform duration-700 group-hover:scale-105"
                    loading="eager"
                    fetchPriority="high"
                  />
                </div>

                {/* Floating stat card overlay - top right */}
                <div className="absolute -top-4 -right-4 sm:-top-6 sm:-right-6 creato-glass rounded-xl p-3 border border-violet-500/20 shadow-[0_12px_40px_rgba(0,0,0,0.4)] creato-sparkle-float" style={{ animationDelay: "0.5s" }}>
                  <div className="flex items-center gap-2">
                    <div className="size-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center">
                      <BarChart3 className="size-4 text-white" />
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">Growth</div>
                      <div className="text-sm font-extrabold text-white">+24.5%</div>
                    </div>
                  </div>
                </div>

                {/* Floating stat card overlay - bottom left */}
                <div className="absolute -bottom-4 -left-4 sm:-bottom-6 sm:-left-6 creato-glass rounded-xl p-3 border border-indigo-500/20 shadow-[0_12px_40px_rgba(0,0,0,0.4)] creato-sparkle-float" style={{ animationDelay: "1s" }}>
                  <div className="flex items-center gap-2">
                    <div className="size-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
                      <Wallet className="size-4 text-white" />
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">Saved</div>
                      <div className="text-sm font-extrabold text-white">$12,430</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── DASHBOARD ANALYTICS CARDS SECTION ─────────────────────── */}
      <section className="py-12 sm:py-16 px-4 sm:px-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-violet-600/3 to-transparent pointer-events-none" />
        <div className="mx-auto max-w-7xl relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {/* Donut chart card */}
            <div className="creato-glass rounded-2xl p-5 sm:p-6 creato-glass-hover col-span-1 md:col-span-2 lg:col-span-2 row-span-2">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="text-xs text-slate-400 font-medium">December 2024</span>
                  <h3 className="text-sm font-bold text-white mt-1">Spending Distribution</h3>
                </div>
                <span className="text-[10px] font-bold text-violet-300 bg-violet-500/15 px-2.5 py-1 rounded-full border border-violet-500/20">5.89%</span>
              </div>
              <DonutChart />
            </div>

            {/* Stat cards */}
            <StatCard label="Total Signups" value="1,303" change="+8.2%" color="#8b5cf6" />
            <StatCard label="New Leads" value="471" change="+12.5%" color="#60a5fa" />
            <StatCard label="Active Users" value="210,789" change="+5.1%" color="#a78bfa" />

            {/* Line chart card */}
            <div className="creato-glass rounded-2xl p-5 sm:p-6 creato-glass-hover">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-slate-400 font-medium">Revenue Trend</span>
                <span className="text-[10px] font-bold text-emerald-400">+14.2%</span>
              </div>
              <LineChart />
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION: FEATURES ─────────────────────────────────────── */}
      <section
        id="features"
        className="pt-12 pb-16 sm:py-20 lg:py-24 px-4 sm:px-8 relative"
      >
        {/* Background glow */}
        <div className="absolute top-0 left-0 w-[400px] h-[400px] bg-indigo-600/5 rounded-full blur-[100px] pointer-events-none" />

        <div className="mx-auto max-w-7xl relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-10 md:mb-16">
            <div className="w-fit mx-auto inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-violet-600/20 to-indigo-600/20 border border-violet-500/20 text-violet-300 text-xs font-bold uppercase tracking-wider mb-4">
              <Zap className="size-3.5" /> Features
            </div>
            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
              New ideas can come by way<br className="hidden sm:block" /> of{" "}
              <span className="creato-gradient-text">experimenting</span>
            </h2>
            <p className="mt-3 sm:mt-4 text-sm sm:text-base text-slate-400 font-medium max-w-2xl mx-auto">
              This web app provides all the tools, collaboration features and insights you need to innovate, create and build products at scale.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
            {FEATURES.map((feat, idx) => (
              <div
                key={idx}
                className="creato-glass rounded-2xl p-6 sm:p-7 creato-glass-hover space-y-4 group"
              >
                <div className="flex items-center gap-3">
                  <div className="size-11 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-[0_4px_15px_rgba(139,92,246,0.3)] group-hover:shadow-[0_8px_25px_rgba(139,92,246,0.4)] transition-all">
                    <feat.icon className="size-5" />
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white">{feat.title}</h3>
                </div>
                <p className="text-sm text-slate-400 font-medium leading-relaxed">{feat.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION: HOW IT WORKS ─────────────────────────────────── */}
      <section
        id="how-it-works"
        className="py-16 sm:py-24 px-4 sm:px-8 relative"
      >
        <div className="absolute top-1/2 right-0 w-[300px] h-[300px] bg-violet-600/5 rounded-full blur-[100px] pointer-events-none -translate-y-1/2" />

        <div className="mx-auto max-w-7xl relative z-10">
          <div className="text-center max-w-2xl mx-auto mb-10 md:mb-14">
            <div className="w-fit mx-auto inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-violet-600/20 to-indigo-600/20 border border-violet-500/20 text-violet-300 text-xs font-bold uppercase tracking-wider mb-4">
              <Sparkles className="size-3.5" /> Simple 3-Step Process
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              How Ledgerly works in{" "}
              <span className="creato-gradient-text">3 simple steps</span>
            </h2>
            <p className="mt-3 text-base text-slate-400 font-medium">
              Managing your money doesn't have to be complicated. Start organizing your finances in minutes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 max-w-5xl mx-auto">
            {[
              { step: "01", title: "1. Log or Import", desc: "Quickly log daily spending manually or import your bank statement CSV file with smart deduplication." },
              { step: "02", title: "2. Set Budget Caps", desc: "Define monthly spending ceilings for groceries, dining, and bills with clear warning indicators before you overspend." },
              { step: "03", title: "3. AI Monthly Reviews", desc: "Get a clear, plain-language financial summary generated by Gemini AI with 3 actionable tips for next month." },
            ].map((item) => (
              <div key={item.step} className="creato-glass rounded-2xl p-6 creato-glass-hover space-y-4">
                <div className="size-11 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white flex items-center justify-center font-extrabold text-sm shadow-[0_4px_15px_rgba(139,92,246,0.3)]">
                  {item.step}
                </div>
                <h3 className="text-lg font-bold text-white">{item.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed font-medium">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── ATTRIBUTES TABS SHOWCASE SECTION ──────────────────────── */}
      <section className="py-16 sm:py-24 px-4 sm:px-8 relative">
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-indigo-600/5 rounded-full blur-[100px] pointer-events-none" />

        <div className="mx-auto max-w-7xl relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-8 md:mb-12">
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              Everything you loved about Mint,{" "}
              <span className="creato-gradient-text">reimagined</span>
            </h2>
            <p className="mt-3 text-base text-slate-400 font-medium">
              Explore interactive feature tabs below to inspect live capabilities.
            </p>
          </div>

          {/* ATTRIBUTE TABS BAR */}
          <div className="flex items-center justify-start md:justify-center gap-2 overflow-x-auto pb-4 no-scrollbar">
            <div className="flex items-center gap-2 p-2 creato-glass rounded-2xl min-w-max">
              {ATTRIBUTES_TABS.map((tab) => {
                const isActive = tab.id === activeTabId;
                const IconComponent = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTabId(tab.id)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 shrink-0 cursor-pointer ${isActive
                        ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-[0_6px_20px_rgba(139,92,246,0.3)]"
                        : "bg-transparent text-slate-400 hover:text-white hover:bg-white/5"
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
          <div className="mt-6 creato-glass rounded-3xl p-6 sm:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-5">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-violet-600/20 to-indigo-600/20 border border-violet-500/20 text-violet-300 text-xs font-bold uppercase tracking-wider">
                  <Sparkles className="size-3.5" />
                  <span>{activeTab.badge}</span>
                </div>

                <h3 className="text-xl sm:text-2xl font-bold text-white">{activeTab.title}</h3>

                <p className="text-base text-slate-400 leading-relaxed font-medium">
                  {activeTab.subtitle}
                </p>

                <div className="space-y-3 pt-1">
                  {activeTab.highlights.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 text-sm font-semibold text-slate-300"
                    >
                      <div className="size-5 rounded-md bg-violet-600/20 border border-violet-500/25 flex items-center justify-center shrink-0">
                        <Check className="size-3.5 text-violet-400" />
                      </div>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="rounded-2xl p-6 sm:p-8 border border-white/8 bg-white/3 backdrop-blur-md shadow-[0_12px_40px_rgba(0,0,0,0.3)] space-y-4">
                  <div className="creato-glass rounded-xl p-5 space-y-4">
                    <div className="flex items-center justify-between border-b border-white/8 pb-3">
                      <div className="flex items-center gap-3">
                        <div className="size-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white flex items-center justify-center font-bold shadow-[0_4px_15px_rgba(139,92,246,0.3)]">
                          <activeTab.icon className="size-5" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                            {activeTab.statLabel}
                          </div>
                          <div className="text-xl font-bold text-white">
                            {activeTab.statValue}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 px-3 py-1.5 rounded-full shadow-[0_4px_12px_rgba(139,92,246,0.25)]">
                        {activeTab.statChange}
                      </span>
                    </div>
                    <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden border border-white/8 p-0.5">
                      <div className="h-full bg-gradient-to-r from-violet-600 to-indigo-500 w-[85%] rounded-full" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION: PRICING ──────────────────────────────────────── */}
      <section
        id="pricing"
        className="py-16 sm:py-24 px-4 sm:px-8 relative"
      >
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-violet-600/5 rounded-full blur-[120px] pointer-events-none" />

        <div className="mx-auto max-w-7xl text-center relative z-10">
          <div className="w-fit mx-auto inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-violet-600/20 to-indigo-600/20 border border-violet-500/20 text-violet-300 text-xs font-bold uppercase tracking-wider mb-4">
            <Wallet className="size-3.5" /> Pricing
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Fair & transparent plans
          </h2>
          <p className="mt-3 text-base text-slate-400 font-medium max-w-xl mx-auto">
            Start tracking for free today. Upgrade anytime as your financial goals grow.
          </p>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 max-w-5xl mx-auto text-left">
            {/* Free Plan */}
            <div className="creato-glass rounded-3xl p-8 creato-glass-hover space-y-6 flex flex-col justify-between">
              <div>
                <span className="text-xs font-extrabold text-violet-400 uppercase tracking-wider">
                  Free Forever
                </span>
                <div className="text-4xl font-extrabold text-white mt-2">$0</div>
                <p className="text-xs text-slate-500 font-medium mt-1">
                  Unlimited tracking, 100% free
                </p>
                <ul className="mt-6 space-y-3.5 text-sm font-semibold text-slate-300">
                  <li className="flex items-center gap-2.5">
                    <Check className="size-4 text-violet-400" /> Unlimited transactions
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="size-4 text-violet-400" /> 6 Category budget caps
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="size-4 text-violet-400" /> Bank CSV file import
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="size-4 text-violet-400" /> 6-Month cash flow charts
                  </li>
                </ul>
              </div>
              <Link
                to="/auth"
                className="w-full py-3.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 text-white text-center font-bold text-sm hover:-translate-y-0.5 transition-all block"
              >
                Get Started Free
              </Link>
            </div>

            {/* Pro Plan */}
            <div className="rounded-3xl p-8 space-y-6 flex flex-col justify-between relative creato-glass-hover" style={{
              background: "linear-gradient(135deg, rgba(139,92,246,0.12) 0%, rgba(99,102,241,0.08) 100%)",
              border: "1.5px solid rgba(139,92,246,0.35)",
              boxShadow: "0 16px 50px rgba(139,92,246,0.15), inset 0 1px 0 rgba(255,255,255,0.05)",
            }}>
              <div className="absolute -top-3.5 right-6 bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-[10px] font-extrabold uppercase px-3.5 py-1 rounded-full shadow-[0_4px_15px_rgba(139,92,246,0.3)]">
                Most Popular
              </div>
              <div>
                <span className="text-xs font-extrabold text-violet-400 uppercase tracking-wider">
                  Pro Edition
                </span>
                <div className="text-4xl font-extrabold text-white mt-2">
                  $4.99 <span className="text-xs text-slate-500 font-medium">/ mo</span>
                </div>
                <p className="text-xs text-slate-500 font-medium mt-1">
                  Everything in Free + AI Review
                </p>
                <ul className="mt-6 space-y-3.5 text-sm font-semibold text-slate-300">
                  <li className="flex items-center gap-2.5">
                    <Check className="size-4 text-violet-400" /> Everything in Free
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="size-4 text-violet-400" /> Gemini 3.6 AI Monthly Reviews
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="size-4 text-violet-400" /> Unlimited category budgets
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="size-4 text-violet-400" /> Automated bill scheduling
                  </li>
                </ul>
              </div>
              <Link
                to="/auth"
                className="w-full py-3.5 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-center font-bold text-sm shadow-[0_8px_25px_rgba(139,92,246,0.3)] hover:shadow-[0_12px_35px_rgba(139,92,246,0.4)] hover:-translate-y-0.5 transition-all block"
              >
                Start 14-Day Free Trial
              </Link>
            </div>

            {/* Team Plan */}
            <div className="creato-glass rounded-3xl p-8 space-y-6 flex flex-col justify-between">
              <div>
                <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">
                  Family / Team
                </span>
                <div className="text-4xl font-extrabold text-white mt-2">
                  $9.99 <span className="text-xs text-slate-500 font-medium">/ mo</span>
                </div>
                <p className="text-xs text-slate-500 font-medium mt-1">
                  Shared budgets for households
                </p>
                <ul className="mt-6 space-y-3.5 text-sm font-semibold text-slate-300">
                  <li className="flex items-center gap-2.5">
                    <Check className="size-4 text-violet-400" /> Everything in Pro
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="size-4 text-violet-400" /> Up to 5 family seats
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="size-4 text-violet-400" /> Shared household ledgers
                  </li>
                </ul>
              </div>
              <Button
                disabled
                variant="secondary"
                className="w-full py-3.5 rounded-full font-bold opacity-40 cursor-not-allowed border border-white/10 bg-white/5 text-white"
              >
                Coming Soon
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION: ABOUT ────────────────────────────────────────── */}
      <section
        id="about"
        className="py-16 sm:py-24 px-4 sm:px-8 relative"
      >
        <div className="mx-auto max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
          <div className="space-y-6">
            <div className="w-fit inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-violet-600/20 to-indigo-600/20 border border-violet-500/20 text-violet-300 text-xs font-bold uppercase tracking-wider">
              <Users className="size-3.5" /> About Ledgerly
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
              Built for people who want to understand money, not fight it.
            </h2>
            <p className="text-slate-400 leading-relaxed font-medium">
              Ledgerly started as a side project by a small team of engineers tired of spreadsheet
              juggling and opaque banking apps. We believed personal finance should give you a
              clear, honest picture — not anxiety.
            </p>
            <div className="flex gap-4 pt-2">
              <a
                href="https://github.com/RasikaPrabath/fullcycle-engineer"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md text-xs font-bold text-slate-300 hover:text-white hover:border-violet-500/30 hover:bg-white/10 transition-all"
              >
                <Github className="size-4" /> View on GitHub
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md text-xs font-bold text-slate-300 hover:text-white hover:border-violet-500/30 hover:bg-white/10 transition-all"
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
                className="creato-glass rounded-2xl creato-glass-hover p-6 text-center"
              >
                <span className="text-3xl font-extrabold creato-gradient-text">{s.value}</span>
                <span className="block mt-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  {s.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION: FAQ ──────────────────────────────────────────── */}
      <FaqSection />

      {/* ─── CTA BANNER SECTION ────────────────────────────────────── */}
      <section className="py-16 sm:py-20 px-4 sm:px-8 text-center relative overflow-hidden my-12 mx-4 sm:mx-8 max-w-6xl lg:mx-auto rounded-3xl" style={{
        background: "linear-gradient(135deg, rgba(139,92,246,0.15) 0%, rgba(99,102,241,0.1) 50%, rgba(59,130,246,0.08) 100%)",
        border: "1px solid rgba(139,92,246,0.2)",
        boxShadow: "0 20px 60px rgba(139,92,246,0.1)",
      }}>
        {/* Glow effects */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[400px] h-[200px] bg-violet-600/10 rounded-full blur-[80px] pointer-events-none" />

        <div className="mx-auto max-w-4xl space-y-5 relative z-10">
          <div className="w-fit mx-auto inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-violet-500/20 bg-violet-600/10 text-violet-300 text-xs font-extrabold uppercase">
            <Sparkles className="size-3.5" />
            <span>FINANCIAL FREEDOM STARTS HERE</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
            Ready to take control?
          </h2>

          <p className="text-slate-400 text-base sm:text-lg max-w-xl mx-auto leading-relaxed font-medium">
            Join thousands who have already stopped wondering where their money went.
          </p>

          <div className="pt-4">
            <Link
              to="/auth"
              className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-full font-bold text-base shadow-[0_8px_30px_rgba(139,92,246,0.3)] hover:shadow-[0_12px_40px_rgba(139,92,246,0.4)] hover:-translate-y-0.5 transition-all creato-gradient-shift"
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
