import { Link } from "@tanstack/react-router";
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

const NAV_LINKS = [
  { label: "Features", href: "#features", icon: Sparkles },
  { label: "Pricing", href: "#pricing", icon: Wallet },
  { label: "About", href: "#about", icon: Info },
  { label: "FAQ", href: "#faq", icon: HelpCircle },
];

const APP_NAV_ITEMS = [
  { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
  { label: "Transactions", to: "/transactions", icon: ArrowLeftRight },
  { label: "Settings", to: "/settings", icon: Settings },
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
  const mobileMenuRef = useRef<HTMLDivElement | null>(null);
  const mobileToggleRef = useRef<HTMLButtonElement | null>(null);
  const { toggleTheme } = useTheme();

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

  return (
    <header className="sticky top-0 z-50 w-full bg-[#00140e] transition-all">
      {/* Ambient Deep Forest Glow Effect */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2/3 h-full bg-[#00d09c]/10 blur-3xl pointer-events-none" />

      <nav className="relative px-4 py-3 sm:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 sm:gap-2.5 shrink-0 group">
            <span className="grid size-8 sm:size-10 place-items-center rounded-xl sm:rounded-2xl bg-[#00846B] text-white transition-transform group-hover:scale-105">
              <Wallet className="size-4 sm:size-5" />
            </span>
            <div className="leading-tight">
              <p className="text-base sm:text-lg font-black tracking-tight text-white flex items-center gap-1.5">
                Ledgerly
              </p>
              <p className="text-[9px] sm:text-[11px] font-extrabold uppercase tracking-[0.24em] text-white">
                finance, refined
              </p>
            </div>
          </Link>

          {!isApp && (
            <div className="hidden items-center gap-2 md:flex">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="text-xs font-bold uppercase tracking-[0.2em] text-white transition-all hover:text-white px-4 py-1.5 rounded-full border border-transparent hover:border-white/30 hover:bg-white/10 shadow-xs"
                >
                  {link.label}
                </a>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={toggleTheme}
              className="flex size-9 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white transition-all hover:bg-white/20 hover:border-white/50 focus:outline-none cursor-pointer"
              title="Toggle Dark/Light Mode"
            >
              <Sun className="size-4 text-amber-300 hidden dark:block" />
              <Moon className="size-4 text-emerald-200 block dark:hidden" />
            </button>

            {!loading &&
              (user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-1.5 rounded-full border border-white/30 bg-white/10 p-1 pr-2.5 transition-all hover:border-white/60 hover:bg-white/20 cursor-pointer">
                      <div className="flex size-7.5 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#00d09c] to-[#004d3d] text-xs font-black text-white ring-1 ring-white/30">
                        {avatarUrl ? (
                          <img src={avatarUrl} alt="Avatar" className="size-full object-cover" />
                        ) : (
                          user.email?.charAt(0).toUpperCase()
                        )}
                      </div>
                      <ChevronDown className="size-3.5 text-white" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" sideOffset={12} className="w-52 rounded-2xl border border-white/20 bg-[#00140e] p-1.5 shadow-2xl shadow-black">
                    <DropdownMenuLabel className="px-3 py-1.5 text-xs font-bold text-white normal-case tracking-normal border-b border-white/10 mb-1">
                      <span className="block max-w-full whitespace-normal break-all leading-relaxed font-bold" title={user.email ?? "Account"}>
                        {user.email ?? "Account"}
                      </span>
                    </DropdownMenuLabel>
                    <DropdownMenuItem asChild>
                      <Link to="/dashboard" className="flex w-full items-center rounded-xl px-3 py-2 text-xs font-bold text-white transition-all hover:bg-white/15 hover:text-white group cursor-pointer">
                        <LayoutDashboard className="mr-2.5 size-4 text-white group-hover:text-white shrink-0 transition-colors" />
                        Dashboard
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/transactions" className="flex w-full items-center rounded-xl px-3 py-2 text-xs font-bold text-white transition-all hover:bg-white/15 hover:text-white group cursor-pointer">
                        <ArrowLeftRight className="mr-2.5 size-4 text-white group-hover:text-white shrink-0 transition-colors" />
                        Transactions
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/settings" className="flex w-full items-center rounded-xl px-3 py-2 text-xs font-bold text-white transition-all hover:bg-white/15 hover:text-white group cursor-pointer">
                        <Settings className="mr-2.5 size-4 text-white group-hover:text-white shrink-0 transition-colors" />
                        Settings
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-white/10 my-1" />
                    <DropdownMenuItem onClick={() => supabase.auth.signOut()} className="flex w-full cursor-pointer items-center rounded-xl px-3 py-2 text-xs font-bold text-red-400 hover:bg-red-500/20 transition-all">
                      <LogOut className="mr-2.5 size-4" />
                      Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <>
                  <Link
                    to="/auth"
                    className="hidden rounded-full border border-white/25 bg-[#021f17] hover:bg-[#033024] text-white px-5 py-2 text-xs font-black transition-all hover:border-white/40 hover:scale-[1.03] active:scale-95 sm:inline-flex items-center justify-center cursor-pointer"
                  >
                    Get started free
                  </Link>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        className="flex size-9 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white transition-all hover:bg-white/20 hover:border-white/50 focus:outline-none cursor-pointer"
                        title="User Sign In Menu"
                      >
                        <UserIcon className="size-4 text-white" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" sideOffset={12} className="w-48 rounded-2xl border border-white/20 bg-[#00140e] p-1.5 shadow-2xl shadow-black">
                      <DropdownMenuLabel className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-white border-b border-white/10 mb-1">
                        WELCOME TO LEDGERLY
                      </DropdownMenuLabel>
                      <DropdownMenuItem asChild className="cursor-pointer rounded-xl px-3 py-2 text-xs font-bold text-white transition-all hover:bg-white/15 hover:text-white group">
                        <Link to="/auth" search={{ mode: "signin" }} className="flex w-full items-center">
                          <LogIn className="mr-2.5 size-4 text-white group-hover:text-white shrink-0 transition-colors" />
                          Sign in
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild className="cursor-pointer rounded-xl px-3 py-2 text-xs font-bold text-white transition-all hover:bg-white/15 hover:text-white group">
                        <Link to="/auth" search={{ mode: "signup" }} className="flex w-full items-center">
                          <UserPlus className="mr-2.5 size-4 text-white group-hover:text-white shrink-0 transition-colors" />
                          Get started
                        </Link>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              ))}

            <button
              ref={mobileToggleRef}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="flex size-9 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white transition-all hover:bg-white/20 md:hidden cursor-pointer"
              title="Mobile Menu Navigation"
            >
              {mobileMenuOpen ? <X className="size-4.5 text-white" /> : <Menu className="size-4.5 text-white" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <>
            <div
              className="fixed inset-0 z-60 md:hidden"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div
              ref={mobileMenuRef}
              className="absolute right-3 top-[calc(100%+8px)] z-70 w-56 rounded-2xl border border-white/20 bg-[#00140e] p-2 shadow-2xl shadow-black md:hidden"
            >
              <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.2em] text-white/70 border-b border-white/10 mb-1">
                Navigation
              </div>

              {isApp ? (
                <>
                  {APP_NAV_ITEMS.map((item) => (
                    <Link
                      key={item.label}
                      to={item.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex w-full items-center rounded-xl px-3 py-2.5 text-xs font-bold text-white transition-all hover:bg-white/15 hover:text-white group cursor-pointer"
                    >
                      <item.icon className="mr-2.5 size-4 text-white shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  ))}
                  {user && (
                    <>
                      <div className="my-1 border-t border-white/10" />
                      <button
                        onClick={() => {
                          setMobileMenuOpen(false);
                          supabase.auth.signOut();
                        }}
                        className="flex w-full items-center rounded-xl px-3 py-2.5 text-xs font-bold text-red-400 hover:bg-red-500/20 transition-all cursor-pointer"
                      >
                        <LogOut className="mr-2.5 size-4 shrink-0" />
                        <span>Sign out</span>
                      </button>
                    </>
                  )}
                </>
              ) : (
                <>
                  {NAV_LINKS.map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex w-full items-center rounded-xl px-3 py-2.5 text-xs font-bold text-white transition-all hover:bg-white/15 hover:text-white group cursor-pointer"
                    >
                      <link.icon className="mr-2.5 size-4 text-white shrink-0" />
                      <span>{link.label}</span>
                    </a>
                  ))}
                  <div className="my-1 border-t border-white/10" />
                  {user ? (
                    <Link
                      to="/dashboard"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex w-full items-center rounded-xl px-3 py-2.5 text-xs font-bold text-white transition-all hover:bg-white/15 cursor-pointer"
                    >
                      <LayoutDashboard className="mr-2.5 size-4 text-white shrink-0" />
                      <span>Dashboard</span>
                    </Link>
                  ) : (
                    <>
                      <Link
                        to="/auth"
                        search={{ mode: "signin" }}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex w-full items-center rounded-xl px-3 py-2.5 text-xs font-bold text-white transition-all hover:bg-white/15 cursor-pointer"
                      >
                        <LogIn className="mr-2.5 size-4 text-white shrink-0" />
                        <span>Sign in</span>
                      </Link>
                      <Link
                        to="/auth"
                        search={{ mode: "signup" }}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex w-full items-center rounded-xl px-3 py-2.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/20 transition-all cursor-pointer"
                      >
                        <UserPlus className="mr-2.5 size-4 shrink-0" />
                        <span>Get started</span>
                      </Link>
                    </>
                  )}
                </>
              )}
            </div>
          </>
        )}
      </nav>
    </header>
  );
}
