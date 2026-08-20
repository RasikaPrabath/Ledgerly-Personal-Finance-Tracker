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
  Eye,
  EyeOff,
  Lock,
  Shield,
} from "lucide-react";
import { usePrivacyVault } from "@/components/privacy-vault-provider";

function PrivacyQuickControls() {
  const { isPrivacyMode, togglePrivacyMode, isVaultEnabled, hasPin, lockApp } = usePrivacyVault();

  return (
    <div className="flex items-center gap-1.5 bg-white/5 border border-white/10 rounded-full p-1 shadow-sm">
      <Button
        variant="ghost"
        size="icon"
        onClick={togglePrivacyMode}
        title={isPrivacyMode ? "Show Financial Amounts" : "Hide Financial Amounts (Privacy Mode)"}
        className="size-8 rounded-full hover:bg-white/10 text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
      >
        {isPrivacyMode ? <EyeOff className="size-4 text-amber-400" /> : <Eye className="size-4" />}
      </Button>

      {isVaultEnabled && hasPin && (
        <Button
          variant="ghost"
          size="icon"
          onClick={lockApp}
          title="Lock Privacy Vault"
          className="size-8 rounded-full hover:bg-destructive/20 text-muted-foreground hover:text-destructive cursor-pointer transition-colors"
        >
          <Lock className="size-4" />
        </Button>
      )}
    </div>
  );
}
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
  onFabClick,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  onFabClick?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { data: profile } = useQuery(profileQuery());
  const stored = getStoredUser();
  const [avatarUrl, setAvatarUrl] = useState<string | null>(stored.avatarUrl);
  const [showScrollTop, setShowScrollTop] = useState(false);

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

  // Scroll-to-top visibility
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  async function signOut() {
    await supabase.auth.signOut();
    router.navigate({ to: "/auth" });
  }

  return (
    <div className="dark min-h-screen flex flex-col bg-[#06070a] text-white font-sans antialiased overflow-x-clip relative">
      {/* Ambient Light Background Glows (Subtle Deep Royal Blue Aura) */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[20%] w-[650px] h-[650px] rounded-full bg-blue-600/[0.03] blur-[200px]" />
        <div className="absolute top-[35%] right-[5%] w-[600px] h-[600px] rounded-full bg-indigo-600/[0.025] blur-[200px]" />
        <div className="absolute bottom-[5%] left-[10%] w-[650px] h-[650px] rounded-full bg-blue-700/[0.03] blur-[200px]" />
      </div>

      <Navbar isApp />

      <div className="flex-1 flex relative">
        {/* Desktop Sidebar — styled to match the dark mockup */}
        <aside
          className={cn(
            "hidden lg:flex relative my-4 ml-4 z-40 w-64 flex-col rounded-3xl p-5 shadow-2xl transition-all shrink-0 self-start",
            "bg-white/[0.04] backdrop-blur-2xl border border-white/10 shadow-2xl",
          )}
        >
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <Wallet className="size-7 text-white shrink-0" />
              <span className="text-sm font-semibold tracking-tight text-foreground">Ledgerly</span>
            </Link>
          </div>

          <nav className="mt-8 flex flex-1 flex-col gap-1 overflow-y-auto">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-all duration-200 hover:bg-white/5 hover:text-foreground"
                activeProps={{
                  className: "bg-white/8 border-l-2 border-white/40 text-foreground font-medium",
                }}
              >
                <item.icon className="size-4" />
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-4 rounded-2xl border border-slate-200/80 dark:border-white/5 bg-slate-50/50 dark:bg-[#0c0d0e]/60 p-3.5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Avatar className="size-10 ring-2 ring-white/20 border border-background">
                  {avatarUrl && (
                    <AvatarImage
                      src={avatarUrl}
                      alt={profile?.display_name ?? "User"}
                      className="object-cover"
                    />
                  )}
                  <AvatarFallback className="text-xs font-bold bg-white/10 text-foreground">
                    {(profile?.display_name ?? "U").substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="absolute bottom-0 right-0 size-2.5 rounded-full bg-emerald-400 ring-2 ring-background animate-pulse" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-extrabold text-foreground">
                  {profile?.display_name ?? "Account Holder"}
                </p>
                <p className="text-[10px] text-muted-foreground font-semibold flex items-center gap-1 mt-0.5">
                  <span className="inline-block size-1.5 rounded-full bg-emerald-400/60" />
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
          <main className="flex-1 px-3.5 pb-24 pt-4 sm:px-6 lg:px-10 lg:pb-12 lg:pt-8 ios-slide-in">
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
              <div className="flex items-center gap-2 w-full xs:w-auto shrink-0 justify-start xs:justify-end">
                <PrivacyQuickControls />
                {actions}
              </div>
            </header>
            {children}
          </main>
        </div>
      </div>

      {/* Mobile Bottom Tab Bar — fixed at bottom */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 h-14 flex items-center justify-between overflow-x-auto no-scrollbar px-1.5 lg:hidden shadow-2xl backdrop-blur-xl bg-[#0a0b0e]/95 border-t border-white/10 text-white safe-area-bottom">
        {MOBILE_NAV.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="flex flex-col items-center justify-center flex-1 min-w-[52px] sm:min-w-[60px] py-0.5 transition-all duration-200 relative group shrink-0"
            activeProps={{ className: "!text-foreground" }}
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute -top-[1px] w-6 h-[2px] bg-foreground rounded-full" />
                )}
                <item.icon
                  className={cn(
                    "size-4 transition-all duration-300",
                    isActive ? "text-foreground scale-110" : "text-muted-foreground",
                  )}
                />
                <span
                  className={cn(
                    "text-[9px] mt-0.5 font-semibold tracking-tight truncate w-full text-center leading-tight transition-colors duration-200 px-0.5",
                    isActive ? "text-foreground font-bold" : "text-muted-foreground",
                  )}
                >
                  {item.label}
                </span>
              </>
            )}
          </Link>
        ))}
      </nav>

      {/* ─── Scroll-to-Top Button ──────────────────────────────────── */}
      <button
        onClick={scrollToTop}
        className={cn(
          "fixed z-50 right-5 bottom-20 lg:bottom-8 size-11 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 cursor-pointer",
          "bg-white dark:bg-white/5 backdrop-blur-md dark:border dark:border-white/10 text-[#0c0d0e] dark:text-white hover:bg-slate-200 dark:hover:bg-white/10 hover:scale-110 active:scale-95",
          "shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.4)]",
          showScrollTop
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-4 pointer-events-none",
        )}
        title="Scroll to top"
        aria-label="Scroll to top"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-5"
        >
          <path d="M18 15l-6-6-6 6" />
        </svg>
      </button>
    </div>
  );
}
