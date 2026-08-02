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
          "Ledgerly turns your everyday spending into clear numbers: category budgets, recurring bills, charts, bank CSV import and an AI-written monthly review.",
      },
      { property: "og:title", content: "Ledgerly — Personal finance, finally readable" },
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

const NAV_LINKS = [
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "About", href: "#about" },
];

const FOOTER_LINKS = {
  Product: [
    { label: "Dashboard", href: "/dashboard" },
    { label: "Budgets", href: "/budgets" },
    { label: "Recurring", href: "/recurring" },
    { label: "Insights", href: "/insights" },
    { label: "Import CSV", href: "/import" },
  ],
  Company: [
    { label: "About", href: "#about" },
    { label: "Blog", href: "#blog" },
    { label: "Careers", href: "#careers" },
    { label: "Press", href: "#press" },
  ],
  Legal: [
    { label: "Privacy Policy", href: "#privacy" },
    { label: "Terms of Service", href: "#terms" },
    { label: "Cookie Policy", href: "#cookies" },
  ],
};

const checkSessionExists = () => {
  if (typeof window === "undefined") return false;
  try {
    const hash = window.location.hash;
    const search = window.location.search;
    const isAuthCallback =
      hash.includes("access_token=") ||
      hash.includes("id_token=") ||
      hash.includes("error=") ||
      search.includes("code=");
    if (isAuthCallback) return true;
    const lsKeys = Object.keys(localStorage);
    return lsKeys.some(
      (k) => (k.startsWith("sb-") && k.endsWith("-auth-token")) || k === "supabase.auth.token",
    );
  } catch {
    return false;
  }
};

const FAQS = [
  {
    q: "Is Ledgerly really free?",
    a: "Yes. The Free plan has no time limit and includes unlimited transactions, 6 budget categories, CSV import, recurring rules, and 6-month trend charts. Pro adds AI reviews and more.",
  },
  {
    q: "How does the AI monthly review work?",
    a: "When you click 'Generate review', Ledgerly sends your real transaction data (no made-up numbers) to Google Gemini 3.6 Flash. The AI returns a personalised markdown report covering where your money went, how it compares to last month, your budget results, and 3 specific action items.",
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
  {
    q: "What currencies are supported?",
    a: "You can set your default currency to LKR, USD, EUR, GBP, INR, AUD, AED, or SGD from Settings. The currency symbol is used for all display formatting across the app.",
  },
  {
    q: "How do recurring rules work?",
    a: "You define a label, amount, frequency (weekly / monthly / yearly), and start date. Every time you open the Dashboard, Ledgerly materialises any overdue recurring entries as real transactions automatically. They're idempotent — no double-posting.",
  },
  {
    q: "Can I use Ledgerly on mobile?",
    a: "Yes. The app is fully responsive. On mobile it shows a bottom tab bar with all 7 pages. The landing page collapses to icon-only nav links on small screens.",
  },
];

function FaqSection() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section id="faq" className="py-20 border-t border-white/5 relative overflow-hidden">
      <div className="absolute top-1/2 left-0 -translate-y-1/2 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <div className="w-fit mx-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-chart-5/30 bg-chart-5/10 text-chart-5 text-xs font-bold tracking-wider uppercase mb-4">
            <ShieldCheck className="size-3.5" /> FAQ
          </div>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground via-foreground to-foreground/80">
            Questions & answers
          </h2>
          <p className="mt-4 text-muted-foreground text-sm sm:text-base max-w-xl mx-auto font-medium">
            Everything you need to know before you start tracking.
          </p>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, i) => (
            <div
              key={i}
              className="glass-card rounded-2xl border border-border/30 overflow-hidden transition-all duration-200 hover:border-border/50"
            >
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left"
                aria-expanded={open === i}
              >
                <span className="text-sm sm:text-base font-bold text-foreground leading-snug">
                  {faq.q}
                </span>
                <ChevronDown
                  className={`size-5 shrink-0 text-muted-foreground transition-transform duration-300 ${open === i ? "rotate-180 text-primary" : ""}`}
                />
              </button>
              <div
                className={`overflow-hidden transition-all duration-300 ease-in-out ${open === i ? "max-h-64 opacity-100" : "max-h-0 opacity-0"}`}
              >
                <p className="px-6 pb-5 text-sm text-muted-foreground leading-relaxed font-medium">
                  {faq.a}
                </p>
              </div>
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
  const [loading, setLoading] = useState(checkSessionExists());
  const [selectedTab, setSelectedTab] = useState("dining");

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data: { session } }) => {
        if (session?.user) {
          setUser(session.user);
        } else {
          setUser(null);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser(session.user);
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [router]);

  if (loading) {
    return null;
  }

  return (
    <div className="min-h-screen grid-noise overflow-x-hidden relative bg-background">
      {/* ─── Premium Ambient Glowing Blobs ──────────────────────────────── */}
      <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-[radial-gradient(circle,oklch(0.78_0.15_162_/_0.15)_0%,transparent_70%)] rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-[15%] right-[-15%] w-[45vw] h-[45vw] bg-[radial-gradient(circle,oklch(0.72_0.13_232_/_0.12)_0%,transparent_70%)] rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-[40%] left-[20%] w-[35vw] h-[35vw] bg-[radial-gradient(circle,oklch(0.7_0.17_340_/_0.08)_0%,transparent_70%)] rounded-full blur-[130px] pointer-events-none" />

      <Navbar />

      {/* ─── HERO ─────────────────────────────────────────────────────────── */}
      <section className="relative min-h-[calc(100vh-64px)] lg:h-[calc(100vh-64px)] shadow-2xl overflow-hidden flex items-center justify-center py-12 lg:py-4">
        {/* Desktop-only Background Image Panel */}
        <div className="hidden lg:block absolute inset-y-0 right-0 w-[47vw] pointer-events-none z-0 overflow-hidden rounded-l-[3rem] border-l border-y border-white/10 my-4 shadow-2xl">
          <img
            src="https://images.unsplash.com/photo-1573164713714-d95e436ab8d6?w=1600&q=85&auto=format&fit=crop"
            alt="Woman checking financial analytics charts on tablet at clean workspace"
            className="w-full h-full object-cover object-[75%_center]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[oklch(0.12_0.02_250)] via-transparent to-transparent opacity-60" />
        </div>

        {/* Content Boxed for alignment */}
        <div className="mx-auto max-w-7xl px-5 lg:px-8 w-full relative z-10 grid gap-8 lg:grid-cols-12 items-center py-2">
          {/* LEFT — Text & CTA */}
          <div className="lg:col-span-7 text-left flex flex-col justify-center lg:max-w-[620px]">
            {/* Official Gemini AI Sparkle Badge */}
            <div className="w-fit inline-flex items-center gap-2.5 px-4 py-2 rounded-full border border-blue-500/40 bg-gradient-to-r from-blue-950/40 via-indigo-950/40 to-purple-950/40 text-foreground text-xs font-black tracking-wider uppercase mb-5 shadow-[0_0_30px_rgba(66,133,244,0.3)] hover:shadow-[0_0_40px_rgba(142,84,233,0.5)] transition-all duration-300 backdrop-blur-xl ring-1 ring-blue-400/30 group cursor-pointer">
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-400"></span>
              </span>
              <Sparkles className="size-4 text-blue-400 animate-pulse shrink-0" />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-300 font-black text-xs sm:text-sm tracking-widest">
                POWERED BY GEMINI AI
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black leading-tight tracking-tight bg-clip-text text-transparent bg-gradient-to-br from-white via-foreground to-foreground/75">
              Know exactly{" "}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary via-chart-2 to-chart-5">
                where your money went.
              </span>
            </h1>
            <p className="mt-4 text-sm sm:text-base text-muted-foreground leading-relaxed max-w-xl font-medium">
              Log spending in seconds, keep category budgets honest, let recurring bills post
              themselves, and finish each month with an AI-written review of your habits.
            </p>

            {/* MOBILE & TABLET — Clear High Resolution Image Card (Moved UP right below text) */}
            <div className="lg:hidden w-full my-5">
              <div className="relative rounded-2xl border border-white/15 overflow-hidden shadow-2xl glass-card group">
                <img
                  src="https://images.unsplash.com/photo-1573164713714-d95e436ab8d6?w=1000&q=85&auto=format&fit=crop"
                  alt="Financial analytics dashboard overview"
                  className="w-full h-56 sm:h-72 object-cover object-center group-hover:scale-[1.02] transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[oklch(0.12_0.02_250)] via-transparent to-transparent opacity-80" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                  <span className="text-xs font-extrabold text-foreground flex items-center gap-1.5">
                    <Sparkles className="size-3.5 text-primary" /> AI Financial Dashboard
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-primary/20 text-primary border border-primary/30">
                    Live Preview
                  </span>
                </div>
              </div>
            </div>

            {/* Stats Row inside Hero */}
            <div className="mt-2 lg:mt-5 grid gap-2.5 grid-cols-3 max-w-lg">
              {[
                ["6 months", "trend history"],
                ["1 click", "AI reviews"],
                ["0 dupes", "CSV imports"],
              ].map(([stat, label]) => (
                <div
                  key={stat}
                  className="glass-card p-3 rounded-xl border border-border/25 relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-8 h-8 bg-primary/5 rounded-full blur-md" />
                  <dt className="text-base sm:text-lg lg:text-xl font-extrabold text-primary tabular">
                    {stat}
                  </dt>
                  <dd className="mt-1 text-[10px] sm:text-[11px] text-muted-foreground font-bold uppercase tracking-wider leading-tight">
                    {label}
                  </dd>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-row items-center gap-2 sm:gap-3">
              {!loading &&
                (user ? (
                  <Button
                    asChild
                    size="lg"
                    className="hover:scale-[1.02] active:scale-[0.98] transition-all font-bold w-full sm:w-auto h-11 sm:h-10 text-xs sm:text-sm px-4 sm:px-5 text-center"
                  >
                    <Link to="/dashboard">
                      Go to Dashboard <ArrowRight className="ml-1 size-3.5 sm:size-4" />
                    </Link>
                  </Button>
                ) : (
                  <>
                    <Button
                      asChild
                      size="lg"
                      className="hover:scale-[1.02] active:scale-[0.98] transition-all font-bold flex-1 sm:w-auto h-11 sm:h-10 text-[11px] sm:text-sm px-2.5 sm:px-5 text-center tracking-tight"
                    >
                      <Link to="/auth">
                        Start tracking free <ArrowRight className="ml-1 size-3 sm:size-4 inline" />
                      </Link>
                    </Button>
                    <Button
                      asChild
                      size="lg"
                      className="border border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 hover:scale-[1.02] active:scale-[0.98] transition-all text-foreground font-bold flex-1 sm:w-auto h-11 sm:h-10 text-[11px] sm:text-sm px-2.5 sm:px-5 text-center shadow-lg backdrop-blur-md tracking-tight"
                    >
                      <Link to="/auth" search={{ mode: "signin" }}>
                        I have an account
                      </Link>
                    </Button>
                  </>
                ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── MAIN CONTENT CONTAINER ───────────────────────────────────────── */}
      <main className="mx-auto max-w-7xl px-5 lg:px-8 relative z-10">
        {/* ─── HOW IT WORKS ───────────────────────────────────────────────── */}
        <section className="py-20 relative overflow-hidden">
          {/* Subtle Ambient Background Orbs */}
          <div className="absolute top-1/2 left-1/4 -translate-y-1/2 -translate-x-1/2 w-72 h-72 bg-chart-2/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute top-1/3 right-0 w-80 h-80 bg-primary/5 rounded-full blur-3xl pointer-events-none" />

          <div className="text-center mb-16">
            <div className="w-fit mx-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-chart-2/30 bg-chart-2/10 text-chart-2 text-xs font-bold tracking-wider uppercase mb-4">
              <BarChart3 className="size-3.5" /> Workflow Clarity
            </div>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground via-foreground to-foreground/80">
              Three simple steps to clarity
            </h2>
            <p className="mt-4 text-muted-foreground text-sm sm:text-base max-w-xl mx-auto font-medium">
              No complicated setups or spreadsheets. Ledgerly fits into your existing routine
              seamlessly.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-6 max-w-5xl mx-auto relative z-10">
            {[
              {
                step: "01",
                title: "Import or Add",
                desc: "Upload bank CSV or log manually. Duplicates are auto-skipped.",
                icon: FileSpreadsheet,
                badgeClasses: "bg-chart-2/10 text-chart-2 border-chart-2/20",
                glow: "border-chart-2/10 hover:border-chart-2/30",
              },
              {
                step: "02",
                title: "Monitor Budgets",
                desc: "Meters update live. Bars turn amber at 80% and red over limits.",
                icon: Target,
                badgeClasses: "bg-warning/10 text-warning border-warning/20",
                glow: "border-warning/10 hover:border-warning/30",
              },
              {
                step: "03",
                title: "Get AI Insights",
                desc: "Monthly AI summary of spending habits and actionable tips.",
                icon: Sparkles,
                badgeClasses: "bg-primary/10 text-primary border-primary/20",
                glow: "border-primary/10 hover:border-primary/30",
              },
            ].map((item) => (
              <div
                key={item.step}
                className={`group glass-card p-3 sm:p-8 rounded-xl sm:rounded-2xl border transition-all duration-300 relative overflow-hidden flex flex-col justify-between hover:-translate-y-1 shadow-lg ${item.glow}`}
              >
                <div className="absolute top-2 right-3 sm:top-4 sm:right-6 text-2xl sm:text-5xl font-black text-muted-foreground/40 group-hover:text-primary transition-all duration-300 font-mono tracking-tighter select-none">
                  {item.step}
                </div>

                <div className="text-left">
                  <span
                    className={`grid size-8 sm:size-11 place-items-center rounded-lg sm:rounded-xl border mb-3 sm:mb-6 transition-transform group-hover:scale-110 duration-300 ${item.badgeClasses}`}
                  >
                    <item.icon className="size-4 sm:size-5.5" />
                  </span>

                  <h3 className="text-xs sm:text-xl font-bold tracking-tight text-foreground mb-1.5 sm:mb-3">
                    {item.title}
                  </h3>
                  <p className="text-[10px] sm:text-sm text-muted-foreground/80 leading-snug sm:leading-relaxed font-semibold">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ─── AI PLAYGROUND SANDBOX ──────────────────────────────────────── */}
        <section className="py-16 border-t border-white/5 relative">
          <div className="text-center mb-12">
            <div className="w-fit mx-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-bold tracking-wider uppercase mb-3">
              <Sparkles className="size-3.5" /> Interactive Sandbox
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/80">
              See what Ledgerly AI does for you
            </h2>
            <p className="mt-3 text-muted-foreground text-sm max-w-lg mx-auto font-medium">
              Select a category below to see how Ledgerly analyzes your cash flow and generates
              custom financial habits reviews.
            </p>
          </div>

          <div className="max-w-3xl mx-auto glass-card rounded-3xl border border-border/30 overflow-hidden shadow-2xl">
            {/* Tabs Header */}
            <div className="flex border-b border-border/25 bg-background/40 p-2 gap-2">
              {[
                { id: "dining", label: "Dining & Food", shortLabel: "Dining", icon: "🍔" },
                {
                  id: "transport",
                  label: "Ride Shares & Travel",
                  shortLabel: "Travel",
                  icon: "🚗",
                },
                { id: "savings", label: "Net Savings", shortLabel: "Savings", icon: "💰" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setSelectedTab(tab.id)}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-2 sm:px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${selectedTab === tab.id
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-[1.02]"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                    }`}
                >
                  <span>{tab.icon}</span>
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.shortLabel}</span>
                </button>
              ))}
            </div>

            {/* Content Area */}
            <div className="p-6 sm:p-8 min-h-[160px] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
                  <span>Category Status</span>
                  <span>Spend vs Budget</span>
                </div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-lg font-extrabold">
                    {selectedTab === "dining"
                      ? "🍔 Dining & Food"
                      : selectedTab === "transport"
                        ? "🚗 Ride Shares & Travel"
                        : "💰 Net Savings"}
                  </span>
                  <span className="font-extrabold text-primary">
                    {selectedTab === "dining"
                      ? "LKR 42,500 / 30,000"
                      : selectedTab === "transport"
                        ? "LKR 18,000 / 25,000"
                        : "LKR 125,000 Saved"}
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-primary/25 bg-primary/5 p-4 relative overflow-hidden transition-all duration-300">
                <div className="absolute top-0 right-0 w-16 h-16 bg-primary/5 rounded-full blur-xl pointer-events-none" />
                <p className="text-xs font-bold uppercase tracking-widest text-primary flex items-center gap-1.5 mb-2">
                  <Sparkles className="size-3.5 animate-pulse" /> Monthly AI Habit Review
                </p>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed font-semibold transition-all duration-500">
                  {selectedTab === "dining" &&
                    "🍔 You spent 41% over your Dining budget this month. Commuter lunches contributed LKR 12,000. Try packing lunches 3 days a week to save LKR 7,500."}
                  {selectedTab === "transport" &&
                    "🚗 Transport is well managed, finishing 28% under budget. Saved LKR 7,000 this month by choosing carpools. Keep it up!"}
                  {selectedTab === "savings" &&
                    "💰 Your savings rate reached an all-time high of 34% this month. Reinvesting this capital could compound into an extra LKR 48,000 by next year."}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ─── FEATURES ─────────────────────────────────────────────────── */}
        <section id="features" className="py-20 border-t border-white/5">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/80">
              Everything a money app should do
            </h2>
            <p className="mt-3 text-muted-foreground text-sm max-w-xl mx-auto">
              All the tools you need to understand and improve your personal finances — in one
              place.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:gap-6">
            {FEATURES.map((f) => (
              <article
                key={f.title}
                className="glass-card glass-card-hover p-3.5 sm:p-7 rounded-xl sm:rounded-2xl border border-border/30 relative overflow-hidden flex flex-col items-start text-left"
              >
                <div className="absolute top-0 right-0 w-16 h-16 bg-primary/5 rounded-full blur-xl pointer-events-none" />
                <span className="grid size-7 sm:size-10 place-items-center rounded-lg sm:rounded-xl bg-primary/10 text-primary border border-primary/20">
                  <f.icon className="size-3.5 sm:size-5" />
                </span>
                <h3 className="mt-2.5 sm:mt-5 text-xs sm:text-lg font-bold tracking-tight leading-snug">{f.title}</h3>
                <p className="mt-1.5 sm:mt-3 text-[10px] sm:text-sm leading-snug sm:leading-relaxed text-muted-foreground/80 font-semibold">
                  {f.body}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* ─── PRICING ──────────────────────────────────────────────────── */}
        <section id="pricing" className="py-20 border-t border-white/5 relative overflow-hidden">
          {/* Ambient glows */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[60vw] h-64 bg-[radial-gradient(circle,oklch(0.78_0.15_162_/_0.08)_0%,transparent_70%)] blur-3xl pointer-events-none" />

          <div className="text-center mb-14">
            <div className="w-fit mx-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-bold tracking-wider uppercase mb-4">
              <Wallet className="size-3.5" /> Simple Pricing
            </div>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground via-foreground to-foreground/80">
              100% Free & Open Source
            </h2>
            <p className="mt-4 text-muted-foreground text-sm sm:text-base max-w-xl mx-auto font-medium">
              Ledgerly is currently in active public beta. All core features including AI Insights and Bank CSV Import are free to use.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-6 max-w-5xl mx-auto">
            {/* Free — ACTIVE NOW */}
            <div className="glass-card rounded-xl sm:rounded-2xl border border-primary/50 p-3.5 sm:p-6 flex flex-col relative overflow-hidden hover:-translate-y-1 transition-all duration-300 shadow-2xl shadow-primary/15 ring-1 ring-primary/30">
              <div className="absolute top-0 right-0 w-20 h-20 bg-primary/10 rounded-full blur-2xl pointer-events-none" />
              <div className="absolute -top-px left-1/2 -translate-x-1/2 w-full text-center">
                <span className="inline-flex items-center justify-center gap-1 px-2 sm:px-3 py-0.5 sm:py-1 rounded-b-lg bg-primary text-primary-foreground text-[8px] sm:text-[10px] font-black tracking-widest uppercase shadow-lg truncate max-w-[90%]">
                  <Zap className="size-2.5 sm:size-3 shrink-0" /> Live
                </span>
              </div>
              <div className="mb-4 mt-3 text-left">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-[8px] sm:text-[10px] font-bold tracking-widest uppercase">
                  Free
                </span>
                <p className="mt-2 text-2xl sm:text-4xl font-black tracking-tight text-foreground">$0<span className="text-[10px] sm:text-xs font-medium text-muted-foreground ml-0.5">/forever</span></p>
                <p className="mt-1 text-[10px] sm:text-xs text-primary font-bold truncate">Active & full access</p>
              </div>
              <ul className="flex-1 space-y-1.5 sm:space-y-3 mb-4 text-left">
                {[
                  "Unlimited transactions",
                  "Category budgets",
                  "Bank CSV import",
                  "Recurring rules",
                  "6-month trend charts",
                  "Gemini AI reviews",
                ].map((f) => (
                  <li key={f} className="flex items-center gap-1.5 sm:gap-2.5 text-[10px] sm:text-sm font-semibold text-foreground">
                    <Check className="size-3 sm:size-4 shrink-0 text-primary" />
                    <span className="truncate">{f}</span>
                  </li>
                ))}
              </ul>
              <Button asChild className="w-full font-bold hover:scale-[1.02] active:scale-[0.98] transition-all h-8 sm:h-10 text-[10px] sm:text-xs px-1 sm:px-4">
                <Link to="/auth">Get started</Link>
              </Button>
            </div>

            {/* Pro — COMING SOON */}
            <div className="glass-card rounded-xl sm:rounded-2xl border border-border/30 p-3.5 sm:p-6 flex flex-col relative overflow-hidden opacity-90 hover:opacity-100 hover:-translate-y-1 transition-all duration-300 shadow-lg">
              <div className="absolute top-0 right-0 w-16 h-16 bg-chart-2/5 rounded-full blur-2xl pointer-events-none" />
              <div className="mb-4 mt-3 text-left">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-white/10 bg-white/5 text-muted-foreground text-[8px] sm:text-[10px] font-bold tracking-widest uppercase">
                  Pro
                </span>
                <p className="mt-2 text-2xl sm:text-4xl font-black tracking-tight text-foreground/80">$6<span className="text-[10px] sm:text-xs font-medium text-muted-foreground ml-0.5">/mo</span></p>
                <p className="mt-1 text-[10px] sm:text-xs text-muted-foreground font-medium truncate">Advanced insights</p>
              </div>
              <ul className="flex-1 space-y-1.5 sm:space-y-3 mb-4 text-left">
                {[
                  "Everything in Free",
                  "Multi-currency auto",
                  "Unlimited AI reviews",
                  "Export to PDF / Excel",
                  "Priority cloud sync",
                ].map((f) => (
                  <li key={f} className="flex items-center gap-1.5 sm:gap-2.5 text-[10px] sm:text-sm font-semibold text-muted-foreground">
                    <Check className="size-3 sm:size-4 shrink-0 text-muted-foreground/60" />
                    <span className="truncate">{f}</span>
                  </li>
                ))}
              </ul>
              <Button disabled variant="secondary" className="w-full font-bold border border-border/40 text-muted-foreground opacity-50 pointer-events-none cursor-not-allowed h-8 sm:h-10 text-[10px] sm:text-xs px-1 sm:px-4">
                Coming Soon
              </Button>
            </div>

            {/* Team — COMING SOON */}
            <div className="glass-card rounded-xl sm:rounded-2xl border border-border/30 p-3.5 sm:p-6 flex flex-col relative overflow-hidden opacity-90 hover:opacity-100 hover:-translate-y-1 transition-all duration-300 shadow-lg">
              <div className="absolute top-0 right-0 w-16 h-16 bg-chart-5/5 rounded-full blur-2xl pointer-events-none" />
              <div className="mb-4 mt-3 text-left">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-white/10 bg-white/5 text-muted-foreground text-[8px] sm:text-[10px] font-bold tracking-widest uppercase">
                  <Users className="size-2.5 sm:size-3 shrink-0" /> Team
                </span>
                <p className="mt-2 text-2xl sm:text-4xl font-black tracking-tight text-foreground/80">$18<span className="text-[10px] sm:text-xs font-medium text-muted-foreground ml-0.5">/mo</span></p>
                <p className="mt-1 text-[10px] sm:text-xs text-muted-foreground font-medium truncate">Joint budgets</p>
              </div>
              <ul className="flex-1 space-y-1.5 sm:space-y-3 mb-4 text-left">
                {[
                  "Everything in Pro",
                  "Shared family spaces",
                  "Role permissions",
                  "Multi-user limits",
                  "Shared CSV statements",
                ].map((f) => (
                  <li key={f} className="flex items-center gap-1.5 sm:gap-2.5 text-[10px] sm:text-sm font-semibold text-muted-foreground">
                    <Check className="size-3 sm:size-4 shrink-0 text-muted-foreground/60" />
                    <span className="truncate">{f}</span>
                  </li>
                ))}
              </ul>
              <Button disabled variant="secondary" className="w-full font-bold border border-border/40 text-muted-foreground opacity-50 pointer-events-none cursor-not-allowed h-8 sm:h-10 text-[10px] sm:text-xs px-1 sm:px-4">
                Coming Soon
              </Button>
            </div>
          </div>

          <p className="text-center text-xs text-muted-foreground mt-8 font-semibold">
            All features are currently 100% unlocked for all registered users during public beta.
          </p>
        </section>

        {/* ─── ABOUT ────────────────────────────────────────────────────── */}
        <section id="about" className="py-20 border-t border-white/5 relative overflow-hidden">
          <div className="absolute bottom-0 right-0 w-[40vw] h-[40vw] bg-[radial-gradient(circle,oklch(0.72_0.13_232_/_0.07)_0%,transparent_70%)] blur-[100px] pointer-events-none" />

          <div className="grid gap-12 lg:grid-cols-2 items-center max-w-5xl mx-auto">
            {/* Text */}
            <div>
              <div className="w-fit inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-chart-2/30 bg-chart-2/10 text-chart-2 text-xs font-bold tracking-wider uppercase mb-5">
                <Users className="size-3.5" /> About Ledgerly
              </div>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-br from-foreground via-foreground to-foreground/75 leading-tight">
                Built for people who want to understand money, not fight it.
              </h2>
              <p className="mt-5 text-muted-foreground text-sm sm:text-base leading-relaxed font-medium">
                Ledgerly started as a side project by a small team of engineers tired of spreadsheet
                juggling and opaque banking apps. We believed personal finance should give you a
                clear, honest picture — not anxiety.
              </p>
              <p className="mt-4 text-muted-foreground text-sm sm:text-base leading-relaxed font-medium">
                Every feature is designed for one outcome: you finish the month knowing exactly what
                happened to your money and with a concrete plan for next month.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <a
                  href="https://github.com/RasikaPrabath/fullcycle-engineer"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-border/40 bg-white/5 text-sm font-bold text-muted-foreground hover:text-foreground hover:border-border/70 transition-all duration-200"
                >
                  <Github className="size-4" /> View on GitHub
                </a>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-border/40 bg-white/5 text-sm font-bold text-muted-foreground hover:text-foreground hover:border-border/70 transition-all duration-200"
                >
                  <Twitter className="size-4" /> Follow updates
                </a>
              </div>
            </div>

            {/* Stats grid */}
            <div className="grid grid-cols-2 gap-4">
              {[
                { value: "100%", label: "Open source", color: "text-chart-2", border: "border-chart-2/20", bg: "bg-chart-2/5" },
                { value: "6", label: "Core features", color: "text-primary", border: "border-primary/20", bg: "bg-primary/5" },
                { value: "0", label: "Ads or tracking", color: "text-chart-5", border: "border-chart-5/20", bg: "bg-chart-5/5" },
                { value: "MIT", label: "Licensed freely", color: "text-warning", border: "border-warning/20", bg: "bg-warning/5" },
              ].map((s) => (
                <div key={s.label} className={`glass-card rounded-2xl border ${s.border} ${s.bg} p-6 flex flex-col items-start hover:-translate-y-0.5 transition-all duration-200`}>
                  <span className={`text-3xl font-black ${s.color}`}>{s.value}</span>
                  <span className="mt-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── FAQ ──────────────────────────────────────────────────────── */}
        <FaqSection />

        {/* ─── CTA BANNER ───────────────────────────────────────────────── */}
        <section className="py-16">
          <div className="glass-card rounded-3xl border border-primary/20 p-10 sm:p-14 text-center relative overflow-hidden bg-gradient-to-br from-primary/10 via-transparent to-chart-2/10">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,oklch(0.78_0.15_162_/_0.05),transparent_60%)]" />
            <div className="relative z-10">
              <Sparkles className="size-8 text-primary mx-auto mb-4 animate-pulse" />
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                Ready to take control?
              </h2>
              <p className="mt-4 text-muted-foreground max-w-lg mx-auto">
                Join thousands who've already stopped wondering where their money went.
              </p>
              <div className="mt-8 inline-flex flex-col items-center">
                <Button
                  asChild
                  size="lg"
                  className="rounded-full bg-gradient-to-r from-primary via-emerald-400 to-chart-2 text-primary-foreground font-black text-sm sm:text-base px-8 sm:px-10 h-13 sm:h-14 shadow-[0_0_35px_rgba(34,211,238,0.3)] hover:shadow-[0_0_45px_rgba(52,211,153,0.5)] hover:scale-[1.04] active:scale-[0.98] transition-all duration-300 border border-white/20 group relative overflow-hidden"
                >
                  <Link to="/auth" className="flex items-center gap-2.5">
                    <Sparkles className="size-4.5 text-primary-foreground animate-pulse shrink-0" />
                    <span>Start tracking for free</span>
                    <span className="grid size-6 place-items-center rounded-full bg-black/20 group-hover:translate-x-1 transition-transform duration-300">
                      <ArrowRight className="size-3.5 text-white" />
                    </span>
                  </Link>
                </Button>
                <p className="mt-3 text-xs text-muted-foreground font-semibold flex items-center gap-1.5">
                  <ShieldCheck className="size-3.5 text-primary" /> No credit card required · Setup in 30 seconds
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
