import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { supabase } from "@/integrations/supabase/client";
import { Toaster } from "@/components/ui/sonner";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error }: { error: Error; reset: () => void }) {
  console.error("[Root Error Component]", error);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background grid-noise text-foreground p-4">
      <div className="max-w-md w-full glass-card p-8 rounded-2xl border border-border/40 text-center shadow-2xl">
        <h1 className="text-xl font-extrabold tracking-tight text-foreground">
          Page Couldn't Load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground font-medium">
          Something went wrong loading this view. You can refresh or navigate directly below.
        </p>
        <div className="mt-6 flex flex-col sm:flex-row flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              window.location.reload();
            }}
            className="inline-flex items-center justify-center rounded-full bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground transition-all hover:scale-[1.02] active:scale-[0.98] shadow-md cursor-pointer"
          >
            Refresh Page
          </button>
          <button
            onClick={() => {
              window.location.href = window.location.origin + "/auth";
            }}
            className="inline-flex items-center justify-center rounded-full border border-input bg-background px-4 py-2.5 text-xs font-bold text-foreground transition-all hover:bg-accent cursor-pointer"
          >
            Sign In
          </button>
          <button
            onClick={() => {
              window.location.href = window.location.origin + "/";
            }}
            className="inline-flex items-center justify-center rounded-full border border-input bg-background px-4 py-2.5 text-xs font-bold text-foreground transition-all hover:bg-accent cursor-pointer"
          >
            Go Home
          </button>
        </div>
      </div>
    </div>
  );
}

function RootPendingComponent() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background grid-noise text-foreground p-4">
      <div className="flex flex-col items-center gap-3">
        <div className="size-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        <p className="text-xs font-bold text-muted-foreground tracking-wider uppercase">
          Loading Ledgerly…
        </p>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover",
      },
      { title: "Ledgerly — Personal Finance Tracker" },
      {
        name: "description",
        content:
          "Track spending, set category budgets, import bank CSVs and get an AI-written monthly money review.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "theme-color", content: "#07080f" },
      { name: "theme-color", media: "(prefers-color-scheme: dark)", content: "#07080f" },
      { name: "theme-color", media: "(prefers-color-scheme: light)", content: "#07080f" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-title", content: "Ledgerly" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400&family=Outfit:wght@300;400;500;600;700&family=Inter:ital,wght@0,300;0,400;0,500;0,600;1,400&display=swap",
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  pendingComponent: RootPendingComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover"
        />
        <meta name="theme-color" content="#07080f" />
        <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#07080f" />
        <meta name="theme-color" media="(prefers-color-scheme: light)" content="#07080f" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var stored = localStorage.getItem('theme_guest');
                  var isDark = stored !== 'light';
                  if (isDark) document.documentElement.classList.add('dark');
                  else document.documentElement.classList.remove('dark');
                } catch (e) {}
              })();
            `,
          }}
        />
        <HeadContent />
      </head>
      <body className="overflow-x-hidden text-foreground bg-background">
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function AuthSync() {
  const router = useRouter();
  const { queryClient } = Route.useRouteContext();

  useEffect(() => {
    let lastUserId: string | null | undefined = undefined;

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      const currentUserId = session?.user?.id ?? null;

      if (lastUserId === undefined) {
        lastUserId = currentUserId;
        if (
          currentUserId &&
          typeof window !== "undefined" &&
          window.location.pathname === "/auth"
        ) {
          window.location.href = "/dashboard";
        }
        return;
      }

      if (currentUserId === lastUserId && event !== "SIGNED_OUT") {
        return;
      }

      lastUserId = currentUserId;

      if (event === "SIGNED_OUT" || !currentUserId) {
        queryClient.clear();
        if (
          typeof window !== "undefined" &&
          !window.location.pathname.startsWith("/auth") &&
          window.location.pathname !== "/"
        ) {
          window.location.href = "/auth";
        }
        return;
      }

      if (event === "SIGNED_IN" || event === "USER_UPDATED") {
        queryClient.invalidateQueries();
        if (typeof window !== "undefined" && window.location.pathname === "/auth") {
          window.location.href = "/dashboard";
          return;
        }
        setTimeout(() => {
          router.invalidate();
        }, 0);
      }
    });
    return () => data.subscription.unsubscribe();
  }, [router, queryClient]);

  return null;
}

import { PrivacyVaultProvider } from "@/components/privacy-vault-provider";

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <PrivacyVaultProvider>
        <AuthSync />
        {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
        <Outlet />
        <Toaster position="top-right" richColors />
      </PrivacyVaultProvider>
    </QueryClientProvider>
  );
}
