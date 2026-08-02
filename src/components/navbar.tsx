import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import {
  Wallet,
  LogIn,
  LogOut,
  UserPlus,
  LayoutDashboard,
  Settings,
  User as UserIcon,
  Menu,
  X,
  ArrowLeftRight,
  Target,
  Repeat,
  Upload,
  Sparkles,
  HelpCircle,
  Info,
  ChevronDown,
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

const NAV_LINKS = [
  { label: "Features", href: "#features", icon: Sparkles },
  { label: "Pricing", href: "#pricing", icon: Wallet },
  { label: "About", href: "#about", icon: Info },
  { label: "FAQ", href: "#faq", icon: HelpCircle },
];

async function getGravatarUrl(email: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(email.trim().toLowerCase());
  const hashBuffer = await crypto.subtle.digest("SHA-256", msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
  return `https://www.gravatar.com/avatar/${hashHex}?d=identicon`;
}

const getStoredUser = (): { user: User | null; avatarUrl: string | null } => {
  if (typeof window === "undefined") return { user: null, avatarUrl: null };
  try {
    const lsKeys = Object.keys(localStorage);
    const authKey = lsKeys.find(
      (k) => (k.startsWith("sb-") && k.endsWith("-auth-token")) || k === "supabase.auth.token"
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

export function Navbar({ isApp = false }: { isApp?: boolean }) {
  const stored = getStoredUser();
  const [user, setUser] = useState<User | null>(stored.user);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(stored.avatarUrl);
  const [loading, setLoading] = useState(stored.user === null);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);

    const updateAvatar = (userVal: User | null) => {
      if (userVal) {
        const metadataUrl = userVal.user_metadata?.["avatar_url"] || userVal.user_metadata?.["picture"];
        if (metadataUrl) {
          setAvatarUrl(metadataUrl);
        } else if (userVal.email) {
          getGravatarUrl(userVal.email).then((url) => setAvatarUrl(url));
        } else {
          setAvatarUrl(null);
        }
      } else {
        setAvatarUrl(null);
      }
    };

    supabase.auth.getSession().then(({ data: { session } }) => {
      const u = session?.user ?? null;
      setUser(u);
      updateAvatar(u);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user ?? null;
      setUser(u);
      updateAvatar(u);
      setLoading(false);
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      subscription.unsubscribe();
    };
  }, []);

  // Close mobile menu on route change or scroll
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <>
      <nav
        className={`sticky top-0 z-50 w-full transition-all duration-300 ${scrolled
          ? "glass-nav border-b border-border/30 shadow-2xl shadow-black/40"
          : "bg-background/20 border-b border-white/5 backdrop-blur-md"
          }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 lg:px-8 py-4">
          {/* Logo */}
          <a href="/" className="flex items-center gap-2.5 group">
            <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-tr from-primary/10 to-primary/30 text-primary border border-primary/30 group-hover:border-primary/60 group-hover:scale-[1.05] transition-all duration-300 shadow-md">
              <Wallet className="size-4" />
            </span>
            <span className="font-black tracking-tight text-lg bg-clip-text text-transparent bg-gradient-to-r from-foreground via-foreground to-primary/80 group-hover:to-primary transition-all duration-300">
              Ledgerly
            </span>
          </a>

          {/* Desktop Nav links (Only shown on Landing page, not inside App) */}
          {!isApp && (
            <div className="flex items-center gap-1 sm:gap-2">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="p-2 sm:px-4 sm:py-2 rounded-lg text-[10px] sm:text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground hover:bg-white/5 transition-all duration-200 flex items-center justify-center gap-1.5"
                  title={link.label}
                >
                  <link.icon className="size-5 sm:hidden" />
                  <span className="hidden sm:inline">{link.label}</span>
                </a>
              ))}
            </div>
          )}

          {/* Right side: Auth CTA + mobile hamburger */}
          <div className="flex items-center gap-2">
            {!loading &&
              (user ? (
                <div className="flex items-center gap-2">
                  {!isApp && (
                    <Link
                      to="/dashboard"
                      className="text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground hover:bg-white/5 px-3 py-2 rounded-lg transition-all duration-200 hidden sm:inline-flex items-center gap-1.5"
                    >
                      <LayoutDashboard className="size-3.5 text-primary" />
                      <span>Dashboard</span>
                    </Link>
                  )}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-card/80 hover:bg-card border border-border/60 hover:border-primary/40 transition-all duration-200 shadow-md group focus:outline-none focus:ring-2 focus:ring-primary/20"
                        title="User Profile & Settings"
                      >
                        <div className="relative size-8 rounded-full overflow-hidden ring-2 ring-primary/40 group-hover:ring-primary/80 transition-all shrink-0">
                          {avatarUrl ? (
                            <img
                              src={avatarUrl}
                              alt={user.email || "Profile"}
                              className="size-full object-cover"
                            />
                          ) : (
                            <div className="size-full bg-primary/20 text-primary flex items-center justify-center font-black text-xs uppercase">
                              {user.email ? user.email.charAt(0) : "U"}
                            </div>
                          )}
                          <span className="absolute bottom-0 right-0 size-2.5 rounded-full bg-emerald-500 ring-2 ring-background animate-pulse" />
                        </div>
                        <div className="flex flex-col text-left pr-0.5">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-extrabold text-foreground leading-none truncate max-w-[120px]">
                              {user.user_metadata?.["display_name"] || user.email?.split("@")[0] || "Account"}
                            </span>
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shrink-0">
                              PRO
                            </span>
                          </div>
                          <span className="text-[10px] text-muted-foreground font-semibold leading-tight truncate max-w-[130px] mt-0.5">
                            {user.email}
                          </span>
                        </div>
                        <ChevronDown className="size-3.5 text-muted-foreground group-hover:text-foreground transition-transform duration-200 group-data-[state=open]:rotate-180" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      className="w-64 mt-2 bg-background/95 backdrop-blur-md border border-border/50 shadow-2xl rounded-2xl p-2 space-y-1"
                    >
                      <DropdownMenuLabel className="font-normal p-2.5 bg-card/60 rounded-xl border border-border/30 mb-1">
                        <div className="flex items-center gap-3">
                          <div className="size-10 rounded-full overflow-hidden ring-2 ring-primary/40 shrink-0">
                            {avatarUrl ? (
                              <img src={avatarUrl} alt="Profile" className="size-full object-cover" />
                            ) : (
                              <div className="size-full bg-primary/20 text-primary flex items-center justify-center font-extrabold text-sm uppercase">
                                {user.email?.charAt(0) || "U"}
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-extrabold text-foreground truncate">
                              {user.user_metadata?.["display_name"] || user.email?.split("@")[0] || "Account Holder"}
                            </p>
                            <p className="text-[11px] text-muted-foreground truncate font-medium">
                              {user.email}
                            </p>
                            <div className="mt-1 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-500/10 text-[9px] font-bold text-emerald-500 border border-emerald-500/20">
                              <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              Active Account
                            </div>
                          </div>
                        </div>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator className="border-t border-border/30 my-1" />
                      {!isApp && (
                        <DropdownMenuItem
                          asChild
                          className="focus:bg-primary/10 focus:text-primary cursor-pointer rounded-xl px-3 py-2 text-xs font-semibold"
                        >
                          <Link to="/dashboard" className="flex items-center w-full">
                            <LayoutDashboard className="mr-2.5 size-4 text-primary" />
                            <span>Dashboard</span>
                          </Link>
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem
                        asChild
                        className="focus:bg-primary/10 focus:text-primary cursor-pointer rounded-xl px-3 py-2 text-xs font-semibold"
                      >
                        <Link to="/transactions" className="flex items-center w-full">
                          <ArrowLeftRight className="mr-2.5 size-4 text-muted-foreground" />
                          <span>Transactions</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        asChild
                        className="focus:bg-primary/10 focus:text-primary cursor-pointer rounded-xl px-3 py-2 text-xs font-semibold"
                      >
                        <Link to="/settings" className="flex items-center w-full">
                          <Settings className="mr-2.5 size-4 text-muted-foreground" />
                          <span>Settings & Profile</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="border-t border-border/30 my-1" />
                      <DropdownMenuItem
                        onClick={() => supabase.auth.signOut()}
                        className="focus:bg-destructive/10 focus:text-destructive text-destructive cursor-pointer rounded-xl px-3 py-2 text-xs font-bold"
                      >
                        <LogOut className="mr-2.5 size-4" />
                        <span>Sign out</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Button
                    asChild
                    size="sm"
                    className="hover:scale-[1.02] active:scale-[0.98] transition-all bg-primary hover:bg-primary/95 text-primary-foreground font-bold hidden sm:inline-flex"
                  >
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
                    <DropdownMenuContent
                      align="end"
                      className="w-48 mt-2 bg-background border border-border/40 shadow-xl rounded-xl"
                    >
                      <DropdownMenuLabel className="font-semibold text-muted-foreground text-xs uppercase tracking-wider">
                        Welcome to Ledgerly
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator className="border-t border-border/30" />
                      <DropdownMenuItem
                        asChild
                        className="focus:bg-white/5 cursor-pointer rounded-lg"
                      >
                        <Link
                          to="/auth"
                          search={{ mode: "signin" }}
                          className="flex items-center w-full"
                        >
                          <LogIn className="mr-2 size-4 text-muted-foreground" />
                          <span>Sign in</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        asChild
                        className="focus:bg-white/5 cursor-pointer rounded-lg"
                      >
                        <Link to="/auth" className="flex items-center w-full">
                          <UserPlus className="mr-2 size-4 text-muted-foreground" />
                          <span>Get started</span>
                        </Link>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ))}
          </div>
        </div>
      </nav>
    </>
  );
}
