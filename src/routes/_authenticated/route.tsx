import { createFileRoute, Outlet, redirect, Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

function AuthPendingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background grid-noise text-foreground p-4">
      <div className="flex flex-col items-center gap-3 glass-card px-8 py-6 rounded-2xl border border-border/40 shadow-xl">
        <div className="size-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        <p className="text-xs font-bold text-muted-foreground tracking-wider uppercase">Authenticating session…</p>
      </div>
    </div>
  );
}

function AuthErrorFallback({ error }: { error: Error }) {
  console.error("[Auth Route Error]", error);
  return (
    <div className="min-h-screen flex items-center justify-center bg-background grid-noise text-foreground p-4">
      <div className="max-w-md w-full glass-card p-8 rounded-2xl border border-border/40 text-center shadow-2xl">
        <h2 className="text-lg font-extrabold text-foreground">Session Error</h2>
        <p className="text-sm text-muted-foreground mt-2 mb-6">
          Your sign-in session could not be verified. Please sign in again.
        </p>
        <Link
          to="/auth"
          className="inline-flex items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition-all hover:scale-[1.02] active:scale-[0.98] shadow-md"
        >
          Go to Sign In
        </Link>
      </div>
    </div>
  );
}

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    try {
      // 1. Fast local session check
      const { data: sessionData } = await supabase.auth.getSession();
      if (sessionData.session?.user) {
        return { user: sessionData.session.user };
      }

      // 2. Handle OAuth / hash callback briefly if present
      if (typeof window !== "undefined") {
        const hash = window.location.hash;
        const search = window.location.search;
        if (
          hash.includes("access_token=") ||
          hash.includes("id_token=") ||
          hash.includes("error=") ||
          search.includes("code=")
        ) {
          // Brief 300ms pause to let Supabase SDK process token from URL hash
          await new Promise((r) => setTimeout(r, 300));
          const { data: retrySession } = await supabase.auth.getSession();
          if (retrySession.session?.user) {
            return { user: retrySession.session.user };
          }
        }
      }

      // 3. Remote user check fallback
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError || !userData.user) {
        throw redirect({ to: "/auth" });
      }
      return { user: userData.user };
    } catch (err) {
      if (err && typeof err === "object" && "to" in err) {
        throw err; // Re-throw TanStack Router redirect
      }
      console.error("[Auth beforeLoad exception]", err);
      throw redirect({ to: "/auth" });
    }
  },
  pendingComponent: AuthPendingFallback,
  errorComponent: AuthErrorFallback,
  component: () => <Outlet />,
});

