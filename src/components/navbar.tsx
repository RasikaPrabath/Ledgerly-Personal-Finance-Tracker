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
import { cn } from "@/lib/utils";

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
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-colors duration-200",
        isApp ? "text-white" : "bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs",
      )}
      style={
        isApp
          ? { background: "linear-gradient(180deg, #021f17 0%, #031f15 100%)" }
          : { background: "#ffffff" }
      }
    >
      <nav className="relative px-4 py-3.5 sm:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 sm:gap-3 shrink-0 group">
            <span
              className="relative grid size-9 sm:size-11 place-items-center rounded-xl sm:rounded-2xl transition-all duration-300 group-hover:scale-110"
              style={
                isApp
                  ? {
                      background: "rgba(255,255,255,0.08)",
                      border: "1px solid rgba(16,185,129,0.25)",
                    }
                  : { background: "#f1f5f9", border: "1px solid #cbd5e1" }
              }
            >
              <Wallet className={cn("size-4 sm:size-5", isApp ? "text-white" : "text-black")} />
            </span>
            <div className="leading-tight">
              <p
                className={cn(
                  "text-base sm:text-xl font-black tracking-tight flex items-center gap-1.5",
                  isApp ? "text-white" : "text-black",
                )}
              >
                Ledgerly
              </p>
              <p
                className={cn(
                  "text-[9px] sm:text-[10px] font-black uppercase tracking-[0.3em]",
                  isApp ? "text-white" : "text-black",
                )}
                style={{ color: isApp ? "#ffffff" : "#000000" }}
              >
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
                  className="group relative text-[11px] font-black uppercase tracking-[0.22em] text-black hover:text-black transition-all duration-200 px-4 py-2 rounded-lg overflow-hidden"
                >
                  <span className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-slate-100 border border-slate-300" />
                  <span className="relative z-10 text-black">{link.label}</span>
                </a>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2.5 shrink-0">
            {!loading &&
              (user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      className="flex items-center gap-2 rounded-full p-1 pr-3 transition-all duration-200 hover:scale-[1.03] cursor-pointer"
                      style={
                        isApp
                          ? {
                              background: "rgba(5,150,105,0.12)",
                              border: "1px solid rgba(16,185,129,0.3)",
                              boxShadow: "0 0 12px rgba(16,185,129,0.15)",
                            }
                          : {
                              background: "#f1f5f9",
                              border: "1px solid #cbd5e1",
                              boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                            }
                      }
                    >
                      <div
                        className={cn(
                          "flex size-8 items-center justify-center overflow-hidden rounded-full text-xs font-black text-white ring-2",
                          isApp ? "ring-emerald-500/60" : "ring-slate-400",
                        )}
                        style={
                          isApp
                            ? { background: "linear-gradient(135deg, #10b981, #047857)" }
                            : { background: "#000000" }
                        }
                      >
                        {avatarUrl ? (
                          <img src={avatarUrl} alt="Avatar" className="size-full object-cover" />
                        ) : (
                          user.email?.charAt(0).toUpperCase()
                        )}
                      </div>
                      <ChevronDown
                        className={cn("size-3.5", isApp ? "text-emerald-400" : "text-black")}
                      />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    sideOffset={12}
                    className={cn(
                      "w-56 rounded-2xl p-1.5 backdrop-blur-xl",
                      isApp ? "" : "bg-white border border-slate-200 shadow-xl",
                    )}
                    style={
                      isApp
                        ? {
                            background:
                              "linear-gradient(180deg, rgba(8,18,14,0.55) 0%, rgba(4,10,8,0.65) 100%)",
                            border: "1px solid rgba(16,185,129,0.35)",
                            boxShadow:
                              "0 25px 60px rgba(0,0,0,0.65), 0 0 40px rgba(16,185,129,0.1)",
                          }
                        : {}
                    }
                  >
                    <DropdownMenuLabel
                      className={cn(
                        "px-3 py-1.5 text-xs font-bold normal-case tracking-normal border-b mb-1",
                        isApp ? "text-white border-emerald-900/30" : "text-black border-slate-100",
                      )}
                    >
                      <span
                        className={cn(
                          "block max-w-full whitespace-normal break-all leading-relaxed font-bold",
                          isApp ? "text-white" : "text-black",
                        )}
                        title={user.email ?? "Account"}
                      >
                        {user.email ?? "Account"}
                      </span>
                    </DropdownMenuLabel>
                    <DropdownMenuItem
                      asChild
                      className={cn(
                        "cursor-pointer rounded-xl px-3 py-2 text-xs font-bold transition-all group",
                        isApp
                          ? "text-white focus:bg-[#00d09c]/20 focus:text-white"
                          : "text-black hover:text-black focus:bg-slate-100 focus:text-black",
                      )}
                    >
                      <Link to="/dashboard" className="flex w-full items-center">
                        <LayoutDashboard
                          className={cn(
                            "mr-2.5 size-4 shrink-0 transition-colors",
                            isApp ? "text-white/80" : "text-black",
                          )}
                        />
                        Dashboard
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      asChild
                      className={cn(
                        "cursor-pointer rounded-xl px-3 py-2 text-xs font-bold transition-all group",
                        isApp
                          ? "text-white focus:bg-[#00d09c]/20 focus:text-white"
                          : "text-black hover:text-black focus:bg-slate-100 focus:text-black",
                      )}
                    >
                      <Link to="/transactions" className="flex w-full items-center">
                        <ArrowLeftRight
                          className={cn(
                            "mr-2.5 size-4 shrink-0 transition-colors",
                            isApp ? "text-white/80" : "text-black",
                          )}
                        />
                        Transactions
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      asChild
                      className={cn(
                        "cursor-pointer rounded-xl px-3 py-2 text-xs font-bold transition-all group",
                        isApp
                          ? "text-white focus:bg-[#00d09c]/20 focus:text-white"
                          : "text-black hover:text-black focus:bg-slate-100 focus:text-black",
                      )}
                    >
                      <Link to="/settings" className="flex w-full items-center">
                        <Settings
                          className={cn(
                            "mr-2.5 size-4 shrink-0 transition-colors",
                            isApp ? "text-white/80" : "text-black",
                          )}
                        />
                        Settings
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator
                      className={isApp ? "bg-white/10 my-1" : "bg-slate-100 my-1"}
                    />
                    <DropdownMenuItem
                      onClick={() => supabase.auth.signOut()}
                      className={cn(
                        "flex w-full cursor-pointer items-center rounded-xl px-3 py-2 text-xs font-bold transition-all",
                        isApp
                          ? "text-red-400 focus:bg-red-500/20 focus:text-red-400 hover:bg-red-500/20"
                          : "text-red-600 focus:bg-red-50 focus:text-red-700 hover:bg-red-50",
                      )}
                    >
                      <LogOut className="mr-2.5 size-4" />
                      Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <>
                  <Link
                    to="/auth"
                    className="hidden px-5 py-2 text-xs font-black transition-all duration-200 hover:scale-[1.04] active:scale-95 sm:inline-flex items-center justify-center cursor-pointer rounded-full text-black hover:bg-slate-100"
                    style={{ border: "1px solid #cbd5e1", background: "#f8fafc" }}
                  >
                    Get started free
                  </Link>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        className="flex size-9 items-center justify-center rounded-full border border-slate-300 bg-slate-100 text-black transition-all hover:bg-slate-200 focus:outline-none cursor-pointer shadow-xs"
                        title="User Sign In Menu"
                      >
                        <UserIcon className="size-4 text-black" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      sideOffset={12}
                      className="w-52 rounded-2xl p-1.5 bg-white border border-slate-200 shadow-xl backdrop-blur-xl"
                    >
                      <DropdownMenuLabel className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 border-b border-slate-100 mb-1">
                        WELCOME TO LEDGERLY
                      </DropdownMenuLabel>
                      <DropdownMenuItem
                        asChild
                        className="cursor-pointer rounded-xl px-3 py-2 text-xs font-bold text-black transition-all focus:bg-slate-100 focus:text-black group"
                      >
                        <Link
                          to="/auth"
                          search={{ mode: "signin" }}
                          className="flex w-full items-center"
                        >
                          <LogIn className="mr-2.5 size-4 text-black shrink-0 transition-colors" />
                          Sign in
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        asChild
                        className="cursor-pointer rounded-xl px-3 py-2 text-xs font-bold text-black transition-all focus:bg-slate-100 focus:text-black group"
                      >
                        <Link
                          to="/auth"
                          search={{ mode: "signup" }}
                          className="flex w-full items-center"
                        >
                          <UserPlus className="mr-2.5 size-4 text-black shrink-0 transition-colors" />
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
                className="relative z-[75] flex size-9 items-center justify-center rounded-full border border-slate-300 bg-slate-100 text-black transition-all hover:bg-slate-200 md:hidden cursor-pointer shadow-xs"
                title="Mobile Menu Navigation"
              >
                {mobileMenuOpen ? (
                  <X className="size-4.5 text-black" />
                ) : (
                  <Menu className="size-4.5 text-black" />
                )}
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
              className="absolute right-3 top-[calc(100%+8px)] z-70 w-60 rounded-2xl p-2 md:hidden bg-white border border-slate-200 shadow-2xl backdrop-blur-xl"
            >
              <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.2em] text-slate-500 border-b border-slate-100 mb-1">
                Navigation
              </div>

              {isApp ? (
                <>
                  {APP_NAV_ITEMS.map((item) => (
                    <Link
                      key={item.label}
                      to={item.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex w-full items-center rounded-xl px-3 py-2.5 text-xs font-bold text-black transition-all hover:bg-slate-100 group cursor-pointer"
                    >
                      <item.icon className="mr-2.5 size-4 text-black shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  ))}
                  {user && (
                    <>
                      <div className="my-1 border-t border-slate-100" />
                      <button
                        onClick={() => {
                          setMobileMenuOpen(false);
                          supabase.auth.signOut();
                        }}
                        className="flex w-full items-center rounded-xl px-3 py-2.5 text-xs font-bold text-red-600 hover:bg-red-50 transition-all cursor-pointer"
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
                      className="flex w-full items-center rounded-xl px-3 py-2.5 text-xs font-bold text-black transition-all hover:bg-slate-100 group cursor-pointer"
                    >
                      <link.icon className="mr-2.5 size-4 text-black shrink-0" />
                      <span>{link.label}</span>
                    </a>
                  ))}
                  <div className="my-1 border-t border-slate-100" />
                  {user ? (
                    <Link
                      to="/dashboard"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex w-full items-center rounded-xl px-3 py-2.5 text-xs font-bold text-black transition-all hover:bg-slate-100 cursor-pointer"
                    >
                      <LayoutDashboard className="mr-2.5 size-4 text-black shrink-0" />
                      <span>Dashboard</span>
                    </Link>
                  ) : (
                    <>
                      <Link
                        to="/auth"
                        search={{ mode: "signin" }}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex w-full items-center rounded-xl px-3 py-2.5 text-xs font-bold text-black transition-all hover:bg-slate-100 cursor-pointer"
                      >
                        <LogIn className="mr-2.5 size-4 text-black shrink-0" />
                        <span>Sign in</span>
                      </Link>
                      <Link
                        to="/auth"
                        search={{ mode: "signup" }}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex w-full items-center rounded-xl px-3 py-2.5 text-xs font-bold text-black hover:bg-slate-100 transition-all cursor-pointer"
                      >
                        <UserPlus className="mr-2.5 size-4 text-black shrink-0" />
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
