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
    <header className="w-full z-50 bg-white sticky top-0 border-b border-gray-200 shadow-xs">
      {/* Top Ledgerly Capabilities Ribbon */}
      <div className="w-full bg-[#f4faf8] border-b border-[#e2f2ed] py-1.5 px-4 sm:px-8">
        <div className="mx-auto max-w-7xl flex items-center justify-between">
          <div className="flex items-center gap-3 sm:gap-5 overflow-x-auto no-scrollbar text-xs">
            <span className="font-extrabold text-[11px] tracking-wider text-[#00846B] flex items-center gap-1 shrink-0 uppercase">
              LEDGERLY ECOSYSTEM
            </span>
            <span className="text-gray-300">|</span>
            {LEDGERLY_CAPABILITIES.map((item) => {
              const IconComp = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-center gap-1.5 font-bold text-[#0f3830] text-xs shrink-0 hover:text-[#00846B] transition-colors"
                >
                  <IconComp className={`size-3.5 ${item.color}`} />
                  <span>{item.label}</span>
                </div>
              );
            })}
          </div>

          <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-extrabold text-[#00846B]">
            <Sparkles className="size-3.5 text-[#3b82f6] animate-pulse" />
            <span>AI Financial Intelligence</span>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <nav className="relative w-full bg-white py-3 px-4 sm:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2 group shrink-0">
            <span className="grid size-9 place-items-center rounded-lg bg-[#00846B] text-white font-bold shadow-sm">
              <Wallet className="size-5" />
            </span>
            <span className="font-black text-xl tracking-tight text-[#0f3830]">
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
                  className="text-xs sm:text-sm font-bold uppercase tracking-wider text-gray-700 hover:text-[#00846B] transition-colors"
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
                    <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-800 transition-all shadow-xs">
                      <div className="size-6 rounded-full overflow-hidden bg-[#00846B] text-white flex items-center justify-center font-bold text-[10px]">
                        {avatarUrl ? (
                          <img src={avatarUrl} alt="Avatar" className="size-full object-cover" />
                        ) : (
                          user.email?.charAt(0).toUpperCase()
                        )}
                      </div>
                      <span className="truncate max-w-[100px]">{user.email?.split("@")[0]}</span>
                      <ChevronDown className="size-3.5 text-gray-500" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 bg-white border border-gray-200 shadow-lg rounded-xl p-1">
                    <DropdownMenuLabel className="text-xs font-bold text-gray-700 px-3 py-2">
                      {user.email}
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link to="/dashboard" className="flex items-center w-full px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-100 rounded-md">
                        <LayoutDashboard className="mr-2 size-4 text-[#00846B]" />
                        Dashboard
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/transactions" className="flex items-center w-full px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-100 rounded-md">
                        <ArrowLeftRight className="mr-2 size-4 text-gray-500" />
                        Transactions
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/settings" className="flex items-center w-full px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-100 rounded-md">
                        <Settings className="mr-2 size-4 text-gray-500" />
                        Settings
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => supabase.auth.signOut()} className="flex items-center w-full px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 rounded-md cursor-pointer">
                      <LogOut className="mr-2 size-4" />
                      Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="flex items-center gap-2.5">
                  <Link
                    to="/auth"
                    className="px-4 py-2 rounded-full bg-[#00D09C] hover:bg-[#00b889] text-[#0f3830] text-xs sm:text-sm font-black transition-all shadow-xs"
                  >
                    Get started free
                  </Link>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        className="flex items-center justify-center size-9 rounded-full border border-gray-300 text-gray-700 hover:bg-gray-50 transition-all focus:outline-none"
                        title="User Sign In Menu"
                      >
                        <UserIcon className="size-4 text-gray-600" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      className="w-48 mt-2 bg-white border border-gray-200 shadow-xl rounded-xl p-1"
                    >
                      <DropdownMenuLabel className="font-bold text-gray-500 text-[10px] uppercase tracking-wider px-3 py-1.5">
                        Welcome to Ledgerly
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild className="cursor-pointer rounded-lg px-3 py-2 text-xs font-bold text-gray-700 hover:bg-gray-100">
                        <Link to="/auth" search={{ mode: "signin" }} className="flex items-center w-full">
                          <LogIn className="mr-2 size-4 text-[#00846B]" />
                          Sign in
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild className="cursor-pointer rounded-lg px-3 py-2 text-xs font-bold text-gray-700 hover:bg-gray-100">
                        <Link to="/auth" search={{ mode: "signup" }} className="flex items-center w-full">
                          <UserPlus className="mr-2 size-4 text-[#00846B]" />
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
              className="md:hidden p-2 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50"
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
            <div className="md:hidden absolute top-full right-2 mt-2 w-56 z-50 bg-white/40 backdrop-blur-2xl border border-white/60 shadow-[0_12px_40px_-8px_rgba(0,0,0,0.18)] rounded-3xl p-2.5 space-y-1 animate-in fade-in zoom-in-95 slide-in-from-top-3 duration-200">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-extrabold text-[#0f3830] hover:bg-white/50 hover:text-[#00846B] transition-all active:scale-[0.98]"
                >
                  <div className="size-8 rounded-xl bg-[#00846B] text-white flex items-center justify-center font-bold shadow-xs shrink-0">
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
