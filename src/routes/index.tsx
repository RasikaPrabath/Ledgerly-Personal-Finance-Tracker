import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import {
  ArrowRight,
  BarChart3,
  FileSpreadsheet,
  Repeat,
  Sparkles,
  Target,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";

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
    icon: Wallet,
    title: "Private by default",
    body: "Every record is locked to your account with database-level access rules.",
  },
];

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

    const keys = Object.keys(window.localStorage);
    const authKey = keys.find(k => k.startsWith("sb-") && k.endsWith("-auth-token"));
    if (!authKey) return false;
    const data = JSON.parse(window.localStorage.getItem(authKey) || "{}");
    return !!data?.access_token;
  } catch {
    return false;
  }
};

function Landing() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(() => checkSessionExists());
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        router.navigate({ to: "/dashboard" });
      } else {
        setUser(null);
        setLoading(false);
      }
    });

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
    <div className="min-h-screen grid-noise overflow-x-hidden no-scrollbar relative">
      {/* Decorative Orbs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute top-2/3 right-1/4 w-[400px] h-[400px] bg-chart-2/5 rounded-full blur-[100px] pointer-events-none" />

      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6 relative z-10">
        <div className="flex items-center gap-2">
          <span className="grid size-10 place-items-center rounded-xl bg-primary/15 text-primary text-glow-primary border border-primary/20">
            <Wallet className="size-5" />
          </span>
          <span className="font-bold tracking-tight text-lg">Ledgerly</span>
        </div>
        {!loading && (
          user ? (
            <Button asChild size="sm" className="bg-primary/10 border border-primary/20 text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-300">
              <Link to="/dashboard">Dashboard</Link>
            </Button>
          ) : (
            <Button asChild variant="secondary" size="sm" className="border border-border/40 hover:bg-secondary transition-all">
              <Link to="/auth">Sign in</Link>
            </Button>
          )
        )}
      </header>

      <main className="mx-auto max-w-6xl px-5 relative z-10">
        <section className="py-16 sm:py-24 text-center sm:text-left relative">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-primary/25 bg-primary/10 text-primary text-xs font-semibold tracking-wider uppercase mb-6 text-glow-primary">
            <Sparkles className="size-3.5 animate-pulse" /> Personal finance tracker
          </div>
          <h1 className="max-w-4xl text-4xl font-extrabold leading-tight sm:text-6xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground via-foreground/90 to-foreground/75">
            Know exactly where your money went — before the month ends.
          </h1>
          <p className="mt-6 max-w-2xl text-base text-muted-foreground sm:text-lg leading-relaxed">
            Log spending in seconds, keep category budgets honest, let recurring bills post
            themselves, import your bank statement, and finish each month with an AI-written review
            of your habits.
          </p>
          <div className="mt-10 flex flex-wrap justify-center sm:justify-start gap-4">
            {!loading && (
              user ? (
                <Button asChild size="lg" className="shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all">
                  <Link to="/dashboard">
                    Go to Dashboard <ArrowRight className="ml-1 size-4" />
                  </Link>
                </Button>
              ) : (
                <>
                  <Button asChild size="lg" className="shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all">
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

          {/* Glowing Mockup console preview */}
          <div className="mt-16 glass-card p-5 sm:p-7 rounded-3xl border border-border/40 relative overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.3)] max-w-4xl mx-auto float-slow">
            <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 via-transparent to-chart-2/5" />
            <div className="flex items-center justify-between border-b border-border/10 pb-4 mb-5">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-destructive/60" />
                <span className="w-3 h-3 rounded-full bg-warning/60" />
                <span className="w-3 h-3 rounded-full bg-primary/60" />
              </div>
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">ledger console preview</span>
              <div className="w-6" />
            </div>
            <div className="grid gap-4 sm:grid-cols-3 text-left">
              <div className="p-4 rounded-2xl bg-background/50 border border-border/10 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-12 h-12 bg-primary/5 rounded-full blur-md" />
                <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Total Income</p>
                <p className="text-2xl font-bold text-primary mt-2 text-glow-positive">LKR 450,000</p>
                <div className="h-1.5 w-16 bg-primary/10 rounded-full mt-2 overflow-hidden">
                  <div className="h-full bg-primary w-2/3 rounded-full" />
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-background/50 border border-border/10 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-12 h-12 bg-destructive/5 rounded-full blur-md" />
                <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Total Expenses</p>
                <p className="text-2xl font-bold text-destructive mt-2 text-glow-negative">LKR 124,500</p>
                <div className="h-1.5 w-16 bg-destructive/10 rounded-full mt-2 overflow-hidden">
                  <div className="h-full bg-destructive w-1/3 rounded-full" />
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-background/50 border border-border/10 shadow-sm sm:col-span-1">
                <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider flex items-center gap-1"><Sparkles className="size-3 text-primary animate-pulse" /> AI Habits Review</p>
                <p className="text-xs text-muted-foreground mt-2 leading-relaxed font-medium">
                  "You spent <span className="text-primary font-semibold">12% less</span> on food services this month. Trend indicates savings of LKR 8,400 next month."
                </p>
              </div>
            </div>
          </div>

          <dl className="mt-20 grid gap-4 sm:grid-cols-3">
            {[
              ["6 months", "of trend history on every chart"],
              ["1 click", "to generate a monthly AI review"],
              ["0 duplicates", "when you re-import a statement"],
            ].map(([stat, label]) => (
              <div key={stat} className="glass-card glass-card-hover p-6 rounded-2xl border border-border/30 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-16 h-16 bg-primary/5 rounded-full blur-xl pointer-events-none" />
                <dt className="text-3xl font-extrabold text-primary tabular text-glow-primary">{stat}</dt>
                <dd className="mt-2 text-sm text-muted-foreground/90 font-medium">{label}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="py-20">
          <h2 className="text-3xl font-bold tracking-tight text-center bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/80">Everything a money app should do</h2>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <article key={f.title} className="glass-card glass-card-hover p-7 rounded-2xl border border-border/30 relative overflow-hidden flex flex-col items-start text-left">
                <div className="absolute top-0 right-0 w-16 h-16 bg-primary/5 rounded-full blur-xl pointer-events-none" />
                <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary border border-primary/20 text-glow-primary">
                  <f.icon className="size-5" />
                </span>
                <h3 className="mt-5 text-lg font-bold tracking-tight">{f.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground/80 font-medium">{f.body}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-border/20 px-5 py-10 relative z-10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground">
          <span className="font-medium">Ledgerly — personal finance tracker</span>
          {!loading && (
            user ? (
              <Link to="/dashboard" className="hover:text-foreground font-semibold hover:text-glow-primary transition-colors">
                Dashboard
              </Link>
            ) : (
              <Link to="/auth" className="hover:text-foreground font-semibold hover:text-glow-primary transition-colors">
                Sign in
              </Link>
            )
          )}
        </div>
      </footer>
    </div>
  );
}
