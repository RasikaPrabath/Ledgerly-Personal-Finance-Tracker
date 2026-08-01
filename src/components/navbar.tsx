import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import {
  Wallet,
  ArrowRight,
  LogIn,
  LogOut,
  UserPlus,
  LayoutDashboard,
  Settings,
  User as UserIcon,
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

export function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      subscription.unsubscribe();
    };
  }, []);

  return (
    <nav
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? "glass-nav border-b border-border/30 shadow-2xl shadow-black/40"
          : "bg-background/20 border-b border-white/5 backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 lg:px-8 py-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-tr from-primary/10 to-primary/30 text-primary border border-primary/30 group-hover:border-primary/60 group-hover:scale-[1.05] transition-all duration-300 shadow-md">
            <Wallet className="size-4" />
          </span>
          <span className="font-black tracking-tight text-lg bg-clip-text text-transparent bg-gradient-to-r from-foreground via-foreground to-primary/80 group-hover:to-primary transition-all duration-300">
            Ledgerly
          </span>
        </Link>

        {/* Nav links */}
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

        {/* Auth CTA */}
        <div className="flex items-center gap-3">
          {!loading &&
            (user ? (
              <div className="flex items-center gap-3">
                <Link
                  to="/dashboard"
                  className="text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground hover:bg-white/5 px-3 py-2 rounded-lg transition-all duration-200 hidden sm:inline-flex"
                >
                  Dashboard
                </Link>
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
                    className="w-56 mt-2 bg-background border border-border/40 shadow-xl rounded-xl"
                  >
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-xs font-medium leading-none text-muted-foreground">
                          Signed in as
                        </p>
                        <p className="text-sm font-semibold leading-none text-foreground truncate">
                          {user.email}
                        </p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator className="border-t border-border/30" />
                    <DropdownMenuItem asChild className="focus:bg-white/5 cursor-pointer rounded-lg">
                      <Link to="/dashboard" className="flex items-center w-full">
                        <LayoutDashboard className="mr-2 size-4 text-muted-foreground" />
                        <span>Dashboard</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="focus:bg-white/5 cursor-pointer rounded-lg">
                      <Link to="/dashboard" className="flex items-center w-full">
                        <Settings className="mr-2 size-4 text-muted-foreground" />
                        <span>Settings</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="border-t border-border/30" />
                    <DropdownMenuItem
                      onClick={() => supabase.auth.signOut()}
                      className="focus:bg-destructive/10 focus:text-destructive text-destructive cursor-pointer rounded-lg"
                    >
                      <LogOut className="mr-2 size-4" />
                      <span>Sign out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : (
              <div className="flex items-center gap-3">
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
                    <DropdownMenuItem asChild className="focus:bg-white/5 cursor-pointer rounded-lg">
                      <Link to="/auth" search={{ mode: "signin" }} className="flex items-center w-full">
                        <LogIn className="mr-2 size-4 text-muted-foreground" />
                        <span>Sign in</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="focus:bg-white/5 cursor-pointer rounded-lg">
                      <Link to="/auth" className="flex items-center w-full">
                        <UserPlus className="mr-2 size-4 text-muted-foreground" />
                        <span>Get started</span>
                      </Link>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ))}
        </div>
      </div>
    </nav>
  );
}
