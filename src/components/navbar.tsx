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
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "About", href: "#about" },
  { label: "FAQ", href: "#faq" },
];

export function Navbar({ isApp = false }: { isApp?: boolean }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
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
        className={`sticky top-0 z-50 w-full transition-all duration-300 ${
          scrolled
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
            <div className="hidden md:flex items-center gap-2">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground hover:bg-white/5 transition-all duration-200"
                >
                  {link.label}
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
                      className="text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground hover:bg-white/5 px-3 py-2 rounded-lg transition-all duration-200 hidden sm:inline-flex"
                    >
                      Dashboard
                    </Link>
                  )}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        className="flex items-center justify-center size-9 rounded-xl bg-gradient-to-tr from-primary/10 to-primary/30 text-primary border border-primary/30 hover:border-primary/60 hover:scale-[1.05] transition-all duration-300 shadow-md group focus:outline-none"
                        title="User Profile Menu"
                      >
                        {user.email ? (
                          <span className="text-xs text-primary font-black uppercase">
                            {user.email.charAt(0)}
                          </span>
                        ) : (
                          <UserIcon className="size-4 text-muted-foreground group-hover:text-primary transition-colors" />
                        )}
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      className="w-56 mt-2 bg-background border border-border/40 shadow-xl rounded-xl p-1.5 space-y-0.5"
                    >
                      <DropdownMenuLabel className="font-normal px-2.5 py-2">
                        <div className="flex flex-col space-y-1">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                            Signed in as
                          </p>
                          <p className="text-sm font-bold text-foreground truncate">
                            {user.email}
                          </p>
                        </div>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator className="border-t border-border/30 my-1" />
                      
                      <DropdownMenuItem
                        asChild
                        className="focus:bg-white/5 cursor-pointer rounded-lg px-2.5 py-2 text-xs font-semibold"
                      >
                        <Link to="/dashboard" className="flex items-center w-full">
                          <LayoutDashboard className="mr-2.5 size-4 text-muted-foreground" />
                          <span>Dashboard</span>
                        </Link>
                      </DropdownMenuItem>

                      {/* App shortcuts inside the dropdown for easy mobile access */}
                      <DropdownMenuItem
                        asChild
                        className="focus:bg-white/5 cursor-pointer rounded-lg px-2.5 py-2 text-xs font-semibold"
                      >
                        <Link to="/transactions" className="flex items-center w-full">
                          <ArrowLeftRight className="mr-2.5 size-4 text-muted-foreground" />
                          <span>Transactions</span>
                        </Link>
                      </DropdownMenuItem>

                      <DropdownMenuItem
                        asChild
                        className="focus:bg-white/5 cursor-pointer rounded-lg px-2.5 py-2 text-xs font-semibold"
                      >
                        <Link to="/budgets" className="flex items-center w-full">
                          <Target className="mr-2.5 size-4 text-muted-foreground" />
                          <span>Budgets</span>
                        </Link>
                      </DropdownMenuItem>

                      <DropdownMenuItem
                        asChild
                        className="focus:bg-white/5 cursor-pointer rounded-lg px-2.5 py-2 text-xs font-semibold"
                      >
                        <Link to="/recurring" className="flex items-center w-full">
                          <Repeat className="mr-2.5 size-4 text-muted-foreground" />
                          <span>Recurring Bills</span>
                        </Link>
                      </DropdownMenuItem>

                      <DropdownMenuItem
                        asChild
                        className="focus:bg-white/5 cursor-pointer rounded-lg px-2.5 py-2 text-xs font-semibold"
                      >
                        <Link to="/import" className="flex items-center w-full">
                          <Upload className="mr-2.5 size-4 text-muted-foreground" />
                          <span>Import CSV</span>
                        </Link>
                      </DropdownMenuItem>

                      <DropdownMenuItem
                        asChild
                        className="focus:bg-white/5 cursor-pointer rounded-lg px-2.5 py-2 text-xs font-semibold"
                      >
                        <Link to="/insights" className="flex items-center w-full">
                          <Sparkles className="mr-2.5 size-4 text-muted-foreground" />
                          <span>AI Insights</span>
                        </Link>
                      </DropdownMenuItem>

                      <DropdownMenuSeparator className="border-t border-border/30 my-1" />

                      <DropdownMenuItem
                        asChild
                        className="focus:bg-white/5 cursor-pointer rounded-lg px-2.5 py-2 text-xs font-semibold"
                      >
                        <Link to="/settings" className="flex items-center w-full">
                          <Settings className="mr-2.5 size-4 text-muted-foreground" />
                          <span>Settings</span>
                        </Link>
                      </DropdownMenuItem>

                      <DropdownMenuSeparator className="border-t border-border/30 my-1" />
                      <DropdownMenuItem
                        onClick={() => supabase.auth.signOut()}
                        className="focus:bg-destructive/10 focus:text-destructive text-destructive cursor-pointer rounded-lg px-2.5 py-2 text-xs font-bold"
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

            {/* Mobile Hamburger button (only on Landing page, hidden in App) */}
            {!isApp && (
              <button
                className="md:hidden flex items-center justify-center size-9 rounded-xl bg-white/5 border border-white/10 text-muted-foreground hover:text-foreground hover:border-white/20 transition-all duration-200 focus:outline-none"
                onClick={() => setMobileOpen((v) => !v)}
                aria-label="Toggle navigation menu"
              >
                {mobileOpen ? <X className="size-4" /> : <Menu className="size-4" />}
              </button>
            )}
          </div>
        </div>

        {/* Mobile menu drawer */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${
            mobileOpen ? "max-h-[400px] opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <div className="px-5 pb-5 pt-2 flex flex-col gap-1 border-t border-border/20 bg-background/60 backdrop-blur-xl">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center px-4 py-3 rounded-xl text-sm font-bold text-muted-foreground hover:text-foreground hover:bg-white/5 transition-all duration-200"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-3 pt-3 border-t border-border/20 flex flex-col gap-2">
              {!loading &&
                (user ? (
                  <>
                    <Link
                      to="/dashboard"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-bold text-muted-foreground hover:text-foreground hover:bg-white/5 transition-all"
                    >
                      <LayoutDashboard className="size-4" />
                      Dashboard
                    </Link>
                    <Link
                      to="/settings"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-bold text-muted-foreground hover:text-foreground hover:bg-white/5 transition-all"
                    >
                      <Settings className="size-4" />
                      Settings
                    </Link>
                    <button
                      onClick={() => {
                        supabase.auth.signOut();
                        setMobileOpen(false);
                      }}
                      className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-bold text-destructive hover:bg-destructive/10 transition-all text-left"
                    >
                      <LogOut className="size-4" />
                      Sign out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/auth"
                      search={{ mode: "signin" }}
                      onClick={() => setMobileOpen(false)}
                    >
                      <Button variant="secondary" className="w-full justify-start gap-2" size="sm">
                        <LogIn className="size-4" /> Sign in
                      </Button>
                    </Link>
                    <Link to="/auth" onClick={() => setMobileOpen(false)}>
                      <Button className="w-full justify-start gap-2" size="sm">
                        <UserPlus className="size-4" /> Get started free
                      </Button>
                    </Link>
                  </>
                ))}
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}
