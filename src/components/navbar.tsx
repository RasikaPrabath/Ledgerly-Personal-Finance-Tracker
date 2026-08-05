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
  const menuRef = useRef<HTMLDivElement | null>(null);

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
      if (menuRef.current && target && !menuRef.current.contains(target)) {
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener("pointerdown", onDocPointer as EventListener);
    document.addEventListener("touchstart", onDocPointer as EventListener);
    document.addEventListener("click", onDocPointer as EventListener);

    return () => {
      document.removeEventListener("pointerdown", onDocPointer as EventListener);
      document.removeEventListener("touchstart", onDocPointer as EventListener);
      document.removeEventListener("click", onDocPointer as EventListener);
    };
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-700/40 bg-[#0b1220]/95 backdrop-blur-xl">
      <nav className="px-4 py-3 sm:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <span className="grid size-10 place-items-center rounded-2xl bg-gradient-to-br from-cyan-500 via-sky-500 to-indigo-500 text-white shadow-sm">
              <Wallet className="size-5" />
            </span>
            <div className="leading-tight">
              <p className="text-lg font-black tracking-tight text-slate-50">Ledgerly</p>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-sky-300/80">
                finance, refined
              </p>
            </div>
          </Link>

          {!isApp && (
            <div className="hidden items-center gap-7 md:flex">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-300 transition-colors hover:text-sky-300"
                >
                  {link.label}
                </a>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2.5 shrink-0">
            {!loading &&
              (user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-1.5 rounded-full border border-slate-600/50 bg-[#111b2e] p-1 pr-2 shadow-sm transition-all hover:border-sky-400/60 hover:bg-[#16233b]">
                      <div className="flex size-8 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-cyan-500 to-indigo-500 text-xs font-black text-white">
                        {avatarUrl ? (
                          <img src={avatarUrl} alt="Avatar" className="size-full object-cover" />
                        ) : (
                          user.email?.charAt(0).toUpperCase()
                        )}
                      </div>
                      <ChevronDown className="size-3.5 text-slate-300" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-64 rounded-2xl border border-slate-600/50 bg-[#111b2e] p-1 shadow-xl">
                    <DropdownMenuLabel className="px-3 py-2 text-xs font-semibold text-sky-300 normal-case tracking-normal">
                      <span className="block max-w-full whitespace-normal break-all leading-relaxed" title={user.email ?? "Account"}>
                        {user.email ?? "Account"}
                      </span>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator className="bg-slate-600/40" />
                    <DropdownMenuItem asChild>
                      <Link to="/dashboard" className="flex w-full items-center rounded-lg px-3 py-2 text-xs font-semibold text-slate-100/90 hover:bg-slate-700/60 hover:text-sky-300">
                        <LayoutDashboard className="mr-2 size-4 text-sky-400" />
                        Dashboard
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/transactions" className="flex w-full items-center rounded-lg px-3 py-2 text-xs font-semibold text-slate-100/90 hover:bg-slate-700/60 hover:text-sky-300">
                        <ArrowLeftRight className="mr-2 size-4 text-sky-400" />
                        Transactions
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/settings" className="flex w-full items-center rounded-lg px-3 py-2 text-xs font-semibold text-slate-100/90 hover:bg-slate-700/60 hover:text-sky-300">
                        <Settings className="mr-2 size-4 text-sky-400" />
                        Settings
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-slate-600/40" />
                    <DropdownMenuItem onClick={() => supabase.auth.signOut()} className="flex w-full cursor-pointer items-center rounded-lg px-3 py-2 text-xs font-semibold text-red-400 hover:bg-red-500/10">
                      <LogOut className="mr-2 size-4" />
                      Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <>
                  <Link
                    to="/auth"
                    className="hidden rounded-full bg-gradient-to-r from-cyan-500 via-sky-500 to-indigo-500 px-4 py-2 text-xs font-black text-white shadow-sm transition-all hover:brightness-110 sm:inline-flex"
                  >
                    Get started free
                  </Link>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        className="flex size-9 items-center justify-center rounded-full border border-slate-600/50 bg-[#111b2e] text-slate-100 transition-all hover:bg-[#16233b] focus:outline-none"
                        title="User Sign In Menu"
                      >
                        <UserIcon className="size-4 text-sky-400" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="mt-2 w-48 rounded-2xl border border-slate-600/50 bg-[#111b2e] p-1 shadow-xl">
                      <DropdownMenuLabel className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.24em] text-sky-300">
                        Welcome to Ledgerly
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator className="bg-slate-600/40" />
                      <DropdownMenuItem asChild className="cursor-pointer rounded-lg px-3 py-2 text-xs font-bold text-slate-100/90 hover:bg-slate-700/60 hover:text-sky-300">
                        <Link to="/auth" search={{ mode: "signin" }} className="flex w-full items-center">
                          <LogIn className="mr-2 size-4 text-sky-400" />
                          Sign in
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild className="cursor-pointer rounded-lg px-3 py-2 text-xs font-bold text-slate-100/90 hover:bg-slate-700/60 hover:text-sky-300">
                        <Link to="/auth" search={{ mode: "signup" }} className="flex w-full items-center">
                          <UserPlus className="mr-2 size-4 text-sky-400" />
                          Get started
                        </Link>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              ))}

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="flex size-9 items-center justify-center rounded-full border border-slate-600/50 bg-[#111b2e] text-slate-100 transition-all hover:bg-[#16233b] md:hidden"
            >
              {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <>
            <div
              className="fixed inset-0 z-60 bg-slate-950/40 md:hidden"
              onClick={() => setMobileMenuOpen(false)}
              onPointerDown={() => setMobileMenuOpen(false)}
              onTouchStart={() => setMobileMenuOpen(false)}
            />
            <div ref={menuRef} className="absolute right-2 top-full z-70 mt-2 w-60 rounded-3xl border border-slate-600/50 bg-[#111b2e] p-2.5 shadow-2xl md:hidden">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-extrabold text-slate-100/90 transition-all hover:bg-slate-700/60 hover:text-sky-300"
                >
                  <div className="flex size-8 items-center justify-center rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 text-white">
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
