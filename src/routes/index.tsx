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
    <div className="min-h-screen grid-noise">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6">
        <div className="flex items-center gap-2">
          <span className="grid size-9 place-items-center rounded-xl bg-primary/15 text-primary">
            <Wallet className="size-5" />
          </span>
          <span className="font-semibold tracking-tight">Ledgerly</span>
        </div>
        {!loading && (
          user ? (
            <Button asChild size="sm">
              <Link to="/dashboard">Dashboard</Link>
            </Button>
          ) : (
            <Button asChild variant="secondary" size="sm">
              <Link to="/auth">Sign in</Link>
            </Button>
          )
        )}
      </header>

      <main className="mx-auto max-w-6xl px-5">
        <section className="py-14 sm:py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Personal finance tracker
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight sm:text-6xl">
            Know exactly where your money went — before the month ends.
          </h1>
          <p className="mt-5 max-w-2xl text-base text-muted-foreground sm:text-lg">
            Log spending in seconds, keep category budgets honest, let recurring bills post
            themselves, import your bank statement, and finish each month with an AI-written review
            of your habits.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {!loading && (
              user ? (
                <Button asChild size="lg">
                  <Link to="/dashboard">
                    Go to Dashboard <ArrowRight className="ml-1 size-4" />
                  </Link>
                </Button>
              ) : (
                <>
                  <Button asChild size="lg">
                    <Link to="/auth">
                      Start tracking free <ArrowRight className="ml-1 size-4" />
                    </Link>
                  </Button>
                  <Button asChild size="lg" variant="secondary">
                    <Link to="/auth" search={{ mode: "signin" }}>
                      I already have an account
                    </Link>
                  </Button>
                </>
              )
            )}
          </div>

          <dl className="mt-14 grid gap-4 sm:grid-cols-3">
            {[
              ["6 months", "of trend history on every chart"],
              ["1 click", "to generate a monthly AI review"],
              ["0 duplicates", "when you re-import a statement"],
            ].map(([stat, label]) => (
              <div key={stat} className="rounded-2xl border border-border bg-card/60 p-5">
                <dt className="text-2xl font-semibold text-primary tabular">{stat}</dt>
                <dd className="mt-1 text-sm text-muted-foreground">{label}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="pb-20">
          <h2 className="text-2xl font-semibold sm:text-3xl">Everything a money app should do</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <article key={f.title} className="rounded-2xl border border-border bg-card p-6">
                <f.icon className="size-5 text-primary" />
                <h3 className="mt-4 font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-border px-5 py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
          <span>Ledgerly — personal finance tracker</span>
          {!loading && (
            user ? (
              <Link to="/dashboard" className="hover:text-foreground">
                Dashboard
              </Link>
            ) : (
              <Link to="/auth" className="hover:text-foreground">
                Sign in
              </Link>
            )
          )}
        </div>
      </footer>
    </div>
  );
}
