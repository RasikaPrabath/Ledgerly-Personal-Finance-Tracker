import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState, useRef } from "react";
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
  ChevronDown,
  Sparkles,
  ArrowLeftRight,
  Menu,
  X,
  Info,
  HelpCircle,
  Sun,
  Moon,
  Search,
  ShieldCheck,
  Zap,
  BarChart3,
  Target,
  Repeat,
  FileSpreadsheet,
  ChevronRight,
  Command,
  Globe,
  ArrowRight,
  Calculator,
  Flame,
} from "lucide-react";
import { useTheme } from "@/hooks/use-theme";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const FEATURE_HIGHLIGHTS = [
  {
    icon: BarChart3,
    title: "Smart Analytics",
    desc: "Cashflow trends, category donuts & monthly breakdown charts",
    href: "/#features",
    badge: "Popular",
  },
  {
    icon: Target,
    title: "Category Budgets",
    desc: "Set thresholds per category with real-time overspend alerts",
    href: "/#features",
    badge: "Essential",
  },
  {
    icon: Repeat,
    title: "Recurring Bills",
    desc: "Auto-posted subscriptions, rent and salary items on due dates",
    href: "/#features",
  },
  {
    icon: FileSpreadsheet,
    title: "Bank CSV Import",
    desc: "Map statement columns with instant duplicate prevention",
    href: "/#features",
  },
  {
    icon: Sparkles,
    title: "AI Monthly Review",
    desc: "AI-generated summaries of your spending habits and advice",
    href: "/#features",
    badge: "AI Powered",
  },
  {
    icon: ShieldCheck,
    title: "Bank-Grade Security",
    desc: "Row-level database security with total privacy by default",
    href: "/#features",
  },
];

const TOOLS_HIGHLIGHTS = [
  {
    icon: Calculator,
    title: "Expense Estimator",
    desc: "Calculate projected monthly expenses and savings rate",
    href: "/#calculator",
  },
  {
    icon: Flame,
    title: "Budget Benchmark",
    desc: "Compare your spending ratios against the 50/30/20 rule",
    href: "/#benchmark",
  },
];

const CURRENCIES = [
  { code: "USD", symbol: "$", label: "USD ($)" },
  { code: "EUR", symbol: "€", label: "EUR (€)" },
  { code: "GBP", symbol: "£", label: "GBP (£)" },
  { code: "LKR", symbol: "Rs", label: "LKR (Rs)" },
];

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

export function Navbar({
  isApp = false,
  isLanding = false,
  hideThemeToggle = false,
}: {
  isApp?: boolean;
  isLanding?: boolean;
  hideThemeToggle?: boolean;
}) {
  const stored = getStoredUser();
  const [user, setUser] = useState<User | null>(stored.user);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(stored.avatarUrl);
  const [loading, setLoading] = useState(stored.user === null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currency, setCurrency] = useState("USD");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);

  const mobileMenuRef = useRef<HTMLDivElement | null>(null);
  const mobileToggleRef = useRef<HTMLButtonElement | null>(null);
  const { theme, toggleTheme } = useTheme(user?.id);
  const { location } = useRouterState();
  const isDashboard = location.pathname === '/dashboard';

  useEffect(() => {
    if (!isLanding) return;
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isLanding]);

  useEffect(() => {
    const savedCurr = localStorage.getItem("preferred_currency");
    if (savedCurr) setCurrency(savedCurr);
  }, []);

  const handleCurrencyChange = (c: string) => {
    setCurrency(c);
    localStorage.setItem("preferred_currency", c);
    window.location.reload();
  };

  useEffect(() => {
    const updateAvatar = (userVal: User | null) => {
      if (userVal) {
        const metadataUrl =
          userVal.user_metadata?.["avatar_url"] || userVal.user_metadata?.["picture"];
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
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const onDocPointer = (e: PointerEvent | TouchEvent | MouseEvent) => {
      if (!mobileMenuOpen) return;
      const target = e.target as Node | null;
      if (
        (mobileMenuRef.current && target && mobileMenuRef.current.contains(target)) ||
        (mobileToggleRef.current && target && mobileToggleRef.current.contains(target))
      ) {
        return;
      }
      setMobileMenuOpen(false);
    };

    document.addEventListener("pointerdown", onDocPointer as EventListener);

    return () => {
      document.removeEventListener("pointerdown", onDocPointer as EventListener);
    };
  }, [mobileMenuOpen]);

  // Keyboard shortcut listener for Command/Search Palette (Ctrl+K or Cmd+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const isDark = isApp || isLanding;

  const quickSearchItems = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, category: "App View" },
    { label: "Transactions", href: "/transactions", icon: ArrowLeftRight, category: "App View" },
    { label: "Budgets & Limits", href: "/budgets", icon: Target, category: "App View" },
    { label: "Recurring Bills", href: "/recurring", icon: Repeat, category: "App View" },
    { label: "Bank CSV Import", href: "/import", icon: FileSpreadsheet, category: "App View" },
    { label: "AI Money Insights", href: "/insights", icon: Sparkles, category: "App View" },
    { label: "Settings", href: "/settings", icon: Settings, category: "App View" },
    { label: "Features Showcase", href: "#features", icon: Zap, category: "Landing" },
    { label: "Pricing Plans", href: "#pricing", icon: Wallet, category: "Landing" },
    { label: "Frequently Asked Questions", href: "#faq", icon: HelpCircle, category: "Landing" },
  ];

  const filteredSearchItems = searchQuery.trim()
    ? quickSearchItems.filter(
      (item) =>
        item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase()),
    )
    : quickSearchItems;

  return (
    <header className="relative z-30 w-full transition-all duration-300">

      {/* ─── Main Navigation Header ─── */}
      <nav
        className={cn(
          "relative transition-all duration-300 px-4 sm:px-8",
          isLanding
            ? scrolled
              ? "bg-black/65 backdrop-blur-xl shadow-[0_4px_30px_rgba(0,0,0,0.5)] py-2 sm:py-2.5"
              : "bg-transparent py-4 sm:py-5"
            : isApp
              ? "bg-[#06070a]/95 backdrop-blur-md shadow-lg text-white py-3"
              : "bg-[#06070a]/95 backdrop-blur-md shadow-lg text-white py-3",
        )}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 sm:gap-6">
          {/* Brand Logo & Live Pill */}
          <div className="flex items-center gap-3 shrink-0">
            <Link to="/" className="flex items-center gap-2.5 sm:gap-3 group">
              <span
                className="relative grid place-items-center rounded-lg sm:rounded-xl transition-all duration-300 group-hover:scale-105"
                style={
                  isLanding
                    ? {
                      width: "32px",
                      height: "32px",
                      background: "rgba(255,255,255,0.08)",
                      border: "1px solid rgba(255,255,255,0.15)",
                    }
                    : isLanding || isApp
                      ? {
                        width: "44px",
                        height: "44px",
                        background: "rgba(255,255,255,0.1)",
                        border: "1px solid rgba(255,255,255,0.2)",
                        boxShadow: "0 0 15px rgba(255,255,255,0.1)",
                      }
                      : {
                        width: "44px",
                        height: "44px",
                        background: "linear-gradient(135deg, #2563eb 0%, #06b6d4 100%)",
                        border: "1px solid #0284c7",
                        boxShadow: "0 4px 12px rgba(37,99,235,0.25)",
                      }
                }
              >
                <Wallet
                  className={cn(
                    "transition-transform duration-300 group-hover:rotate-[-6deg] text-white",
                    isLanding ? "size-3.5" : "size-4 sm:size-5",
                  )}
                />
              </span>
              <div className="leading-tight">
                <div className="flex items-center gap-2">
                  <p
                    className={cn(
                      "font-black tracking-tight flex items-center gap-1.5 font-sans",
                      isLanding ? "text-sm sm:text-base text-white" : isDark ? "text-white" : "text-slate-900 dark:text-white",
                    )}
                  >
                    Ledgerly
                  </p>
                  <span className="hidden sm:inline-flex items-center rounded-full bg-white/6 px-1.5 py-0.5 text-[9px] font-extrabold text-white/55 border border-white/10">
                    PRO v2.5
                  </span>
                </div>
                <p
                  className={cn(
                    "text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider flex items-center gap-1",
                    isDark ? "text-slate-400" : "text-slate-500 dark:text-slate-400",
                  )}
                >
                  <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  finance, refined
                </p>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation Links & Mega Dropdowns */}
          {!isApp && (
            <div className="hidden lg:flex items-center gap-1">
              {/* Features Mega Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="group flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-all cursor-pointer">
                    <span>Features</span>
                    <ChevronDown className="size-3 text-slate-400 group-hover:text-white transition-transform group-hover:rotate-180" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="start"
                  sideOffset={12}
                  className="w-96 rounded-2xl p-3 bg-black/60 backdrop-blur-2xl border border-white/10 shadow-[0_25px_60px_rgba(0,0,0,0.5)] text-white grid grid-cols-1 gap-1"
                >
                  <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-widest text-white/55 flex items-center justify-between border-b border-white/8 mb-1">
                    <span>Platform Features</span>
                    <span className="text-slate-400 font-mono">6 Modules</span>
                  </div>
                  {FEATURE_HIGHLIGHTS.map((item) => (
                    <DropdownMenuItem
                      key={item.title}
                      asChild
                      className="cursor-pointer rounded-xl p-2.5 hover:bg-white/6 focus:bg-white/6 transition-all group"
                    >
                      <a href={item.href} className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-white/6 border border-white/8 text-white/70 group-hover:bg-white/15 group-hover:text-white transition-all shrink-0">
                          <item.icon className="size-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-bold text-white group-hover:text-white/70 transition-colors">
                              {item.title}
                            </span>
                            {item.badge && (
                              <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-white/8 text-white/70 border border-white/10">
                                {item.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400 leading-snug truncate">
                            {item.desc}
                          </p>
                        </div>
                      </a>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Tools & Calculators Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="group flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-all cursor-pointer">
                    <span>Tools</span>
                    <ChevronDown className="size-3 text-slate-400 group-hover:text-white transition-transform group-hover:rotate-180" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="start"
                  sideOffset={12}
                  className="w-80 rounded-2xl p-2.5 bg-black/60 backdrop-blur-2xl border border-white/10 shadow-[0_25px_60px_rgba(0,0,0,0.5)] text-white"
                >
                  <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-widest text-white/55 border-b border-white/8 mb-1">
                    Financial Calculators
                  </div>
                  {TOOLS_HIGHLIGHTS.map((item) => (
                    <DropdownMenuItem
                      key={item.title}
                      asChild
                      className="cursor-pointer rounded-xl p-2.5 hover:bg-white/6 focus:bg-white/6 transition-all group"
                    >
                      <a href={item.href} className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-white/6 border border-white/8 text-white/70 group-hover:bg-white/15 group-hover:text-white transition-all shrink-0">
                          <item.icon className="size-4" />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-white group-hover:text-white/70 transition-colors">
                            {item.title}
                          </span>
                          <p className="text-[11px] text-slate-400 leading-snug">{item.desc}</p>
                        </div>
                      </a>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Direct Links */}
              <a
                href="/#pricing"
                className="text-xs font-medium px-2.5 py-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-all flex items-center gap-1.5"
              >
                <span>Pricing</span>
              </a>

              <a
                href="/#about"
                className="text-xs font-medium px-2.5 py-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-all flex items-center gap-1.5"
              >
                <span>About</span>
              </a>

              <a
                href="/#faq"
                className="text-xs font-medium px-2.5 py-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-all flex items-center gap-1.5"
              >
                <span>FAQ</span>
              </a>
            </div>
          )}

          {/* Controls & Quick Actions (Right) */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Mobile Theme Toggle (Only on Dashboard) */}
            {isDashboard && !hideThemeToggle && (
              <button
                onClick={toggleTheme}
                className={cn(
                  "flex md:hidden size-9 items-center justify-center rounded-full transition-all cursor-pointer border shadow-xs",
                  isDark
                    ? "border-white/10 bg-white/5 text-white hover:bg-white/8"
                    : "border-slate-300 bg-slate-100 text-slate-900 hover:bg-slate-200 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/8",
                )}
                title="Toggle Theme"
              >
                {theme === "dark" ? <Sun className="size-4.5" /> : <Moon className="size-4.5" />}
              </button>
            )}

            {/* Quick Command / Search Trigger */}
            <button
              onClick={() => setSearchOpen(true)}
              className={cn(
                "hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 cursor-pointer border",
                isDark
                  ? "bg-white/5 hover:bg-white/10 text-slate-300 border-white/10 hover:border-white/15"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200 dark:bg-white/5 dark:text-slate-300",
              )}
              title="Quick Search (Ctrl+K)"
            >
              <Search className="size-3.5 text-white/55" />
              <span className="text-[11px] text-slate-400">Search...</span>
              <kbd className="inline-flex items-center gap-0.5 rounded bg-slate-800/80 px-1.5 py-0.5 text-[9px] font-mono text-slate-400 border border-slate-700">
                <Command className="size-2.5" />K
              </kbd>
            </button>

            {/* Currency Selector */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className={cn(
                    "hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border",
                    isDark
                      ? "bg-white/5 hover:bg-white/8 text-white/70 border-white/10"
                      : "bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300 dark:bg-white/5 dark:text-white/70",
                  )}
                  title="Currency Display Format"
                >
                  <Globe className="size-3.5 text-white/55" />
                  <span>{currency}</span>
                  <ChevronDown className="size-3 opacity-60" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-36 rounded-xl p-1.5 bg-black/60 backdrop-blur-xl border border-white/10 shadow-[0_15px_30px_rgba(0,0,0,0.4)] text-white"
              >
                <DropdownMenuLabel className="px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-slate-400">
                  Select Currency
                </DropdownMenuLabel>
                {CURRENCIES.map((c) => (
                  <DropdownMenuItem
                    key={c.code}
                    onClick={() => handleCurrencyChange(c.code)}
                    className={cn(
                      "cursor-pointer rounded-lg px-2 py-1.5 text-xs font-semibold flex items-center justify-between",
                      currency === c.code ? "bg-white/10 text-white/70" : "hover:bg-white/5",
                    )}
                  >
                    <span>{c.label}</span>
                    {currency === c.code && (
                      <span className="size-1.5 rounded-full bg-white/60" />
                    )}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* User Auth / Profile Area */}
            {!loading &&
              (user ? (
                <div className="flex items-center gap-2">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        className="relative flex items-center gap-2 rounded-full p-1 pr-2.5 transition-all duration-200 hover:scale-105 cursor-pointer border"
                        style={
                          isDark
                            ? {
                              background: "rgba(6,182,212,0.15)",
                              border: "1px solid rgba(6,182,212,0.35)",
                              boxShadow: "0 0 15px rgba(6,182,212,0.2)",
                            }
                            : {
                              background: "#f1f5f9",
                              border: "1px solid #cbd5e1",
                            }
                        }
                      >
                        <div className="relative flex size-8 items-center justify-center overflow-hidden rounded-full text-xs font-black text-white bg-gradient-to-tr from-blue-600 to-cyan-500 ring-2 ring-cyan-500/50">
                          {avatarUrl ? (
                            <img src={avatarUrl} alt="Avatar" className="size-full object-cover" />
                          ) : (
                            user.email?.charAt(0).toUpperCase()
                          )}
                        </div>
                        <span className="absolute bottom-1 left-7 size-2.5 rounded-full bg-emerald-500 ring-2 ring-[#060918]" />
                        <ChevronDown className="size-3.5 text-white/55 ml-1" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      sideOffset={12}
                      className="w-60 rounded-2xl p-2 bg-black/60 backdrop-blur-2xl border border-white/10 shadow-[0_25px_60px_rgba(0,0,0,0.5)] text-white"
                    >
                      <DropdownMenuLabel className="px-3 py-2 border-b border-white/8 mb-1">
                        <span className="block text-[10px] uppercase font-bold text-white/55">
                          Signed In Account
                        </span>
                        <span
                          className="block text-xs font-bold text-white truncate mt-0.5"
                          title={user.email ?? ""}
                        >
                          {user.email ?? "Account"}
                        </span>
                      </DropdownMenuLabel>

                      <DropdownMenuItem
                        asChild
                        className="cursor-pointer rounded-xl px-3 py-2 text-xs font-bold hover:bg-white/8"
                      >
                        <Link to="/dashboard" className="flex items-center">
                          <LayoutDashboard className="mr-2.5 size-4 text-white/55" />
                          Dashboard
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        asChild
                        className="cursor-pointer rounded-xl px-3 py-2 text-xs font-bold hover:bg-white/8"
                      >
                        <Link to="/transactions" className="flex items-center">
                          <ArrowLeftRight className="mr-2.5 size-4 text-white/55" />
                          Transactions
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        asChild
                        className="cursor-pointer rounded-xl px-3 py-2 text-xs font-bold hover:bg-white/8"
                      >
                        <Link to="/budgets" className="flex items-center">
                          <Target className="mr-2.5 size-4 text-white/55" />
                          Budgets & Limits
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        asChild
                        className="cursor-pointer rounded-xl px-3 py-2 text-xs font-bold hover:bg-white/8"
                      >
                        <Link to="/insights" className="flex items-center">
                          <Sparkles className="mr-2.5 size-4 text-white/55" />
                          AI Insights
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        asChild
                        className="cursor-pointer rounded-xl px-3 py-2 text-xs font-bold hover:bg-white/8"
                      >
                        <Link to="/settings" className="flex items-center">
                          <Settings className="mr-2.5 size-4 text-white/55" />
                          Account Settings
                        </Link>
                      </DropdownMenuItem>

                      <DropdownMenuSeparator className="bg-white/8 my-1" />

                      <DropdownMenuItem
                        onClick={() => supabase.auth.signOut()}
                        className="cursor-pointer rounded-xl px-3 py-2 text-xs font-bold text-red-400 hover:bg-red-500/20 focus:bg-red-500/20"
                      >
                        <LogOut className="mr-2.5 size-4" />
                        Sign out
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ) : (
                location.pathname === "/auth" ? (
                  <Link
                    to="/"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/15 rounded-full transition-all cursor-pointer shadow-xs group"
                  >
                    <ArrowRight className="size-3.5 rotate-180 transition-transform group-hover:-translate-x-0.5" />
                    Back to Home
                  </Link>
                ) : (
                  <div className="flex items-center gap-2">
                    <Link
                      to="/auth"
                      search={{ mode: "signin" }}
                      className={cn(
                        "hidden sm:inline-flex items-center justify-center px-4 py-1.5 text-xs font-bold transition-all rounded-full border cursor-pointer",
                        isDark
                          ? "text-slate-200 hover:text-white bg-white/5 hover:bg-white/10 border-white/15"
                          : "text-slate-800 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border-slate-300",
                      )}
                    >
                      Sign in
                    </Link>

                    <Link
                      to="/auth"
                      search={{ mode: "signup" }}
                      className="relative group overflow-hidden inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-1.5 text-xs font-semibold text-[#0c0d0e] rounded-full bg-white hover:bg-slate-200 shadow-md transition-all duration-300 hover:scale-[1.03] active:scale-95 cursor-pointer border border-white/10"
                    >
                      <span className="relative z-10 flex items-center gap-1.5">
                        Get Started Free
                        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
                      </span>
                      <span className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                    </Link>
                  </div>
                )
              ))}

            {/* Mobile Hamburger Toggle Button */}
            {!isApp && (
              <button
                ref={mobileToggleRef}
                onClick={(e) => {
                  e.stopPropagation();
                  setMobileMenuOpen((prev) => !prev);
                }}
                className={cn(
                  "relative z-80 flex size-9 items-center justify-center rounded-full transition-all lg:hidden cursor-pointer border shadow-xs select-none touch-manipulation",
                  isDark
                    ? "border-white/10 bg-white/5 text-white hover:bg-white/8"
                    : "border-slate-300 bg-slate-100 text-slate-900 hover:bg-slate-200",
                )}
                title="Mobile Menu Navigation"
                aria-label="Toggle Mobile Menu"
              >
                {mobileMenuOpen ? (
                  <X className="size-4.5 pointer-events-none" />
                ) : (
                  <Menu className="size-4.5 pointer-events-none" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* ─── Mobile Drawer Menu Overlay ─── */}
        {mobileMenuOpen && !isApp && (
          <>
            <div
              className="fixed inset-0 z-60 bg-black/40 backdrop-blur-xs lg:hidden"
              onClick={(e) => {
                e.stopPropagation();
                setMobileMenuOpen(false);
              }}
            />
            <div
              ref={mobileMenuRef}
              className="absolute right-4 top-[calc(100%+8px)] z-70 w-52 rounded-2xl p-2 lg:hidden creato-glass text-white space-y-1.5 shadow-2xl shadow-black/85 animate-in fade-in zoom-in-95 duration-150"
            >
              {/* Menu Links */}
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition-all"
              >
                <Zap className="size-3.5 text-slate-400" />
                <span>Features</span>
              </a>

              <a
                href="#pricing"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition-all"
              >
                <Wallet className="size-3.5 text-slate-400" />
                <span>Pricing</span>
              </a>

              <a
                href="#faq"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition-all"
              >
                <HelpCircle className="size-3.5 text-slate-400" />
                <span>FAQ</span>
              </a>

              <div className="border-t border-white/8 my-1" />

              {/* Currency Selector */}
              <div className="flex items-center justify-between gap-2 px-3 py-1 text-[11px] text-slate-400">
                <span className="flex items-center gap-1.5"><Globe className="size-3.5 text-slate-400" /> Currency</span>
                <select
                  value={currency}
                  onChange={(e) => handleCurrencyChange(e.target.value)}
                  className="bg-[#161718] border border-white/10 text-white/70 text-[10px] rounded-md px-1.5 py-0.5 font-semibold outline-none"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code} className="bg-[#161718] text-white">
                      {c.code}
                    </option>
                  ))}
                </select>
              </div>

              <div className="border-t border-white/8 my-1" />

              {/* Auth / Dashboard */}
              {user ? (
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold text-[#0c0d0e] bg-white hover:bg-slate-200 shadow-md"
                >
                  <LayoutDashboard className="size-3.5" />
                  Dashboard
                </Link>
              ) : location.pathname === "/auth" ? (
                <Link
                  to="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold text-slate-300 bg-white/5 hover:bg-white/10 border border-white/10"
                >
                  <ArrowRight className="size-3.5 rotate-180" />
                  Back to Home
                </Link>
              ) : (
                <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                  <Link
                    to="/auth"
                    search={{ mode: "signin" }}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center py-2 rounded-xl border border-white/10 text-xs font-semibold text-slate-300 bg-white/5 hover:bg-white/10"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/auth"
                    search={{ mode: "signup" }}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-0.5 py-2 rounded-xl text-xs font-semibold text-[#0c0d0e] bg-white hover:bg-slate-200 shadow-sm"
                  >
                    Signup
                    <ArrowRight className="size-3" />
                  </Link>
                </div>
              )}
            </div>
          </>
        )}
      </nav>

      {/* ─── Command / Quick Search Overlay Modal ─── */}
      {searchOpen && (
        <div className="fixed inset-0 z-100 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200">
          <div className="fixed inset-0" onClick={() => setSearchOpen(false)} />
          <div className="relative w-full max-w-lg rounded-2xl p-4 bg-[#0a0e27] border border-blue-500/40 shadow-[0_25px_70px_rgba(0,0,0,0.9)] text-white z-110 space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-white/8">
              <Search className="size-4 text-white/55 shrink-0" />
              <input
                type="text"
                autoFocus
                placeholder="Type to search pages, features or commands..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 bg-transparent text-sm text-white placeholder-slate-400 outline-none"
              />
              <button
                onClick={() => setSearchOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-bold"
              >
                ESC
              </button>
            </div>

            <div className="max-h-72 overflow-y-auto space-y-1 pr-1">
              {filteredSearchItems.length > 0 ? (
                filteredSearchItems.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-white/8 focus:bg-white/8 transition-all group cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-1.5 rounded-lg bg-white/6 border border-white/8 text-white/70 group-hover:bg-white/15 group-hover:text-white transition-colors">
                        <item.icon className="size-4" />
                      </div>
                      <span className="text-xs font-bold text-slate-200 group-hover:text-white">
                        {item.label}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400 bg-white/5 px-2 py-0.5 rounded border border-white/5">
                      {item.category}
                    </span>
                  </a>
                ))
              ) : (
                <div className="py-8 text-center text-xs text-slate-400">
                  No matching pages or features found for "{searchQuery}".
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
