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
    href: "#features",
    badge: "Popular",
  },
  {
    icon: Target,
    title: "Category Budgets",
    desc: "Set thresholds per category with real-time overspend alerts",
    href: "#features",
    badge: "Essential",
  },
  {
    icon: Repeat,
    title: "Recurring Bills",
    desc: "Auto-posted subscriptions, rent and salary items on due dates",
    href: "#features",
  },
  {
    icon: FileSpreadsheet,
    title: "Bank CSV Import",
    desc: "Map statement columns with instant duplicate prevention",
    href: "#features",
  },
  {
    icon: Sparkles,
    title: "AI Monthly Review",
    desc: "AI-generated summaries of your spending habits and advice",
    href: "#features",
    badge: "AI Powered",
  },
  {
    icon: ShieldCheck,
    title: "Bank-Grade Security",
    desc: "Row-level database security with total privacy by default",
    href: "#features",
  },
];

const TOOLS_HIGHLIGHTS = [
  {
    icon: Calculator,
    title: "Expense Estimator",
    desc: "Calculate projected monthly expenses and savings rate",
    href: "#calculator",
  },
  {
    icon: Flame,
    title: "Budget Benchmark",
    desc: "Compare your spending ratios against the 50/30/20 rule",
    href: "#benchmark",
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

  const mobileMenuRef = useRef<HTMLDivElement | null>(null);
  const mobileToggleRef = useRef<HTMLButtonElement | null>(null);
  const { theme, toggleTheme } = useTheme(user?.id);
  const { location } = useRouterState();
  const isDashboard = location.pathname === '/dashboard';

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
    <header className="relative z-50 w-full transition-all duration-300">
      {/* ─── Top Announcement Banner (Landing Page) ─── */}
      {isLanding && (
        <div className="relative bg-gradient-to-r from-blue-950 via-blue-900 to-blue-950 text-white border-b border-blue-500/20 px-4 py-1.5 text-xs">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-hidden text-ellipsis whitespace-nowrap">
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/20 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-blue-300 border border-blue-400/30 shrink-0">
                <Sparkles className="size-3 text-blue-300 animate-pulse" />
                v2.5 Release
              </span>
              <span className="text-slate-200 text-[11px] sm:text-xs font-medium">
                AI Monthly Reviews, Bank CSV Import & Category Budgets are live!
              </span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <a
                href="#features"
                className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold text-blue-300 hover:text-white transition-colors"
              >
                Explore Features <ChevronRight className="size-3" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* ─── Main Navigation Header ─── */}
      <nav
        className={cn(
          "relative transition-all duration-300 px-4 py-3 sm:px-8",
          isLanding
            ? "bg-[#060918]/85 backdrop-blur-xl border-b border-blue-500/15 shadow-[0_4px_30px_rgba(0,0,0,0.5)]"
            : isApp
              ? "bg-[#060918]/90 backdrop-blur-md border-b border-slate-800/60 shadow-lg text-white"
              : "bg-white/95 dark:bg-[#060918]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-xs text-slate-900 dark:text-white",
        )}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 sm:gap-6">
          {/* Brand Logo & Live Pill */}
          <div className="flex items-center gap-3 shrink-0">
            <Link to="/" className="flex items-center gap-2.5 sm:gap-3 group">
              <span
                className="relative grid size-9 sm:size-11 place-items-center rounded-xl sm:rounded-2xl transition-all duration-300 group-hover:scale-105 group-hover:shadow-[0_0_20px_rgba(139,92,246,0.5)]"
                style={
                  isLanding || isApp
                    ? {
                        background: "rgba(255,255,255,0.1)",
                        border: "1px solid rgba(255,255,255,0.2)",
                        boxShadow: "0 0 15px rgba(255,255,255,0.1)",
                      }
                    : {
                        background: "linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%)",
                        border: "1px solid #1e40af",
                        boxShadow: "0 4px 12px rgba(37,99,235,0.2)",
                      }
                }
              >
                <Wallet
                  className={cn(
                    "size-4 sm:size-5 transition-transform duration-300 group-hover:rotate-[-6deg]",
                    "text-white",
                  )}
                />
              </span>
              <div className="leading-tight">
                <div className="flex items-center gap-2">
                  <p
                    className={cn(
                      "text-base sm:text-lg font-black tracking-tight flex items-center gap-1.5 font-sans",
                      isDark ? "text-white" : "text-slate-900 dark:text-white",
                    )}
                  >
                    Ledgerly
                  </p>
                  <span className="hidden sm:inline-flex items-center rounded-full bg-blue-500/15 px-1.5 py-0.5 text-[9px] font-extrabold text-blue-400 border border-blue-500/30">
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
                  <button className="group flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/5 transition-all cursor-pointer">
                    <span>Features</span>
                    <ChevronDown className="size-3 text-slate-400 group-hover:text-white transition-transform group-hover:rotate-180" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="start"
                  sideOffset={12}
                  className="w-96 rounded-2xl p-3 bg-[#0a0e27]/95 backdrop-blur-2xl border border-blue-500/30 shadow-[0_25px_60px_rgba(0,0,0,0.7)] text-white grid grid-cols-1 gap-1"
                >
                  <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-widest text-blue-400 flex items-center justify-between border-b border-blue-900/40 mb-1">
                    <span>Platform Features</span>
                    <span className="text-slate-400 font-mono">6 Modules</span>
                  </div>
                  {FEATURE_HIGHLIGHTS.map((item) => (
                    <DropdownMenuItem
                      key={item.title}
                      asChild
                      className="cursor-pointer rounded-xl p-2.5 hover:bg-blue-600/15 focus:bg-blue-600/15 transition-all group"
                    >
                      <a href={item.href} className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-300 group-hover:bg-blue-600 group-hover:text-white transition-all shrink-0">
                          <item.icon className="size-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-bold text-white group-hover:text-blue-300 transition-colors">
                              {item.title}
                            </span>
                            {item.badge && (
                              <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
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
                  <button className="group flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/5 transition-all cursor-pointer">
                    <span>Tools</span>
                    <ChevronDown className="size-3 text-slate-400 group-hover:text-white transition-transform group-hover:rotate-180" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="start"
                  sideOffset={12}
                  className="w-80 rounded-2xl p-2.5 bg-[#0a0e27]/95 backdrop-blur-2xl border border-blue-500/30 shadow-[0_25px_60px_rgba(0,0,0,0.7)] text-white"
                >
                  <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-widest text-blue-400 border-b border-blue-900/40 mb-1">
                    Financial Calculators
                  </div>
                  {TOOLS_HIGHLIGHTS.map((item) => (
                    <DropdownMenuItem
                      key={item.title}
                      asChild
                      className="cursor-pointer rounded-xl p-2.5 hover:bg-blue-600/15 focus:bg-blue-600/15 transition-all group"
                    >
                      <a href={item.href} className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-300 group-hover:bg-blue-600 group-hover:text-white transition-all shrink-0">
                          <item.icon className="size-4" />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-white group-hover:text-blue-300 transition-colors">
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
                href="#pricing"
                className="text-xs font-semibold px-3 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/5 transition-all flex items-center gap-1.5"
              >
                <span>Pricing</span>
              </a>

              <a
                href="#about"
                className="text-xs font-semibold px-3 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/5 transition-all flex items-center gap-1.5"
              >
                <span>About</span>
              </a>

              <a
                href="#faq"
                className="text-xs font-semibold px-3 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/5 transition-all flex items-center gap-1.5"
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
                    ? "border-blue-500/30 bg-blue-600/10 text-white hover:bg-blue-600/20"
                    : "border-slate-300 bg-slate-100 text-slate-900 hover:bg-slate-200 dark:border-blue-500/30 dark:bg-blue-600/10 dark:text-white dark:hover:bg-blue-600/20",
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
                  ? "bg-white/5 hover:bg-white/10 text-slate-300 border-white/10 hover:border-blue-500/40"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200 dark:bg-white/5 dark:text-slate-300",
              )}
              title="Quick Search (Ctrl+K)"
            >
              <Search className="size-3.5 text-blue-400" />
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
                      ? "bg-blue-950/40 hover:bg-blue-900/50 text-blue-300 border-blue-500/30"
                      : "bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300 dark:bg-blue-950/40 dark:text-blue-300",
                  )}
                  title="Currency Display Format"
                >
                  <Globe className="size-3.5 text-blue-400" />
                  <span>{currency}</span>
                  <ChevronDown className="size-3 opacity-60" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-36 rounded-xl p-1.5 bg-[#0a0e27]/95 backdrop-blur-xl border border-blue-500/30 text-white"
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
                      currency === c.code ? "bg-blue-600/30 text-blue-300" : "hover:bg-white/5",
                    )}
                  >
                    <span>{c.label}</span>
                    {currency === c.code && (
                      <span className="size-1.5 rounded-full bg-blue-400" />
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
                                background: "rgba(139,92,246,0.15)",
                                border: "1px solid rgba(139,92,246,0.35)",
                                boxShadow: "0 0 15px rgba(139,92,246,0.2)",
                              }
                            : {
                                background: "#f1f5f9",
                                border: "1px solid #cbd5e1",
                              }
                        }
                      >
                        <div className="relative flex size-8 items-center justify-center overflow-hidden rounded-full text-xs font-black text-white bg-gradient-to-tr from-blue-600 to-blue-600 ring-2 ring-blue-500/50">
                          {avatarUrl ? (
                            <img src={avatarUrl} alt="Avatar" className="size-full object-cover" />
                          ) : (
                            user.email?.charAt(0).toUpperCase()
                          )}
                        </div>
                        <span className="absolute bottom-1 left-7 size-2.5 rounded-full bg-emerald-500 ring-2 ring-[#060918]" />
                        <ChevronDown className="size-3.5 text-blue-400 ml-1" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      sideOffset={12}
                      className="w-60 rounded-2xl p-2 bg-[#0a0e27]/95 backdrop-blur-2xl border border-blue-500/35 shadow-[0_25px_60px_rgba(0,0,0,0.7)] text-white"
                    >
                      <DropdownMenuLabel className="px-3 py-2 border-b border-blue-900/40 mb-1">
                        <span className="block text-[10px] uppercase font-bold text-blue-400">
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
                        className="cursor-pointer rounded-xl px-3 py-2 text-xs font-bold hover:bg-blue-500/20"
                      >
                        <Link to="/dashboard" className="flex items-center">
                          <LayoutDashboard className="mr-2.5 size-4 text-blue-400" />
                          Dashboard
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        asChild
                        className="cursor-pointer rounded-xl px-3 py-2 text-xs font-bold hover:bg-blue-500/20"
                      >
                        <Link to="/transactions" className="flex items-center">
                          <ArrowLeftRight className="mr-2.5 size-4 text-blue-400" />
                          Transactions
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        asChild
                        className="cursor-pointer rounded-xl px-3 py-2 text-xs font-bold hover:bg-blue-500/20"
                      >
                        <Link to="/budgets" className="flex items-center">
                          <Target className="mr-2.5 size-4 text-emerald-400" />
                          Budgets & Limits
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        asChild
                        className="cursor-pointer rounded-xl px-3 py-2 text-xs font-bold hover:bg-blue-500/20"
                      >
                        <Link to="/insights" className="flex items-center">
                          <Sparkles className="mr-2.5 size-4 text-blue-400" />
                          AI Insights
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        asChild
                        className="cursor-pointer rounded-xl px-3 py-2 text-xs font-bold hover:bg-blue-500/20"
                      >
                        <Link to="/settings" className="flex items-center">
                          <Settings className="mr-2.5 size-4 text-slate-400" />
                          Account Settings
                        </Link>
                      </DropdownMenuItem>

                      <DropdownMenuSeparator className="bg-blue-900/40 my-1" />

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
                    className="relative group overflow-hidden inline-flex items-center justify-center gap-1.5 px-4 sm:px-5 py-2 text-xs font-extrabold text-white rounded-full bg-gradient-to-r from-blue-600 via-blue-600 to-blue-600 shadow-[0_0_20px_rgba(139,92,246,0.4)] hover:shadow-[0_0_30px_rgba(139,92,246,0.6)] transition-all duration-300 hover:scale-[1.03] active:scale-95 cursor-pointer border border-blue-400/30"
                  >
                    <span className="relative z-10 flex items-center gap-1.5">
                      Get Started Free
                      <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                    <span className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                  </Link>
                </div>
              ))}

            {/* Mobile Hamburger Toggle Button */}
            {!isApp && (
              <button
                ref={mobileToggleRef}
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className={cn(
                  "flex size-9 items-center justify-center rounded-full transition-all lg:hidden cursor-pointer border shadow-xs",
                  isDark
                    ? "border-blue-500/30 bg-blue-600/10 text-white hover:bg-blue-600/20"
                    : "border-slate-300 bg-slate-100 text-slate-900 hover:bg-slate-200",
                )}
                title="Mobile Menu Navigation"
              >
                {mobileMenuOpen ? <X className="size-4.5" /> : <Menu className="size-4.5" />}
              </button>
            )}
          </div>
        </div>

        {/* ─── Mobile Drawer Menu Overlay ─── */}
        {mobileMenuOpen && !isApp && (
          <>
            <div
              className="fixed inset-0 z-60 bg-black/60 backdrop-blur-xs lg:hidden"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div
              ref={mobileMenuRef}
              className="absolute right-3 left-3 top-[calc(100%+8px)] z-70 rounded-3xl p-4 lg:hidden bg-[#0a0e27]/95 backdrop-blur-2xl border border-blue-500/30 shadow-[0_25px_60px_rgba(0,0,0,0.8)] text-white space-y-3"
            >
              {/* Quick Search inside Mobile Drawer */}
              <div className="relative">
                <Search className="absolute left-3 top-2.5 size-4 text-blue-400" />
                <input
                  type="text"
                  placeholder="Search features or pages..."
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setSearchOpen(true);
                  }}
                  readOnly
                  className="w-full pl-9 pr-4 py-2 rounded-xl bg-white/5 border border-blue-500/20 text-xs text-white placeholder-slate-400 cursor-pointer"
                />
              </div>

              {/* Category Nav Header */}
              <div className="px-2 text-[10px] font-extrabold uppercase tracking-widest text-blue-400 flex items-center justify-between">
                <span>Navigation & Features</span>
                <span className="text-slate-400 font-mono">Ledgerly v2.5</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {FEATURE_HIGHLIGHTS.slice(0, 4).map((item) => (
                  <a
                    key={item.title}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex flex-col p-2.5 rounded-xl bg-white/5 border border-white/5 hover:bg-blue-600/20 transition-all"
                  >
                    <item.icon className="size-4 text-blue-400 mb-1" />
                    <span className="text-xs font-bold text-white">{item.title}</span>
                    <span className="text-[10px] text-slate-400 truncate">{item.desc}</span>
                  </a>
                ))}
              </div>

              <div className="border-t border-blue-900/40 my-2" />

              {/* Currency & Actions row */}
              <div className="flex items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-1.5 text-xs text-slate-300">
                  <Globe className="size-3.5 text-blue-400" />
                  <span>Currency:</span>
                  <select
                    value={currency}
                    onChange={(e) => handleCurrencyChange(e.target.value)}
                    className="bg-blue-950/60 border border-blue-500/30 text-blue-300 text-xs rounded-lg px-2 py-1 font-bold outline-none"
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c.code} value={c.code} className="bg-[#0a0e27] text-white">
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="border-t border-blue-900/40 my-2" />

              {/* Auth Action Buttons */}
              {user ? (
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-blue-600"
                >
                  <LayoutDashboard className="size-4" />
                  Go to Dashboard
                </Link>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/auth"
                    search={{ mode: "signin" }}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center py-2.5 rounded-xl border border-white/15 text-xs font-bold text-white bg-white/5 hover:bg-white/10"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/auth"
                    search={{ mode: "signup" }}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-1 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-blue-600"
                  >
                    Get started
                    <ArrowRight className="size-3.5" />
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
            <div className="flex items-center gap-2 pb-2 border-b border-blue-900/40">
              <Search className="size-4 text-blue-400 shrink-0" />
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
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-blue-600/20 focus:bg-blue-600/20 transition-all group cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-300 group-hover:bg-blue-600 group-hover:text-white transition-colors">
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
