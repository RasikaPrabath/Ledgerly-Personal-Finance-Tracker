import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import {
  ArrowRight,
  BarChart3,
  FileSpreadsheet,
  Github,
  Globe,
  Repeat,
  ShieldCheck,
  Sparkles,
  Target,
  Twitter,
  Wallet,
  User as UserIcon,
  LogIn,
  LogOut,
  UserPlus,
  LayoutDashboard,
  Settings,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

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
      (k) =>
        (k.startsWith("sb-") && k.endsWith("-auth-token")) ||
        k === "supabase.auth.token",
    );
  } catch {
    return false;
  }
};

function Landing() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(checkSessionExists());
  const [scrolled, setScrolled] = useState(false);
  const [selectedTab, setSelectedTab] = useState("dining");

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data: { session } }) => {
        if (session?.user) {
          router.navigate({ to: "/dashboard" });
        } else {
          setUser(null);
          setLoading(false);
        }
      })
      .catch(() => setLoading(false));

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        router.navigate({ to: "/dashboard" });
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [router]);

  if (loading) {
    return null;
  }

  return (
    <div className="min-h-screen grid-noise overflow-x-hidden relative bg-[oklch(0.12_0.02_250)]">
      {/* ─── Premium Ambient Glowing Blobs ──────────────────────────────── */}
      <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-[radial-gradient(circle,oklch(0.78_0.15_162_/_0.15)_0%,transparent_70%)] rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-[15%] right-[-15%] w-[45vw] h-[45vw] bg-[radial-gradient(circle,oklch(0.72_0.13_232_/_0.12)_0%,transparent_70%)] rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-[40%] left-[20%] w-[35vw] h-[35vw] bg-[radial-gradient(circle,oklch(0.7_0.17_340_/_0.08)_0%,transparent_70%)] rounded-full blur-[130px] pointer-events-none" />

      {/* ─── NAVBAR ─────────────────────────────────────────────────────── */}
      <nav
        className={`sticky top-0 z-50 w-full transition-all duration-300 ${scrolled
          ? "glass-nav border-b border-border/30 shadow-2xl shadow-black/40"
          : "bg-background/20 border-b border-white/5 backdrop-blur-md"
          }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 lg:px-8 py-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-tr from-primary/10 to-primary/30 text-primary border border-primary/30 group-hover:border-primary/60 group-hover:scale-[1.05] transition-all duration-300 shadow-md">
              <Wallet className="size-4" />
            </span>
            <span className="font-black tracking-tight text-lg bg-clip-text text-transparent bg-gradient-to-r from-foreground via-foreground to-primary/80 group-hover:to-primary transition-all duration-300">Ledgerly</span>
          </Link>

          {/* Nav links */}
          <div className="hidden md:flex items-center gap-2">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground hover:bg-white/5 transition-all duration-200"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Auth CTA */}
          <div className="flex items-center gap-3">
            {!loading && (
              user ? (
                <div className="flex items-center gap-3">
                  <Link 
                    to="/dashboard" 
                    className="text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground hover:bg-white/5 px-3 py-2 rounded-lg transition-all duration-200 hidden sm:inline-flex"
                  >
                    Dashboard
                  </Link>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button 
                        className="flex items-center justify-center size-9 rounded-xl bg-gradient-to-tr from-primary/10 to-primary/30 text-primary border border-primary/30 hover:border-primary/60 hover:scale-[1.05] transition-all duration-300 shadow-md group focus:outline-none"
                        title="User Profile Menu"
                      >
                        {user.email ? (
                          <span className="text-xs text-primary font-black uppercase">{user.email.charAt(0)}</span>
                        ) : (
                          <UserIcon className="size-4 text-muted-foreground group-hover:text-primary transition-colors" />
                        )}
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56 mt-2 bg-background border border-border/40 shadow-xl rounded-xl">
                      <DropdownMenuLabel className="font-normal">
                        <div className="flex flex-col space-y-1">
                          <p className="text-xs font-medium leading-none text-muted-foreground">Signed in as</p>
                          <p className="text-sm font-semibold leading-none text-foreground truncate">{user.email}</p>
                        </div>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator className="border-t border-border/30" />
                      <DropdownMenuItem asChild className="focus:bg-white/5 cursor-pointer rounded-lg">
                        <Link to="/dashboard" className="flex items-center w-full">
                          <LayoutDashboard className="mr-2 size-4 text-muted-foreground" />
                          <span>Dashboard</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild className="focus:bg-white/5 cursor-pointer rounded-lg">
                        <Link to="/dashboard" className="flex items-center w-full">
                          <Settings className="mr-2 size-4 text-muted-foreground" />
                          <span>Settings</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="border-t border-border/30" />
                      <DropdownMenuItem 
                        onClick={() => supabase.auth.signOut()} 
                        className="focus:bg-destructive/10 focus:text-destructive text-destructive cursor-pointer rounded-lg"
                      >
                        <LogOut className="mr-2 size-4" />
                        <span>Sign out</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Button asChild size="sm" className="hover:scale-[1.02] active:scale-[0.98] transition-all bg-primary hover:bg-primary/95 text-primary-foreground font-bold hidden sm:inline-flex">
                    <Link to="/auth">Get started free</Link>
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button 
                        className="flex items-center justify-center size-9 rounded-xl bg-white/5 border border-white/10 text-muted-foreground hover:text-primary hover:border-primary/30 transition-all duration-300 shadow-md group focus:outline-none"
                        title="Sign In Menu"
                      >
                        <UserIcon className="size-4 text-muted-foreground group-hover:text-primary transition-colors" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48 mt-2 bg-background border border-border/40 shadow-xl rounded-xl">
                      <DropdownMenuLabel className="font-semibold text-muted-foreground text-xs uppercase tracking-wider">
                        Welcome to Ledgerly
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator className="border-t border-border/30" />
                      <DropdownMenuItem asChild className="focus:bg-white/5 cursor-pointer rounded-lg">
                        <Link to="/auth" search={{ mode: "signin" }} className="flex items-center w-full">
                          <LogIn className="mr-2 size-4 text-muted-foreground" />
                          <span>Sign in</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild className="focus:bg-white/5 cursor-pointer rounded-lg">
                        <Link to="/auth" className="flex items-center w-full">
                          <UserPlus className="mr-2 size-4 text-muted-foreground" />
                          <span>Get started</span>
                        </Link>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              )
            )}
          </div>
        </div>
      </nav>

      {/* ─── HERO — FULL SCREEN WIDTH BACKGROUND ─────────────────────────── */}
      <section className="relative min-h-[calc(100vh-64px)] lg:h-[calc(100vh-64px)] shadow-2xl overflow-hidden flex items-center justify-center py-4">

        {/* Floating Rounded Background Image Panel (no stretching/zooming, rounded edges) */}
        <div className="absolute inset-y-0 right-0 w-full lg:w-[47vw] pointer-events-none z-0 overflow-hidden lg:rounded-l-[3rem] lg:border-l lg:border-y lg:border-white/10 lg:my-4">
          <img
            src="https://images.unsplash.com/photo-1573164713714-d95e436ab8d6?w=1600&q=85&auto=format&fit=crop"
            alt="Woman checking financial analytics charts on tablet at clean workspace"
            className="w-full h-full object-cover object-[75%_center]"
          />
        </div>

        {/* Content Boxed for alignment */}
        <div className="mx-auto max-w-7xl px-5 lg:px-8 w-full relative z-10 grid gap-6 lg:grid-cols-12 items-center py-2">

          {/* LEFT — Text & CTA (constrained width to prevent overlapping image panel) */}
          <div className="lg:col-span-6 text-left flex flex-col justify-center lg:max-w-[580px]">
            <div className="w-fit inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-bold tracking-wider uppercase mb-3 shadow-sm shadow-primary/5">
              <Sparkles className="size-3.5 animate-pulse" /> Personal finance tracker
            </div>
            <h1 className="text-4xl font-black leading-tight sm:text-5xl lg:text-6xl tracking-tight bg-clip-text text-transparent bg-gradient-to-br from-white via-foreground to-foreground/75">
              Know exactly <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary via-chart-2 to-chart-5">where your money went.</span>
            </h1>
            <p className="mt-3 text-sm text-muted-foreground leading-relaxed max-w-xl font-medium">
              Log spending in seconds, keep category budgets honest, let recurring bills post themselves, and finish each month with an AI-written review of your habits.
            </p>
            {/* Stats Row inside Hero */}
            <div className="mt-4 grid gap-3 grid-cols-3 max-w-lg">
              {[
                ["6 months", "trend history"],
                ["1 click", "AI reviews"],
                ["0 dupes", "CSV imports"],
              ].map(([stat, label]) => (
                <div key={stat} className="glass-card p-3 rounded-xl border border-border/25 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-8 h-8 bg-primary/5 rounded-full blur-md" />
                  <dt className="text-base sm:text-lg font-extrabold text-primary tabular">{stat}</dt>
                  <dd className="mt-0.5 text-[9px] text-muted-foreground font-bold uppercase tracking-wider leading-tight">{label}</dd>
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              {!loading && (
                user ? (
                  <Button asChild size="lg" className="hover:scale-[1.02] active:scale-[0.98] transition-all font-bold">
                    <Link to="/dashboard">
                      Go to Dashboard <ArrowRight className="ml-1 size-4" />
                    </Link>
                  </Button>
                ) : (
                  <>
                    <Button asChild size="lg" className="hover:scale-[1.02] active:scale-[0.98] transition-all font-bold">
                      <Link to="/auth">
                        Start tracking free <ArrowRight className="ml-1 size-4" />
                      </Link>
                    </Button>
                    <Button asChild size="lg" variant="secondary" className="border border-border/40 hover:bg-secondary/80 hover:scale-[1.02] transition-all">
                      <Link to="/auth" search={{ mode: "signin" }}>
                        I already have an account
                      </Link>
                    </Button>
                  </>
                )
              )}
            </div>
          </div>

          {/* RIGHT — Empty to show the clean background plant/coins visual clearly */}
          <div className="lg:col-span-5 relative w-full hidden lg:block pointer-events-none" />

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
              No complicated setups or spreadsheets. Ledgerly fits into your existing routine seamlessly.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3 max-w-5xl mx-auto relative z-10">
            {[
              {
                step: "01",
                title: "Import or Add",
                desc: "Upload your bank statement CSV file or quickly log transactions manually. Duplicates are auto-skipped.",
                icon: FileSpreadsheet,
                badgeClasses: "bg-chart-2/10 text-chart-2 border-chart-2/20",
                glow: "border-chart-2/10 hover:border-chart-2/30"
              },
              {
                step: "02",
                title: "Monitor Budgets",
                desc: "Your category meters update instantly. Bars turn yellow at 80% and red if limits are exceeded.",
                icon: Target,
                badgeClasses: "bg-warning/10 text-warning border-warning/20",
                glow: "border-warning/10 hover:border-warning/30"
              },
              {
                step: "03",
                title: "Get AI Insights",
                desc: "At the end of the month, receive a plain-language summary of habits and personalized saving tips.",
                icon: Sparkles,
                badgeClasses: "bg-primary/10 text-primary border-primary/20",
                glow: "border-primary/10 hover:border-primary/30"
              }
            ].map(item => (
              <div
                key={item.step}
                className={`group glass-card p-6 sm:p-8 rounded-2xl border transition-all duration-300 relative overflow-hidden flex flex-col justify-between hover:-translate-y-1 shadow-lg ${item.glow}`}
              >
                <div className="absolute top-4 right-6 text-6xl font-black text-white/[0.03] select-none group-hover:text-white/[0.06] transition-colors font-mono">
                  {item.step}
                </div>

                <div>
                  <span className={`grid size-11 place-items-center rounded-xl border mb-6 transition-transform group-hover:scale-110 duration-300 ${item.badgeClasses}`}>
                    <item.icon className="size-5.5" />
                  </span>

                  <h3 className="text-lg sm:text-xl font-bold tracking-tight text-foreground mb-3 flex items-center gap-2">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground/80 leading-relaxed font-semibold">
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
              Select a category below to see how Ledgerly analyzes your cash flow and generates custom financial habits reviews.
            </p>
          </div>

          <div className="max-w-3xl mx-auto glass-card rounded-3xl border border-border/30 overflow-hidden shadow-2xl">
            {/* Tabs Header */}
            <div className="flex border-b border-border/25 bg-background/40 p-2 gap-2 flex-wrap">
              {[
                { id: "dining", label: "Dining & Food", icon: "🍔" },
                { id: "transport", label: "Ride Shares & Travel", icon: "🚗" },
                { id: "savings", label: "Net Savings", icon: "💰" }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setSelectedTab(tab.id)}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${selectedTab === tab.id
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-[1.02]"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                    }`}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.label}</span>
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
                  <span className="text-lg font-extrabold">{selectedTab === "dining" ? "🍔 Dining & Food" : selectedTab === "transport" ? "🚗 Ride Shares & Travel" : "💰 Net Savings"}</span>
                  <span className="font-extrabold text-primary">
                    {selectedTab === "dining" ? "LKR 42,500 / 30,000" : selectedTab === "transport" ? "LKR 18,000 / 25,000" : "LKR 125,000 Saved"}
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-primary/25 bg-primary/5 p-4 relative overflow-hidden transition-all duration-300">
                <div className="absolute top-0 right-0 w-16 h-16 bg-primary/5 rounded-full blur-xl pointer-events-none" />
                <p className="text-xs font-bold uppercase tracking-widest text-primary flex items-center gap-1.5 mb-2">
                  <Sparkles className="size-3.5 animate-pulse" /> Monthly AI Habit Review
                </p>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed font-semibold transition-all duration-500">
                  {selectedTab === "dining" && "🍔 You spent 41% over your Dining budget this month. Commuter lunches contributed LKR 12,000. Try packing lunches 3 days a week to save LKR 7,500."}
                  {selectedTab === "transport" && "🚗 Transport is well managed, finishing 28% under budget. Saved LKR 7,000 this month by choosing carpools. Keep it up!"}
                  {selectedTab === "savings" && "💰 Your savings rate reached an all-time high of 34% this month. Reinvesting this capital could compound into an extra LKR 48,000 by next year."}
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
              All the tools you need to understand and improve your personal finances — in one place.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <article key={f.title} className="glass-card glass-card-hover p-7 rounded-2xl border border-border/30 relative overflow-hidden flex flex-col items-start text-left">
                <div className="absolute top-0 right-0 w-16 h-16 bg-primary/5 rounded-full blur-xl pointer-events-none" />
                <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary border border-primary/20">
                  <f.icon className="size-5" />
                </span>
                <h3 className="mt-5 text-lg font-bold tracking-tight">{f.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground/80 font-medium">{f.body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ─── CTA BANNER ───────────────────────────────────────────────── */}
        <section className="py-16">
          <div className="glass-card rounded-3xl border border-primary/20 p-10 sm:p-14 text-center relative overflow-hidden bg-gradient-to-br from-primary/10 via-transparent to-chart-2/10">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,oklch(0.78_0.15_162_/_0.05),transparent_60%)]" />
            <div className="relative z-10">
              <Sparkles className="size-8 text-primary mx-auto mb-4 animate-pulse" />
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Ready to take control?</h2>
              <p className="mt-4 text-muted-foreground max-w-lg mx-auto">
                Join thousands who've already stopped wondering where their money went.
              </p>
              <Button asChild size="lg" className="mt-8 hover:scale-[1.03] active:scale-[0.98] transition-all px-10">
                <Link to="/auth">Start for free — no card needed <ArrowRight className="ml-2 size-4" /></Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 mt-8 border-t border-border/20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8 py-14">
          {/* Top: Logo + nav columns */}
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
            {/* Brand column */}
            <div className="lg:col-span-2">
              <Link to="/" className="flex items-center gap-2.5 group w-fit">
                <span className="grid size-9 place-items-center rounded-xl bg-primary/15 text-primary border border-primary/20">
                  <Wallet className="size-4" />
                </span>
                <span className="font-extrabold tracking-tight text-lg">Ledgerly</span>
              </Link>
              <p className="mt-4 text-sm text-muted-foreground leading-relaxed max-w-xs">
                Personal finance made readable. Track spending, set budgets, and get AI-powered monthly reviews.
              </p>
              {/* Social icons */}
              <div className="flex items-center gap-3 mt-5">
                {[
                  { icon: Github, href: "#", label: "GitHub" },
                  { icon: Twitter, href: "#", label: "Twitter" },
                  { icon: Globe, href: "#", label: "Website" },
                ].map(({ icon: Icon, href, label }) => (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    className="size-8 grid place-items-center rounded-lg bg-muted/40 text-muted-foreground border border-border/30 hover:text-primary hover:border-primary/30 hover:bg-primary/10 transition-all duration-200"
                  >
                    <Icon className="size-4" />
                  </a>
                ))}
              </div>
            </div>

            {/* Link columns */}
            {Object.entries(FOOTER_LINKS).map(([heading, links]) => (
              <div key={heading}>
                <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">{heading}</h4>
                <ul className="space-y-2.5">
                  {links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200 font-medium"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Bottom bar */}
          <div className="mt-12 pt-6 border-t border-border/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
            <span>© {new Date().getFullYear()} Ledgerly. All rights reserved.</span>
            <div className="flex items-center gap-4">
              <a href="#privacy" className="hover:text-foreground transition-colors">Privacy</a>
              <a href="#terms" className="hover:text-foreground transition-colors">Terms</a>
              <a href="#cookies" className="hover:text-foreground transition-colors">Cookies</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
