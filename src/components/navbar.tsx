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
  const { toggleTheme } = useTheme(user?.id);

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
    <header className="sticky top-0 z-50 w-full" style={{ background: 'linear-gradient(180deg, #021f17 0%, #031f15 100%)' }}>
      <nav className="relative px-4 py-3.5 sm:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 sm:gap-3 shrink-0 group">
            <span className="relative grid size-9 sm:size-11 place-items-center rounded-xl sm:rounded-2xl text-white transition-all duration-300 group-hover:scale-110" style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)' }}>
              <Wallet className="size-4 sm:size-5" />
            </span>
            <div className="leading-tight">
              <p className="text-base sm:text-xl font-black tracking-tight text-white flex items-center gap-1.5" style={{ textShadow: '0 0 20px rgba(0,208,156,0.3)' }}>
                Ledgerly
              </p>
              <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.3em]" style={{ color: '#ffffff', textShadow: '0 0 10px rgba(255,255,255,0.3)' }}>
                finance, refined
              </p>
            </div>
          </Link>

          {!isApp && (
            <div className="hidden items-center gap-1 md:flex">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="group relative text-[11px] font-black uppercase tracking-[0.22em] text-white/70 hover:text-white transition-all duration-200 px-4 py-2 rounded-lg overflow-hidden"
                >
                  <span className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200" style={{ background: 'linear-gradient(135deg, rgba(0,208,156,0.12), rgba(0,208,156,0.05))', border: '1px solid rgba(0,208,156,0.25)' }} />
                  <span className="relative z-10">{link.label}</span>
                </a>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2.5 shrink-0">

            {!loading &&
              (user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-2 rounded-full p-1 pr-3 transition-all duration-200 hover:scale-[1.03] cursor-pointer" style={{ background: 'rgba(5,150,105,0.12)', border: '1px solid rgba(16,185,129,0.3)', boxShadow: '0 0 12px rgba(16,185,129,0.15)' }}>
                      <div className="flex size-8 items-center justify-center overflow-hidden rounded-full text-xs font-black text-white ring-2 ring-emerald-500/60" style={{ background: 'linear-gradient(135deg, #10b981, #047857)' }}>
                        {avatarUrl ? (
                          <img src={avatarUrl} alt="Avatar" className="size-full object-cover" />
                        ) : (
                          user.email?.charAt(0).toUpperCase()
                        )}
                      </div>
                      <ChevronDown className="size-3.5 text-emerald-400" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" sideOffset={12} className="w-56 rounded-2xl p-1.5" style={{ background: 'linear-gradient(180deg, rgba(8,18,14,0.55) 0%, rgba(4,10,8,0.65) 100%)', border: '1px solid rgba(16,185,129,0.35)', boxShadow: '0 25px 60px rgba(0,0,0,0.65), 0 0 40px rgba(16,185,129,0.1)', backdropFilter: 'blur(20px)' }}>
                    <DropdownMenuLabel className="px-3 py-1.5 text-xs font-bold text-white normal-case tracking-normal border-b border-white/10 mb-1">
                      <span className="block max-w-full whitespace-normal break-all leading-relaxed font-bold" title={user.email ?? "Account"}>
                        {user.email ?? "Account"}
                      </span>
                    </DropdownMenuLabel>
                    <DropdownMenuItem asChild className="cursor-pointer rounded-xl px-3 py-2 text-xs font-bold text-white transition-all focus:bg-[#00d09c]/20 focus:text-white group">
                      <Link to="/dashboard" className="flex w-full items-center">
                        <LayoutDashboard className="mr-2.5 size-4 text-white/80 shrink-0 transition-colors" />
                        Dashboard
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="cursor-pointer rounded-xl px-3 py-2 text-xs font-bold text-white transition-all focus:bg-[#00d09c]/20 focus:text-white group">
                      <Link to="/transactions" className="flex w-full items-center">
                        <ArrowLeftRight className="mr-2.5 size-4 text-white/80 shrink-0 transition-colors" />
                        Transactions
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="cursor-pointer rounded-xl px-3 py-2 text-xs font-bold text-white transition-all focus:bg-[#00d09c]/20 focus:text-white group">
                      <Link to="/settings" className="flex w-full items-center">
                        <Settings className="mr-2.5 size-4 text-white/80 shrink-0 transition-colors" />
                        Settings
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-white/10 my-1" />
                    <DropdownMenuItem onClick={() => supabase.auth.signOut()} className="flex w-full cursor-pointer items-center rounded-xl px-3 py-2 text-xs font-bold text-red-400 focus:bg-red-500/20 focus:text-red-400 hover:bg-red-500/20 transition-all">
                      <LogOut className="mr-2.5 size-4" />
                      Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <>
                  <Link
                    to="/auth"
                    className="hidden px-5 py-2 text-xs font-black transition-all duration-200 hover:scale-[1.04] active:scale-95 sm:inline-flex items-center justify-center cursor-pointer rounded-full text-white/70 hover:text-white"
                    style={{ border: '1px solid rgba(0,208,156,0.4)', background: 'transparent' }}
                  >
                    Get started free
                  </Link>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        className="flex size-9 items-center justify-center rounded-full border border-[#00d09c]/30 bg-[#00d09c]/10 text-white transition-all hover:bg-[#00d09c]/20 hover:border-[#00d09c]/50 focus:outline-none cursor-pointer shadow-xs"
                        title="User Sign In Menu"
                      >
                        <UserIcon className="size-4 text-white" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" sideOffset={12} className="w-52 rounded-2xl p-1.5" style={{ background: 'linear-gradient(180deg, rgba(1,26,18,0.55) 0%, rgba(1,13,9,0.65) 100%)', border: '1px solid rgba(0,208,156,0.35)', boxShadow: '0 25px 60px rgba(0,0,0,0.55), 0 0 40px rgba(0,208,156,0.08)', backdropFilter: 'blur(20px)' }}>
                      <DropdownMenuLabel className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-white/70 border-b border-white/10 mb-1">
                        WELCOME TO LEDGERLY
                      </DropdownMenuLabel>
                      <DropdownMenuItem asChild className="cursor-pointer rounded-xl px-3 py-2 text-xs font-bold text-white transition-all focus:bg-[#00d09c]/20 focus:text-white group">
                        <Link to="/auth" search={{ mode: "signin" }} className="flex w-full items-center">
                          <LogIn className="mr-2.5 size-4 text-white shrink-0 transition-colors" />
                          Sign in
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild className="cursor-pointer rounded-xl px-3 py-2 text-xs font-bold text-white transition-all focus:bg-[#00d09c]/20 focus:text-white group">
                        <Link to="/auth" search={{ mode: "signup" }} className="flex w-full items-center">
                          <UserPlus className="mr-2.5 size-4 text-white shrink-0 transition-colors" />
                          Get started
                        </Link>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              ))}

            {!isApp && (
              <button
                ref={mobileToggleRef}
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="relative z-[75] flex size-9 items-center justify-center rounded-full border border-[#00d09c]/30 bg-[#00d09c]/10 text-white transition-all hover:bg-[#00d09c]/20 md:hidden cursor-pointer shadow-xs"
                title="Mobile Menu Navigation"
              >
                {mobileMenuOpen ? <X className="size-4.5 text-white" /> : <Menu className="size-4.5 text-white" />}
              </button>
            )}
          </div>
        </div>

        {mobileMenuOpen && !isApp && (
          <>
            <div
              className="fixed inset-0 z-60 md:hidden"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div
              ref={mobileMenuRef}
              className="absolute right-3 top-[calc(100%+8px)] z-70 w-60 rounded-2xl p-2 md:hidden"
              style={{ background: 'linear-gradient(180deg, rgba(1,26,18,0.55) 0%, rgba(1,13,9,0.65) 100%)', border: '1px solid rgba(0,208,156,0.35)', boxShadow: '0 30px 70px rgba(0,0,0,0.55), 0 0 40px rgba(0,208,156,0.08)', backdropFilter: 'blur(20px)' }}
            >
              <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.2em] text-white/60 border-b border-white/10 mb-1">
                Navigation
              </div>

              {isApp ? (
                <>
                  {APP_NAV_ITEMS.map((item) => (
                    <Link
                      key={item.label}
                      to={item.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex w-full items-center rounded-xl px-3 py-2.5 text-xs font-bold text-white transition-all hover:bg-[#00d09c]/20 group cursor-pointer"
                    >
                      <item.icon className="mr-2.5 size-4 text-white/80 shrink-0" />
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
                      className="flex w-full items-center rounded-xl px-3 py-2.5 text-xs font-bold text-white transition-all hover:bg-[#00d09c]/20 group cursor-pointer"
                    >
                      <link.icon className="mr-2.5 size-4 text-white/80 shrink-0" />
                      <span>{link.label}</span>
                    </a>
                  ))}
                  <div className="my-1 border-t border-white/10" />
                  {user ? (
                    <Link
                      to="/dashboard"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex w-full items-center rounded-xl px-3 py-2.5 text-xs font-bold text-white transition-all hover:bg-[#00d09c]/20 cursor-pointer"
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
                        className="flex w-full items-center rounded-xl px-3 py-2.5 text-xs font-bold text-white transition-all hover:bg-[#00d09c]/20 cursor-pointer"
                      >
                        <LogIn className="mr-2.5 size-4 text-white shrink-0" />
                        <span>Sign in</span>
                      </Link>
                      <Link
                        to="/auth"
                        search={{ mode: "signup" }}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex w-full items-center rounded-xl px-3 py-2.5 text-xs font-bold text-white hover:bg-white/10 transition-all cursor-pointer"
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
