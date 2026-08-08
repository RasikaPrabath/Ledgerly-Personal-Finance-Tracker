import { Link, useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import {
  ArrowLeftRight,
  Menu,
  PieChart,
  Repeat,
  Settings,
  Sparkles,
  Target,
  Upload,
  Wallet,
  X,
  LogOut,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { profileQuery } from "@/lib/queries";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: PieChart },
  { to: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { to: "/budgets", label: "Budgets", icon: Target },
  { to: "/recurring", label: "Recurring", icon: Repeat },
  { to: "/import", label: "Import CSV", icon: Upload },
  { to: "/insights", label: "AI insights", icon: Sparkles },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

const MOBILE_NAV = [
  { to: "/dashboard", label: "Dashboard", icon: PieChart },
  { to: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { to: "/budgets", label: "Budgets", icon: Target },
  { to: "/recurring", label: "Recurring", icon: Repeat },
  { to: "/import", label: "Import CSV", icon: Upload },
  { to: "/insights", label: "AI insights", icon: Sparkles },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

async function getGravatarUrl(email: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(email.trim().toLowerCase());
  const hashBuffer = await crypto.subtle.digest("SHA-256", msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  return `https://www.gravatar.com/avatar/${hashHex}?d=identicon`;
}

const getStoredUser = (): { user: User | null; avatarUrl: string | null } => {
  if (typeof window === "undefined") return { user: null, avatarUrl: null };
  try {
    const lsKeys = Object.keys(localStorage);
    const authKey = lsKeys.find(
      (k) => (k.startsWith("sb-") && k.endsWith("-auth-token")) || k === "supabase.auth.token",
    );
    if (!authKey) return { user: null, avatarUrl: null };

    const rawData = localStorage.getItem(authKey);
    if (!rawData) return { user: null, avatarUrl: null };

    const parsed = JSON.parse(rawData);
    const user = parsed.user || parsed.currentSession?.user || null;
    if (!user) return { user: null, avatarUrl: null };

    const avatarUrl = user.user_metadata?.["avatar_url"] || user.user_metadata?.["picture"] || null;
    return { user, avatarUrl };
  } catch {
    return { user: null, avatarUrl: null };
  }
};

export function AppShell({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { data: profile } = useQuery(profileQuery());
  const stored = getStoredUser();
  const [avatarUrl, setAvatarUrl] = useState<string | null>(stored.avatarUrl);

  useEffect(() => {
    const updateAvatar = (userVal: any) => {
      if (userVal) {
        const url =
          userVal.user_metadata?.["avatar_url"] || userVal.user_metadata?.["picture"] || null;
        if (url) {
          setAvatarUrl(url);
        } else if (userVal.email) {
          getGravatarUrl(userVal.email).then((gUrl) => setAvatarUrl(gUrl));
        } else {
          setAvatarUrl(null);
        }
      } else {
        setAvatarUrl(null);
      }
    };

    supabase.auth.getSession().then(({ data: { session } }) => {
      updateAvatar(session?.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      updateAvatar(session?.user ?? null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  async function signOut() {
    await supabase.auth.signOut();
    router.navigate({ to: "/auth" });
  }

  return (
    <div className="min-h-screen flex flex-col grid-noise bg-background relative overflow-hidden">
      {/* iOS Glassmorphism Prism Ambient Orbs */}
      <div className="fixed top-24 left-1/4 size-[480px] bg-emerald-500/10 rounded-full blur-[140px] pointer-events-none z-0 dark:bg-[#00d09c]/12 animate-pulse" />
      <div className="fixed bottom-20 right-1/4 size-[450px] bg-purple-500/10 rounded-full blur-[140px] pointer-events-none z-0 dark:bg-[#9d8ec4]/10" />
      <div className="fixed top-1/2 right-10 size-[320px] bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none z-0 dark:bg-[#00e5ff]/10" />

      <Navbar isApp />

      <div className="flex-1 flex relative">
        {/* Desktop Floating Sidebar */}
        <aside
          className={cn(
            "hidden lg:flex fixed top-[88px] bottom-4 left-4 z-40 w-64 flex-col rounded-2xl border border-border/40 bg-sidebar/55 backdrop-blur-xl p-4 shadow-xl transition-all",
          )}
          style={{ height: "calc(100vh - 110px)" }}
        >
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <span className="grid size-9 place-items-center rounded-xl bg-primary/15 text-primary">
                <Wallet className="size-5" />
              </span>
              <span className="text-sm font-semibold tracking-tight">Ledgerly</span>
            </Link>
          </div>

          <nav className="mt-8 flex flex-1 flex-col gap-1 overflow-y-auto">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-all duration-200 hover:bg-sidebar-accent/50 hover:text-foreground"
                activeProps={{
                  className:
                    "bg-sidebar-accent/70 border-l-2 border-primary text-foreground font-medium",
                }}
              >
                <item.icon className="size-4" />
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-4 rounded-2xl border border-border/50 bg-card/60 backdrop-blur-md p-3.5 shadow-md">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Avatar className="size-10 ring-2 ring-primary/40 border border-background">
                  {avatarUrl && (
                    <AvatarImage
                      src={avatarUrl}
                      alt={profile?.display_name ?? "User"}
                      className="object-cover"
                    />
                  )}
                  <AvatarFallback className="text-xs font-bold bg-primary/20 text-primary">
                    {(profile?.display_name ?? "U").substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="absolute bottom-0 right-0 size-2.5 rounded-full bg-emerald-500 ring-2 ring-background animate-pulse" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-extrabold text-foreground">
                  {profile?.display_name ?? "Account Holder"}
                </p>
                <p className="text-[10px] text-muted-foreground font-semibold flex items-center gap-1 mt-0.5">
                  <span className="inline-block size-1.5 rounded-full bg-primary/60" />
                  {profile?.currency ?? "LKR"} Ledger
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="mt-3 w-full bg-background/50 hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 border border-border/50 text-xs font-bold transition-all duration-200 gap-1.5"
              onClick={signOut}
            >
              <LogOut className="size-3.5" />
              Sign out
            </Button>
          </div>
        </aside>

        {/* Main Container */}
        <div className="flex flex-col flex-1 min-w-0">
          {/* Main Content Area */}
          <main className="flex-1 px-3.5 pb-28 pt-4 sm:px-6 lg:px-10 lg:py-8 lg:ml-72 ios-slide-in">
            <header className="mb-6 flex flex-col xs:flex-row items-start xs:items-center justify-between gap-3 sm:gap-4">
              <div className="min-w-0">
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/80">
                  {title}
                </h1>
                {description && (
                  <p className="mt-1 max-w-2xl text-xs sm:text-sm text-muted-foreground font-medium">
                    {description}
                  </p>
                )}
              </div>
              {actions && (
                <div className="flex items-center gap-2 w-full xs:w-auto shrink-0 justify-start xs:justify-end">
                  {actions}
                </div>
              )}
            </header>
            {children}
          </main>
        </div>
      </div>

      {/* Global Footer */}
      <div className="lg:ml-72">
        <Footer />
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 h-16 glass-nav flex items-center justify-around px-1 pb-safe-bottom lg:hidden shadow-[0_-8px_24px_rgba(0,0,0,0.3)] border-t border-border/50">
        {MOBILE_NAV.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="flex flex-col items-center justify-center flex-1 min-w-0 py-1 text-muted-foreground transition-all duration-200 hover:text-foreground relative group"
            activeProps={{ className: "text-primary font-bold" }}
          >
            {({ isActive }) => (
              <>
                <item.icon
                  className={cn(
                    "size-5 transition-transform duration-200",
                    isActive && "scale-110",
                  )}
                />
                <span className="text-[10px] mt-0.5 font-semibold tracking-tight truncate max-w-[58px] text-center leading-tight">
                  {item.label === "AI insights"
                    ? "Insights"
                    : item.label === "Transactions"
                      ? "Trans."
                      : item.label === "Import CSV"
                        ? "Import"
                        : item.label}
                </span>
                {isActive && (
                  <span className="absolute top-0 w-8 h-[2px] bg-primary rounded-full shadow-[0_0_8px_var(--primary)]" />
                )}
              </>
            )}
          </Link>
        ))}
      </nav>
    </div>
  );
}
