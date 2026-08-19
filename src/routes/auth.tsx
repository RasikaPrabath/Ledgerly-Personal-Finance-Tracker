import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Wallet,
  Mail,
  Lock,
  User,
  Sparkles,
  BarChart3,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

import { bootstrapUser } from "@/lib/finance.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

const searchSchema = z
  .object({
    mode: z.enum(["signin", "signup"]).optional(),
  })
  .passthrough();

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>) => searchSchema.parse(search),
  head: () => ({
    meta: [
      { title: "Sign in — Ledgerly" },
      {
        name: "description",
        content: "Sign in or create a Ledgerly account to track spending, budgets and cash flow.",
      },
      { property: "og:title", content: "Sign in — Ledgerly" },
      {
        property: "og:description",
        content: "Access your spending dashboard, budgets and AI monthly reviews.",
      },
    ],
  }),
  component: AuthPage,
});

const credentials = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email address is required")
    .email("Enter a valid email address")
    .max(255, "Email address too long"),
  password: z
    .string()
    .min(1, "Password is required")
    .min(6, "Password must be at least 6 characters")
    .max(72, "Password cannot exceed 72 characters"),
  name: z.string().trim().max(60, "Name cannot exceed 60 characters").optional(),
});

function AuthPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const search = Route.useSearch();
  const [mode, setMode] = useState<"signin" | "signup">(
    search?.mode === "signin" ? "signin" : "signup",
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [checkEmail, setCheckEmail] = useState(false);

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) {
          supabase.auth.signOut();
          return;
        }
        if (data.session?.user) {
          window.location.href = "/dashboard";
        }
      })
      .catch(() => {
        supabase.auth.signOut();
      });
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    const parsed = credentials.safeParse({ email, password, name });
    if (!parsed.success) {
      const errors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as string;
        if (field && !errors[field]) {
          errors[field] = issue.message;
        }
      }
      setFieldErrors(errors);
      toast.error(parsed.error.issues[0]?.message ?? "Please check the form for errors");
      return;
    }
    setBusy(true);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: parsed.data.email,
          password: parsed.data.password,
          options: {
            emailRedirectTo: `${window.location.origin}/dashboard`,
            data: { display_name: parsed.data.name || null },
          },
        });
        if (error) throw error;
        if (!data.session) {
          setCheckEmail(true);
          return;
        }
        await bootstrapUser({ data: { display_name: parsed.data.name || null } });
        queryClient.invalidateQueries();
        await new Promise((r) => setTimeout(r, 400));
        window.location.href = "/dashboard";
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: parsed.data.email,
          password: parsed.data.password,
        });
        if (error) throw error;
        await bootstrapUser({ data: {} });
        queryClient.invalidateQueries();
        await new Promise((r) => setTimeout(r, 400));
        window.location.href = "/dashboard";
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Something went wrong";
      if (
        msg.toLowerCase().includes("already registered") ||
        msg.toLowerCase().includes("already in use") ||
        msg.toLowerCase().includes("already exists")
      ) {
        toast.error("Account already exists for this email. Switched to Sign In mode.");
        setMode("signin");
      } else {
        toast.error(msg);
      }
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    setBusy(true);
    try {
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${origin}/dashboard`,
          queryParams: {
            prompt: "select_account",
          },
        },
      });
      if (error) {
        console.error("Google OAuth error:", error);
        toast.error(error.message || "Google sign-in failed. Please check Supabase configuration.");
        return;
      }
      if (data?.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      console.error("Google OAuth exception:", err);
      toast.error(err instanceof Error ? err.message : "Google sign-in failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="dark min-h-screen flex flex-col text-foreground relative">
      {/* ── Full-viewport background: grid + glows behind everything including navbar ── */}
      <div className="fixed inset-0 -z-10 bg-black creato-bg">
        <div className="absolute top-[5%] left-[10%] w-[550px] h-[550px] rounded-full bg-violet-600/[0.25] blur-[140px] pointer-events-none" />
        <div className="absolute bottom-[5%] right-[10%] w-[600px] h-[600px] rounded-full bg-indigo-500/[0.22] blur-[150px] pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] rounded-full bg-violet-500/[0.18] blur-[130px] pointer-events-none" />
      </div>

      <Navbar isLanding hideThemeToggle />

      <main className="flex-1 flex items-center justify-center pt-12 pb-56 sm:pt-16 sm:pb-24 lg:py-12 px-4 sm:px-6 relative overflow-hidden">
        {/* Full Screen Background Image - ONLY ON MOBILE (lg:hidden) */}
        <img
          src="/images/login_desktop_banner.png"
          alt="Mobile Login Background"
          className="lg:hidden absolute inset-0 w-full h-full object-cover object-center opacity-85 pointer-events-none"
        />
        {/* Soft Overlay - ONLY ON MOBILE (lg:hidden) */}
        <div className="lg:hidden absolute inset-0 bg-gradient-to-b from-slate-950/90 via-slate-950/70 to-black/90 pointer-events-none" />

        {/* Glows are now in the fixed background layer above — no duplicates here */}

        <div className="w-full max-w-md lg:max-w-5xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Desktop Visual Banner Column */}
          <div className="hidden lg:flex lg:col-span-7 flex-col justify-between relative rounded-3xl overflow-hidden border border-border shadow-2xl p-8 bg-card min-h-[580px] group">
            {/* Desktop Card Background Image */}
            <img
              src="/images/login_desktop_banner.png"
              alt="Ledgerly Desktop Banner"
              className="absolute inset-0 w-full h-full object-cover object-center opacity-90 transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-black/20 pointer-events-none" />

            <div />

            {/* Bottom Content / Highlights */}
            <div className="relative z-10 space-y-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/40 border border-primary/20 text-primary text-xs font-semibold backdrop-blur-md">
                  <Sparkles className="size-3.5" />
                  <span>Next-Gen Financial Intelligence</span>
                </div>
                <h1 className="text-2xl xl:text-3xl font-black text-white leading-tight drop-shadow-md">
                  Take Full Command of Your Money & Spending.
                </h1>
                <p className="text-xs text-gray-200 leading-relaxed max-w-md drop-shadow-sm font-medium">
                  Track budgets, analyze monthly cashflows, and get automated AI financial reviews
                  tailored for your goals.
                </p>
              </div>

              {/* Feature Points Grid */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-3 rounded-2xl bg-black/40 border border-primary/20 backdrop-blur-md flex items-center gap-2.5">
                  <div className="size-8 rounded-xl bg-primary/20 text-primary flex items-center justify-center shrink-0">
                    <BarChart3 className="size-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">Smart Analytics</p>
                    <p className="text-[10px] text-gray-300">Real-time spend insights</p>
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-black/40 border border-primary/20 backdrop-blur-md flex items-center gap-2.5">
                  <div className="size-8 rounded-xl bg-primary/20 text-primary flex items-center justify-center shrink-0">
                    <ShieldCheck className="size-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">Bank-Grade</p>
                    <p className="text-[10px] text-gray-300">Secure 256-bit encryption</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Form Container Column */}
          <div className="w-full lg:col-span-5 flex flex-col justify-center">
            <div className="bg-black/55 lg:bg-black/20 backdrop-blur-2xl rounded-[2rem] p-6 sm:p-8 border border-white/10 shadow-2xl shadow-black/25 flex flex-col justify-between">
              {checkEmail ? (
                <div className="space-y-4 text-center py-4">
                  <div className="mx-auto size-14 rounded-2xl bg-primary text-white flex items-center justify-center mb-2 shadow-md shadow-primary/20">
                    <Mail className="size-7" />
                  </div>
                  <h1 className="text-2xl font-black text-foreground">Check your email</h1>
                  <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                    We sent a confirmation link to{" "}
                    <span className="text-primary font-bold">{email}</span>. Click it to activate
                    your account, then return to sign in.
                  </p>
                  <Button
                    className="w-full mt-3 h-12 bg-gradient-to-r from-violet-650 to-indigo-650 hover:brightness-110 text-white font-extrabold text-xs sm:text-sm rounded-full transition-all shadow-[0_4px_20px_rgba(139,92,246,0.3)] active:scale-[0.98] cursor-pointer border-0"
                    onClick={() => {
                      setCheckEmail(false);
                      setMode("signin");
                    }}
                  >
                    Back to sign in
                  </Button>
                </div>
              ) : (
                <>
                  {/* Header */}
                  <div className="text-center mb-5">
                    <div className="inline-flex lg:hidden items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[11px] font-semibold mb-2">
                      <Sparkles className="size-3.5" />
                      <span>Ledgerly Mobile</span>
                    </div>
                    <h2 className="text-2xl font-bold text-foreground tracking-tight">
                      {mode === "signup" ? "Create Account" : "Welcome Back"}
                    </h2>
                    <p className="text-xs text-muted-foreground font-normal mt-1">
                      {mode === "signup"
                        ? "Start tracking your spending in seconds."
                        : "Sign in to manage your budget and cash flow."}
                    </p>
                  </div>

                  {/* Mode Selector Tabs */}
                  <div className="grid grid-cols-2 p-1 bg-white/5 rounded-2xl border border-white/8 mb-5">
                    <button
                      type="button"
                      onClick={() => setMode("signin")}
                      className={`py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${mode === "signin"
                        ? "bg-white/10 text-white shadow-sm border border-violet-500/35"
                        : "text-muted-foreground hover:text-foreground"
                        }`}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode("signup")}
                      className={`py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${mode === "signup"
                        ? "bg-white/10 text-white shadow-sm border border-violet-500/35"
                        : "text-muted-foreground hover:text-foreground"
                        }`}
                    >
                      Create Account
                    </button>
                  </div>

                  <form onSubmit={submit} className="space-y-4">
                    {mode === "signup" && (
                      <div className="space-y-1.5">
                        <Label htmlFor="name" className="text-xs font-semibold text-foreground">
                          Full Name
                        </Label>
                        <div className="relative group">
                          <User className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground group-focus-within:text-violet-400 transition-colors pointer-events-none" />
                          <Input
                            id="name"
                            value={name}
                            onChange={(e) => {
                              setName(e.target.value);
                              if (fieldErrors["name"])
                                setFieldErrors((prev) => ({ ...prev, name: "" }));
                            }}
                            placeholder="Nimal Perera"
                            maxLength={60}
                            className={`pl-10 h-12 dark:bg-white/[0.02] bg-background border border-white/10 shadow-2xs hover:border-white/15 focus-visible:ring-2 focus-visible:ring-violet-500/20 focus-visible:border-violet-500/60 focus:dark:bg-white/[0.05] text-foreground font-medium text-base sm:text-sm placeholder:text-muted-foreground rounded-2xl transition-all ${fieldErrors["name"] ? "border-red-500 ring-2 ring-red-500/20" : ""
                              }`}
                          />
                        </div>
                        {fieldErrors["name"] && (
                          <p className="text-[10px] font-semibold text-red-500 mt-0.5">
                            {fieldErrors["name"]}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <Label htmlFor="email" className="text-xs font-semibold text-foreground">
                        Email Address
                      </Label>
                      <div className="relative group">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground group-focus-within:text-violet-400 transition-colors pointer-events-none" />
                        <Input
                          id="email"
                          type="email"
                          autoComplete="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (fieldErrors["email"])
                              setFieldErrors((prev) => ({ ...prev, email: "" }));
                          }}
                          placeholder="you@example.com"
                          maxLength={255}
                          required
                          className={`pl-10 h-12 dark:bg-white/[0.02] bg-background border border-white/10 shadow-2xs hover:border-white/15 focus-visible:ring-2 focus-visible:ring-violet-500/20 focus-visible:border-violet-500/60 focus:dark:bg-white/[0.05] text-foreground font-medium text-base sm:text-sm placeholder:text-muted-foreground rounded-2xl transition-all ${fieldErrors["email"] ? "border-red-500 ring-2 ring-red-500/20" : ""
                            }`}
                        />
                      </div>
                      {fieldErrors["email"] && (
                        <p className="text-[10px] font-semibold text-red-500 mt-0.5">
                          {fieldErrors["email"]}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <Label htmlFor="password" className="text-xs font-semibold text-foreground">
                          Password
                        </Label>
                        {mode === "signin" && (
                          <a
                            href="#"
                            className="text-[11px] font-medium text-violet-400 hover:text-violet-300 hover:underline transition-colors"
                          >
                            Forgot password?
                          </a>
                        )}
                      </div>
                      <div className="relative group">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground group-focus-within:text-violet-400 transition-colors pointer-events-none" />
                        <Input
                          id="password"
                          type="password"
                          autoComplete={mode === "signup" ? "new-password" : "current-password"}
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            if (fieldErrors["password"])
                              setFieldErrors((prev) => ({ ...prev, password: "" }));
                          }}
                          placeholder="••••••••"
                          maxLength={72}
                          required
                          className={`pl-10 h-12 dark:bg-white/[0.02] bg-background border border-white/10 shadow-2xs hover:border-white/15 focus-visible:ring-2 focus-visible:ring-violet-500/20 focus-visible:border-violet-500/60 focus:dark:bg-white/[0.05] text-foreground font-medium text-base sm:text-sm placeholder:text-muted-foreground rounded-2xl transition-all ${fieldErrors["password"] ? "border-red-500 ring-2 ring-red-500/20" : ""
                            }`}
                        />
                      </div>
                      {fieldErrors["password"] && (
                        <p className="text-[10px] font-semibold text-red-500 mt-0.5">
                          {fieldErrors["password"]}
                        </p>
                      )}
                    </div>

                    <Button
                      type="submit"
                      className="w-full h-12 mt-3 bg-gradient-to-r from-violet-650 to-indigo-650 hover:brightness-110 text-white font-extrabold text-xs sm:text-sm rounded-full transition-all shadow-[0_4px_20px_rgba(139,92,246,0.3)] active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 border-0"
                      disabled={busy}
                    >
                      <span>{mode === "signup" ? "Create Account" : "Sign In"}</span>
                      <ArrowRight className="size-4" />
                    </Button>
                  </form>

                  <div className="my-4 flex items-center gap-3 text-xs font-normal text-muted-foreground">
                    <span className="h-px flex-1 bg-gray-200/80" />
                    or continue with
                    <span className="h-px flex-1 bg-gray-200/80" />
                  </div>

                  <button
                    type="button"
                    className="w-full h-11 bg-white/5 hover:bg-white/8 border border-white/10 text-foreground rounded-full transition-all active:scale-[0.98] flex items-center justify-center font-bold text-xs gap-2.5 shadow-xs cursor-pointer"
                    onClick={google}
                    disabled={busy}
                  >
                    <svg
                      className="size-4"
                      aria-hidden="true"
                      focusable="false"
                      data-prefix="fab"
                      data-icon="google"
                      role="img"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 488 512"
                    >
                      <path
                        fill="currentColor"
                        d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"
                      ></path>
                    </svg>
                    Google Workspace
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </main>

      <div className="bg-black creato-bg border-t border-white/5">
        <Footer isLanding />
      </div>
    </div>
  );
}
