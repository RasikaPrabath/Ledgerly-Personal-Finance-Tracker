import { createFileRoute, Outlet, redirect, isRedirect } from "@tanstack/react-router";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

function AuthPendingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background grid-noise text-foreground p-4">
      <div className="flex flex-col items-center gap-3 glass-card px-8 py-6 rounded-2xl border border-border/40 shadow-xl">
        <div className="size-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        <p className="text-xs font-bold text-muted-foreground tracking-wider uppercase">
          Authenticating session…
        </p>
      </div>
    </div>
  );
}

function AuthErrorFallback({ error }: { error: Error }) {
  console.error("[Auth Route Error]", error);

  useEffect(() => {
    if (
      error &&
      error.message &&
      (error.message.includes("Failed to fetch dynamically imported module") ||
        error.message.includes("dynamically imported module"))
    ) {
      const reloadKey = "ledgerly_chunk_reload_attempts";
      try {
        const attempts = parseInt(sessionStorage.getItem(reloadKey) || "0", 10);
        if (attempts < 2) {
          sessionStorage.setItem(reloadKey, (attempts + 1).toString());
          console.warn(
            "Chunk load failure detected. Reloading page automatically...",
            attempts + 1,
          );
          window.location.reload();
        } else {
          console.error("Chunk load failure: Exceeded max reload attempts.");
        }
      } catch (e) {
        window.location.reload();
      }
    } else {
      try {
        sessionStorage.removeItem("ledgerly_chunk_reload_attempts");
      } catch {
        // Ignore
      }
    }
  }, [error]);

  const hasSession = (() => {
    if (typeof window === "undefined") return false;
    try {
      const lsKeys = Object.keys(localStorage);
      return lsKeys.some(
        (k) => (k.startsWith("sb-") && k.endsWith("-auth-token")) || k === "supabase.auth.token",
      );
    } catch {
      return false;
    }
  })();

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
    } catch {
      // Ignore
    }
    window.location.href = "/auth";
  };

  if (hasSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background grid-noise text-foreground p-4">
        <div className="max-w-md w-full glass-card p-8 rounded-2xl border border-border/40 text-center shadow-2xl">
          <h2 className="text-lg font-extrabold text-foreground">Something Went Wrong</h2>
          <p className="text-sm text-muted-foreground mt-2 mb-6 leading-relaxed">
            Ledgerly encountered an error loading your data. This can happen after a system update
            or due to a temporary connection issue.
          </p>
          {error?.message && (
            <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-3 mb-6 text-left overflow-x-auto max-h-32">
              <code className="text-xs font-mono text-destructive">{error.message}</code>
            </div>
          )}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2">
            <button
              onClick={() => {
                window.location.reload();
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center rounded-full bg-[#1c1c1e] dark:bg-white px-5 py-2.5 text-sm font-bold text-white dark:text-[#0c0d0e] transition-all hover:scale-[1.02] active:scale-[0.98] shadow-md cursor-pointer"
            >
              Refresh Page
            </button>
            <button
              onClick={handleSignOut}
              className="w-full sm:w-auto inline-flex items-center justify-center rounded-full border border-input bg-background px-5 py-2.5 text-sm font-bold text-foreground transition-all hover:bg-accent cursor-pointer"
            >
              Sign Out & Reconnect
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background grid-noise text-foreground p-4">
      <div className="max-w-md w-full glass-card p-8 rounded-2xl border border-border/40 text-center shadow-2xl">
        <h2 className="text-lg font-extrabold text-foreground">Session Required</h2>
        <p className="text-sm text-muted-foreground mt-2 mb-6">
          Your sign-in session could not be verified or has expired. Please sign in to access your
          finance ledger.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2">
          <button
            onClick={() => {
              window.location.href = "/auth";
            }}
            className="w-full sm:w-auto inline-flex items-center justify-center rounded-full bg-[#1c1c1e] dark:bg-white px-5 py-2.5 text-sm font-bold text-white dark:text-[#0c0d0e] transition-all hover:scale-[1.02] active:scale-[0.98] shadow-md cursor-pointer"
          >
            Go to Sign In
          </button>
          <button
            onClick={() => {
              window.location.href = "/";
            }}
            className="w-full sm:w-auto inline-flex items-center justify-center rounded-full border border-input bg-background px-5 py-2.5 text-sm font-bold text-foreground transition-all hover:bg-accent cursor-pointer"
          >
            Go Home
          </button>
        </div>
      </div>
    </div>
  );
}

import { categoriesQuery, profileQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    // First attempt: get session from local storage (fast path)
    let sessionUser = null;
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (sessionData.session?.user) {
        sessionUser = sessionData.session.user;
      }
    } catch {
      // Ignore
    }

    if (sessionUser) {
      return { user: sessionUser };
    }

    // Second attempt: retry with delays to handle the race condition where
    // the session token is still being written to localStorage after login/OAuth redirect.
    // This covers both email/password logins (where window.location.href navigates before
    // Supabase fully persists the token) and OAuth flows (hash/code in URL).
    const hash = typeof window !== "undefined" ? window.location.hash : "";
    const search = typeof window !== "undefined" ? window.location.search : "";
    const isOAuthCallback =
      hash.includes("access_token=") ||
      hash.includes("id_token=") ||
      hash.includes("error=") ||
      search.includes("code=");

    // Always retry a few times — not just for OAuth — to fix the post-login blank page race condition
    const maxRetries = isOAuthCallback ? 8 : 4;
    for (let i = 0; i < maxRetries; i++) {
      await new Promise((r) => setTimeout(r, 200));
      try {
        const { data: retrySession } = await supabase.auth.getSession();
        if (retrySession.session?.user) {
          return { user: retrySession.session.user };
        }
      } catch {
        // Ignore
      }
    }

    // Third attempt: use getUser() which makes a network call to verify the token
    try {
      const { data: userData } = await supabase.auth.getUser();
      if (userData?.user) {
        return { user: userData.user };
      }
    } catch (err) {
      if (isRedirect(err)) throw err;
    }

    // Final fallback: try refreshing the session before giving up
    try {
      const { data: refreshData } = await supabase.auth.refreshSession();
      if (refreshData?.session?.user) {
        return { user: refreshData.session.user };
      }
    } catch {
      // Ignore
    }

    throw redirect({ to: "/auth" });
  },
  loader: async ({ context }) => {
    // Non-blocking prefetch of core queries so all authenticated pages render instantly
    context.queryClient.prefetchQuery(profileQuery());
    context.queryClient.prefetchQuery(categoriesQuery());
  },
  pendingComponent: AuthPendingFallback,
  errorComponent: AuthErrorFallback,
  component: () => <Outlet />,
});
