import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Wallet, Mail, Lock, User, Sparkles, BarChart3, ShieldCheck, CheckCircle2, ArrowRight } from "lucide-react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

import { bootstrapUser } from "@/lib/finance.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

const searchSchema = z.object({
  mode: z.enum(["signin", "signup"]).optional(),
}).passthrough();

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
  const [mode, setMode] = useState<"signin" | "signup">(search?.mode === "signin" ? "signin" : "signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [checkEmail, setCheckEmail] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        supabase.auth.signOut();
        return;
      }
      if (data.session?.user) {
        window.location.href = "/dashboard";
      }
    }).catch(() => {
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
      if (msg.toLowerCase().includes("already registered") || msg.toLowerCase().includes("already in use") || msg.toLowerCase().includes("already exists")) {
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
    <div className="min-h-screen flex flex-col bg-[#f4faf8] text-[#0f3830]">
      <Navbar />

      <main className="flex-1 flex items-center justify-center pt-5 pb-8 lg:pt-6 lg:pb-10 px-4 sm:px-8 relative overflow-hidden">
        {/* Ambient Gradient Glow Backgrounds */}
        <div className="absolute top-[10%] left-[15%] size-96 bg-[#00846B]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-[10%] right-[15%] size-96 bg-[#00D09C]/15 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-6xl mx-auto relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center">
            {/* Desktop Left Showcase Panel */}
            <div className="hidden lg:flex lg:col-span-6 flex-col justify-center space-y-6 pr-4">
              <div className="space-y-3">
                <div className="w-fit inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#00846B]/30 bg-white/80 text-[#0f3830] text-xs font-black uppercase tracking-wider backdrop-blur-xs mb-1">
                  <Sparkles className="size-4 text-[#00846B] animate-pulse" />
                  <span>POWERED BY GEMINI 3.6 AI</span>
                </div>

                <h1 className="text-4xl lg:text-5xl font-black text-[#0f3830] leading-[1.15] tracking-tight">
                  Know exactly <span className="text-[#00846B]">where</span><br />
                  <span className="text-[#1A56DB]">your money went.</span>
                </h1>
                <p className="text-base text-gray-600 font-medium leading-relaxed max-w-lg">
                  Log spending in seconds, keep category budgets honest, let recurring bills post automatically, and receive AI-written monthly habit reviews.
                </p>
              </div>

              <div className="space-y-4 pt-2">
                <div className="flex items-center gap-4 bg-white/90 p-4 rounded-2xl border border-[#d2e9e2] shadow-xs">
                  <div className="size-11 rounded-xl bg-[#e6f7f2] text-[#00846B] flex items-center justify-center font-bold shrink-0">
                    <BarChart3 className="size-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[#0f3830]">6-Month Cash Flow Trends</h4>
                    <p className="text-xs text-gray-500 mt-0.5">Visual income vs expense charts & category donuts.</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 bg-white/90 p-4 rounded-2xl border border-[#d2e9e2] shadow-xs">
                  <div className="size-11 rounded-xl bg-[#e6f7f2] text-[#00846B] flex items-center justify-center font-bold shrink-0">
                    <Sparkles className="size-5 text-[#3b82f6]" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[#0f3830]">Gemini 3.6 AI Reviews</h4>
                    <p className="text-xs text-gray-500 mt-0.5">Personalized monthly spending analysis & action tips.</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 bg-white/90 p-4 rounded-2xl border border-[#d2e9e2] shadow-xs">
                  <div className="size-11 rounded-xl bg-[#e6f7f2] text-[#00846B] flex items-center justify-center font-bold shrink-0">
                    <ShieldCheck className="size-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[#0f3830]">Bank-Grade RLS Privacy</h4>
                    <p className="text-xs text-gray-500 mt-0.5">Database row-level security keeps records strictly private.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Auth Card Panel */}
            <div className="lg:col-span-6 w-full max-w-md mx-auto lg:max-w-none">
              {/* Mobile-only brand header */}
              <div className="lg:hidden flex items-center justify-center gap-2 mb-3">
                <span className="grid size-8 place-items-center rounded-lg bg-[#00846B] text-white font-bold shadow-xs">
                  <Wallet className="size-4.5" />
                </span>
                <span className="font-black text-xl tracking-tight text-[#0f3830]">
                  Ledgerly
                </span>
              </div>

              <div className="bg-white rounded-3xl p-5 sm:p-7 border border-[#d2e9e2] shadow-xl">
                {checkEmail ? (
                  <div className="space-y-3 text-center">
                    <div className="mx-auto size-11 rounded-2xl bg-[#e6f7f2] flex items-center justify-center text-[#00846B] mb-1">
                      <Mail className="size-5" />
                    </div>
                    <h1 className="text-lg font-black text-[#0f3830]">Check your email</h1>
                    <p className="text-xs text-gray-600 leading-relaxed font-medium">
                      We sent a confirmation link to <span className="text-[#00846B] font-bold">{email}</span>.
                      Click it to activate your account, then return to sign in.
                    </p>
                    <Button
                      className="w-full mt-2 h-9.5 bg-[#00846B] hover:bg-[#00705a] text-white font-bold text-xs rounded-xl transition-all shadow-md active:scale-[0.98]"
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
                    <div className="text-left mb-3">
                      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#e6f7f2] border border-[#b2e5d8] text-[#00846B] text-[10px] font-black uppercase tracking-wider mb-1.5">
                        <Sparkles className="size-3" />
                        <span>Ledgerly Secure Auth</span>
                      </div>
                      <h2 className="text-xl sm:text-2xl font-black text-[#0f3830] tracking-tight">
                        {mode === "signup" ? "Create your account" : "Welcome back"}
                      </h2>
                      <p className="mt-0.5 text-xs text-gray-600 font-medium">
                        {mode === "signup"
                          ? "Start tracking spending in under a minute."
                          : "Sign in to access your personal finance dashboard."}
                      </p>
                    </div>

                    <form onSubmit={submit} className="space-y-3">
                      {mode === "signup" && (
                        <div className="space-y-1">
                          <Label htmlFor="name" className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-gray-600">
                            Name
                          </Label>
                          <div className="relative">
                            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-gray-400 pointer-events-none" />
                            <Input
                              id="name"
                              value={name}
                              onChange={(e) => {
                                setName(e.target.value);
                                if (fieldErrors["name"]) setFieldErrors((prev) => ({ ...prev, name: "" }));
                              }}
                              placeholder="Nimal Perera"
                              maxLength={60}
                              className={`pl-10 h-10.5 sm:h-11 bg-[#f8faf9] border border-[#d2e9e2] text-[#0f3830] font-semibold text-xs sm:text-sm placeholder:text-gray-400 focus-visible:ring-[#00846B]/30 focus-visible:border-[#00846B] rounded-xl transition-all ${
                                fieldErrors["name"] ? "border-red-500 focus-visible:ring-red-400" : ""
                              }`}
                            />
                          </div>
                          {fieldErrors["name"] && (
                            <p className="text-[10px] font-bold text-red-500 mt-0.5">{fieldErrors["name"]}</p>
                          )}
                        </div>
                      )}

                      <div className="space-y-1">
                        <Label htmlFor="email" className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-gray-600">
                          Email Address
                        </Label>
                        <div className="relative">
                          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-gray-400 pointer-events-none" />
                          <Input
                            id="email"
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={(e) => {
                              setEmail(e.target.value);
                              if (fieldErrors["email"]) setFieldErrors((prev) => ({ ...prev, email: "" }));
                            }}
                            placeholder="you@example.com"
                            maxLength={255}
                            required
                            className={`pl-10 h-10.5 sm:h-11 bg-[#f8faf9] border border-[#d2e9e2] text-[#0f3830] font-semibold text-xs sm:text-sm placeholder:text-gray-400 focus-visible:ring-[#00846B]/30 focus-visible:border-[#00846B] rounded-xl transition-all ${
                              fieldErrors["email"] ? "border-red-500 focus-visible:ring-red-400" : ""
                            }`}
                          />
                        </div>
                        {fieldErrors["email"] && (
                          <p className="text-[10px] font-bold text-red-500 mt-0.5">{fieldErrors["email"]}</p>
                        )}
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between items-center">
                          <Label htmlFor="password" className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-gray-600">
                            Password
                          </Label>
                          {mode === "signin" && (
                            <a href="#" className="text-[10px] sm:text-xs font-bold text-[#00846B] hover:underline">
                              Forgot password?
                            </a>
                          )}
                        </div>
                        <div className="relative">
                          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-gray-400 pointer-events-none" />
                          <Input
                            id="password"
                            type="password"
                            autoComplete={mode === "signup" ? "new-password" : "current-password"}
                            value={password}
                            onChange={(e) => {
                              setPassword(e.target.value);
                              if (fieldErrors["password"]) setFieldErrors((prev) => ({ ...prev, password: "" }));
                            }}
                            placeholder="••••••••"
                            maxLength={72}
                            required
                            className={`pl-10 h-10.5 sm:h-11 bg-[#f8faf9] border border-[#d2e9e2] text-[#0f3830] font-semibold text-xs sm:text-sm placeholder:text-gray-400 focus-visible:ring-[#00846B]/30 focus-visible:border-[#00846B] rounded-xl transition-all ${
                              fieldErrors["password"] ? "border-red-500 focus-visible:ring-red-400" : ""
                            }`}
                          />
                        </div>
                        {fieldErrors["password"] && (
                          <p className="text-[10px] font-bold text-red-500 mt-0.5">{fieldErrors["password"]}</p>
                        )}
                      </div>

                      <Button
                        type="submit"
                        className="w-full h-10.5 sm:h-11 mt-1 bg-[#00846B] hover:bg-[#00705a] text-white font-bold text-xs sm:text-sm tracking-wider uppercase rounded-xl transition-all shadow-md active:scale-[0.98] cursor-pointer"
                        disabled={busy}
                      >
                        {mode === "signup" ? "Create Account" : "Sign In"}
                      </Button>
                    </form>

                    <div className="my-2.5 flex items-center gap-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      <span className="h-px flex-1 bg-gray-200" />
                      or continue with
                      <span className="h-px flex-1 bg-gray-200" />
                    </div>

                    <button
                      type="button"
                      className="w-full h-9.5 sm:h-10 bg-white hover:bg-gray-50 border border-gray-300 text-[#0f3830] rounded-xl transition-all active:scale-[0.98] flex items-center justify-center font-bold text-xs gap-2 shadow-xs cursor-pointer"
                      onClick={google}
                      disabled={busy}
                    >
                      <svg className="size-3.5" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
                        <path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"></path>
                      </svg>
                      Google Workspace
                    </button>

                    <p className="mt-3 text-center text-xs font-medium text-gray-600">
                      {mode === "signup" ? "Already have an account?" : "New to Ledgerly?"}{" "}
                      <button
                        type="button"
                        className="font-bold text-[#00846B] hover:text-[#005944] transition-colors hover:underline cursor-pointer"
                        onClick={() => setMode(mode === "signup" ? "signin" : "signup")}
                      >
                        {mode === "signup" ? "Sign in instead" : "Create an account"}
                      </button>
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

