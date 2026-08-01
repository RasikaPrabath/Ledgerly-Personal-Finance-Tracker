import { Link, useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect, type ReactNode } from "react";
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
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { profileQuery } from "@/lib/queries";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: PieChart },
  { to: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { to: "/budgets", label: "Budgets", icon: Target },
  { to: "/recurring", label: "Recurring", icon: Repeat },
  { to: "/import", label: "Import CSV", icon: Upload },
  { to: "/insights", label: "AI insights", icon: Sparkles },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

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
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      const user = session?.user;
      const url = user?.user_metadata?.['avatar_url'] || user?.user_metadata?.['picture'] || null;
      setAvatarUrl(url);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user;
      const url = user?.user_metadata?.['avatar_url'] || user?.user_metadata?.['picture'] || null;
      setAvatarUrl(url);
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
    <div className="min-h-screen bg-background grid-noise lg:flex">
      {/* Desktop Floating Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex fixed inset-y-0 left-0 z-40 w-64 flex-col m-4 h-[calc(100vh-2rem)] rounded-2xl border border-border/40 bg-sidebar/55 backdrop-blur-xl p-4 shadow-xl transition-all"
        )}
      >
        <div className="flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-xl bg-primary/15 text-primary text-glow-primary">
              <Wallet className="size-5" />
            </span>
            <span className="text-sm font-semibold tracking-tight text-glow-primary">Ledgerly</span>
          </Link>
        </div>

        <nav className="mt-8 flex flex-1 flex-col gap-1 overflow-y-auto">
          {NAV.map((item) => (
             <Link
              key={item.to}
              to={item.to}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-all duration-200 hover:bg-sidebar-accent/50 hover:text-foreground"
              activeProps={{ className: "bg-sidebar-accent/70 border-l-2 border-primary text-foreground font-medium" }}
            >
              <item.icon className="size-4" />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="mt-4 rounded-xl border border-border/40 bg-card/45 backdrop-blur-md p-3">
          <div className="flex items-center gap-3">
            <Avatar className="size-9 border border-border/50">
              {avatarUrl && <AvatarImage src={avatarUrl} alt={profile?.display_name ?? "User"} />}
              <AvatarFallback className="text-xs font-semibold bg-primary/10 text-primary">
                {(profile?.display_name ?? "U").substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{profile?.display_name ?? "Your account"}</p>
              <p className="text-xs text-muted-foreground">{profile?.currency ?? "LKR"}</p>
            </div>
          </div>
          <Button variant="secondary" size="sm" className="mt-3 w-full bg-secondary/50 hover:bg-secondary border border-border/40 transition-colors" onClick={signOut}>
            Sign out
          </Button>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex flex-col flex-1 min-w-0">
        {/* Mobile Sticky Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border/10 bg-background/55 backdrop-blur-md px-4 py-3 lg:hidden">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-primary/15 text-primary">
              <Wallet className="size-4" />
            </span>
            <span className="text-xs font-semibold tracking-tight">Ledgerly</span>
          </div>
          
          <div className="flex items-center gap-3">
            <Avatar className="size-7 border border-border/50">
              {avatarUrl && <AvatarImage src={avatarUrl} alt={profile?.display_name ?? "User"} />}
              <AvatarFallback className="text-[10px] font-semibold bg-primary/10 text-primary">
                {(profile?.display_name ?? "U").substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <button
              onClick={signOut}
              className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Sign out
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 px-4 pb-28 pt-5 sm:px-6 lg:px-10 lg:py-8 lg:ml-64 ios-slide-in">
          <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/80">{title}</h1>
              {description && (
                <p className="mt-1 max-w-2xl text-xs sm:text-sm text-muted-foreground">{description}</p>
              )}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </header>
          {children}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 h-16 glass-nav flex items-center justify-around px-2 pb-safe-bottom lg:hidden shadow-[0_-8px_24px_rgba(0,0,0,0.15)]">
        {NAV.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="flex flex-col items-center justify-center flex-1 py-1 text-muted-foreground transition-colors duration-200"
            activeProps={{ className: "text-primary text-glow-primary font-medium" }}
          >
            <item.icon className="size-5" />
            <span className="text-[9px] mt-1 font-medium tracking-tight truncate max-w-[64px]">
              {item.label === "Import CSV" ? "Import" : item.label === "AI insights" ? "Insights" : item.label}
            </span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
