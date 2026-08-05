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
  ChevronDown,
  Sparkles,
  ArrowLeftRight,
  Target,
  Repeat,
  FileSpreadsheet,
  BarChart3,
  ShieldCheck,
  Menu,
  X,
  Info,
  HelpCircle,
} from "lucide-react";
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

const LEDGERLY_CAPABILITIES = [
  { label: "Gemini 3.6 AI", icon: Sparkles, color: "text-[#3b82f6]" },
  { label: "Cash Flow Trends", icon: BarChart3, color: "text-[#00846B]" },
  { label: "Category Budgets", icon: Target, color: "text-[#00846B]" },
  { label: "Auto Bills", icon: Repeat, color: "text-[#00846B]" },
  { label: "CSV Import", icon: FileSpreadsheet, color: "text-[#00846B]" },
  { label: "Bank Security", icon: ShieldCheck, color: "text-[#00846B]" },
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

export function Navbar({ isApp = false }: { isApp?: boolean }) {
  const stored = getStoredUser();
  const [user, setUser] = useState<User | null>(stored.user);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(stored.avatarUrl);
  const [loading, setLoading] = useState(stored.user === null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  return (
    <header className="w-full z-50 sticky top-0 border-b-2 border-cyan-400/40 shadow-xl">
      {/* Top Ledgerly Capabilities Ribbon */}
      <div className="w-full bg-gradient-to-r from-[#020617] via-[#0f172a] to-[#020617] border-b border-cyan-500/20 py-1.5 px-4 sm:px-8 text-white">
        <div className="mx-auto max-w-7xl flex items-center justify-between">
          <div className="flex items-center gap-3 sm:gap-5 overflow-x-auto no-scrollbar text-xs">
            <span className="font-black text-[11px] tracking-wider text-cyan-400 flex items-center gap-1 shrink-0 uppercase">
              LEDGERLY ECOSYSTEM
            </span>
            <span className="text-slate-800">|</span>
            {LEDGERLY_CAPABILITIES.map((item) => {
              const IconComp = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-center gap-1.5 font-bold text-slate-200 text-xs shrink-0 hover:text-cyan-300 transition-colors"
                >
                  <IconComp className={`size-3.5 ${item.color}`} />
                  <span>{item.label}</span>
                </div>
              );
            })}
          </div>

          <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-extrabold text-cyan-400">
            <Sparkles className="size-3.5 text-cyan-400 animate-pulse" />
            <span>AI Financial Intelligence</span>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar with Cyan Frost Gradient */}
      <nav className="relative w-full bg-gradient-to-r from-[#0f172a] via-[#1e293b] to-[#0f172a] py-3 px-4 sm:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2 group shrink-0">
            <span className="grid size-9 place-items-center rounded-lg bg-gradient-to-r from-cyan-400 to-teal-400 text-slate-950 font-black shadow-sm">
              <Wallet className="size-5" />
            </span>
            <span className="font-black text-xl tracking-tight text-white">
              Ledgerly
            </span>
          </Link>

          {/* Center Navbar Links: FEATURES | PRICING | ABOUT | FAQ */}
          {!isApp && (
            <div className="hidden md:flex items-center gap-8">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="text-xs sm:text-sm font-black uppercase tracking-wider text-slate-200 hover:text-cyan-300 transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </div>
          )}

          {/* Right: Auth User Actions + Profile Icon */}
          <div className="flex items-center gap-3 shrink-0">
            {!loading &&
              (user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-1.5 p-1 pr-2 rounded-full border border-cyan-400/40 bg-[#020617] hover:bg-slate-800 transition-all shadow-xs cursor-pointer">
                      <div className="size-7 rounded-full overflow-hidden bg-cyan-400 text-slate-950 flex items-center justify-center font-black text-xs">
                        {avatarUrl ? (
                          <img src={avatarUrl} alt="Avatar" className="size-full object-cover" />
                        ) : (
                          user.email?.charAt(0).toUpperCase()
                        )}
                      </div>
                      <ChevronDown className="size-3.5 text-cyan-200" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 bg-[#0f172a] border border-cyan-900 shadow-2xl text-white rounded-xl p-1">
                    <DropdownMenuLabel className="text-xs font-bold text-cyan-200 px-3 py-2">
                      {user.email}
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator className="bg-slate-800" />
                    <DropdownMenuItem asChild>
                      <Link to="/dashboard" className="flex items-center w-full px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-cyan-400 rounded-md">
                        <LayoutDashboard className="mr-2 size-4 text-cyan-400" />
                        Dashboard
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/transactions" className="flex items-center w-full px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-cyan-400 rounded-md">
                        <ArrowLeftRight className="mr-2 size-4 text-cyan-300" />
                        Transactions
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/settings" className="flex items-center w-full px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-cyan-400 rounded-md">
                        <Settings className="mr-2 size-4 text-cyan-300" />
                        Settings
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-slate-800" />
                    <DropdownMenuItem onClick={() => supabase.auth.signOut()} className="flex items-center w-full px-3 py-2 text-xs font-medium text-red-400 hover:bg-red-950/40 rounded-md cursor-pointer">
                      <LogOut className="mr-2 size-4" />
                      Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="flex items-center gap-2.5">
                  <Link
                    to="/auth"
                    className="px-4 py-2 rounded-full bg-gradient-to-r from-cyan-400 to-teal-400 hover:brightness-110 text-slate-950 text-xs sm:text-sm font-black transition-all shadow-md"
                  >
                    Get started free
                  </Link>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        className="flex items-center justify-center size-9 rounded-full border border-cyan-400/40 bg-[#020617] text-slate-200 hover:bg-slate-800 transition-all focus:outline-none"
                        title="User Sign In Menu"
                      >
                        <UserIcon className="size-4 text-cyan-300" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      className="w-48 mt-2 bg-[#0f172a] border border-cyan-900 shadow-2xl text-white rounded-xl p-1"
                    >
                      <DropdownMenuLabel className="font-bold text-cyan-300 text-[10px] uppercase tracking-wider px-3 py-1.5">
                        Welcome to Ledgerly
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator className="bg-slate-800" />
                      <DropdownMenuItem asChild className="cursor-pointer rounded-lg px-3 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800 hover:text-cyan-400">
                        <Link to="/auth" search={{ mode: "signin" }} className="flex items-center w-full">
                          <LogIn className="mr-2 size-4 text-cyan-400" />
                          Sign in
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild className="cursor-pointer rounded-lg px-3 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800 hover:text-cyan-400">
                        <Link to="/auth" search={{ mode: "signup" }} className="flex items-center w-full">
                          <UserPlus className="mr-2 size-4 text-cyan-400" />
                          Get started
                        </Link>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ))}

            {/* Mobile Menu Toggle Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg border border-cyan-400/40 bg-[#020617] text-slate-200 hover:bg-slate-800"
            >
              {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Floating Side Glass Navigation Menu */}
        {mobileMenuOpen && (
          <>
            {/* Backdrop overlay to close menu on outside click/touch */}
            <div
              className="md:hidden fixed inset-0 z-40 bg-transparent"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="md:hidden absolute top-full right-2 mt-2 w-56 z-50 bg-[#0f172a] border border-cyan-900 shadow-2xl rounded-3xl p-2.5 space-y-1 animate-in fade-in zoom-in-95 slide-in-from-top-3 duration-200">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-extrabold text-slate-200 hover:bg-slate-800 hover:text-cyan-400 transition-all active:scale-[0.98]"
                >
                  <div className="size-8 rounded-xl bg-cyan-400 text-slate-950 flex items-center justify-center font-black shrink-0">
                    <link.icon className="size-4" />
                  </div>
                  <span>{link.label}</span>
                </a>
              ))}
            </div>
          </>
        )}
      </nav>
    </header>
  );
}
