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
  CheckCircle2,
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

const INTUIT_FAMILY = [
  { name: "INTUIT", color: "#0077C5", bold: true, isBrand: true },
  { name: "turbotax", color: "#D52B1E", hasIcon: true },
  { name: "Credit Karma", color: "#00846B", active: true },
  { name: "Mint", color: "#00D09C", isMint: true },
  { name: "QuickBooks", color: "#2CA01C" },
  { name: "MailChimp", color: "#FFE01B" },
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
      {/* Top Intuit Ecosystem Ribbon */}
      <div className="w-full bg-white border-b border-gray-100 py-1.5 px-4 sm:px-8">
        <div className="mx-auto max-w-7xl flex items-center justify-between">
          <div className="flex items-center gap-4 sm:gap-6 overflow-x-auto no-scrollbar text-xs">
            {INTUIT_FAMILY.map((item, idx) => (
              <div
                key={idx}
                className={`flex items-center gap-1 cursor-pointer transition-opacity shrink-0 ${
                  item.active ? "font-bold opacity-100" : "opacity-75 hover:opacity-100"
                }`}
              >
                {item.isBrand && (
                  <span className="font-extrabold text-sm tracking-tight text-[#0077C5]">
                    INTUIT
                  </span>
                )}
                {item.hasIcon && (
                  <div className="flex items-center gap-1 text-[#D52B1E] font-bold text-xs">
                    <CheckCircle2 className="size-3.5 fill-[#D52B1E] text-white" />
                    <span>turbotax</span>
                  </div>
                )}
                {item.name === "Credit Karma" && (
                  <span className="font-semibold text-[#1e293b] text-xs flex items-center gap-1">
                    <span className="inline-block size-2 rounded-full bg-[#00846B]"></span>
                    Credit Karma
                  </span>
                )}
                {item.isMint && (
                  <span className="font-semibold text-[#00846B] text-xs flex items-center gap-0.5">
                    <span className="text-[#00D09C] font-bold">🌿</span> Mint
                  </span>
                )}
                {item.name === "QuickBooks" && (
                  <span className="font-semibold text-[#2CA01C] text-xs">
                    QuickBooks
                  </span>
                )}
                {item.name === "MailChimp" && (
                  <span className="font-semibold text-[#475569] text-xs">
                    Mailchimp
                  </span>
                )}
              </div>
            ))}
          </div>

          <div className="hidden sm:block text-[11px] font-semibold text-gray-500">
            Credit Karma & Mint Engine
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <nav className="w-full bg-white py-3 px-4 sm:px-8">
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

        {/* Mobile Dropdown Navigation Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-3 pt-3 border-t border-gray-200 space-y-1 px-1 pb-2">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold text-gray-800 hover:bg-[#e6f7f2]"
              >
                <link.icon className="size-4 text-[#00846B]" />
                <span>{link.label}</span>
              </a>
            ))}
          </div>
        )}
      </nav>
    </header>
  );
}
