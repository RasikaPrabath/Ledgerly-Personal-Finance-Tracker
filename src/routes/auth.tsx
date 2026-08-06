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

      <main className="flex-1 flex items-center justify-center py-10 px-4 sm:px-6 relative overflow-hidden">
        {/* Subtle Ambient Gradient Glow Backgrounds */}
        <div className="absolute top-[15%] left-[20%] size-96 bg-[#00846B]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-[15%] right-[20%] size-96 bg-[#00D09C]/15 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-md mx-auto relative z-10">
          <div className="bg-white rounded-3xl md:rounded-none p-6 sm:p-8 border border-[#d2e9e2] shadow-xl backdrop-blur-xs">
            {checkEmail ? (
              <div className="space-y-4 text-center py-2">
                <div className="mx-auto size-12 rounded-2xl md:rounded-none bg-[#e6f7f2] text-[#00846B] flex items-center justify-center mb-1">
                  <Mail className="size-6" />
                </div>
                <h1 className="text-xl font-black text-[#0f3830]">Check your email</h1>
                <p className="text-xs text-gray-600 leading-relaxed font-medium">
                  We sent a confirmation link to <span className="text-[#00846B] font-bold">{email}</span>.
                  Click it to activate your account, then return to sign in.
                </p>
                <Button
                  className="w-full mt-2 h-10 bg-[#00846B] hover:bg-[#00705a] text-white font-bold text-xs rounded-xl md:rounded-none transition-all shadow-md active:scale-[0.98] cursor-pointer"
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
                  <h2 className="text-xl font-black text-[#0f3830]">
                    {mode === "signup" ? "Create your account" : "Welcome back"}
                  </h2>
                  <p className="text-xs text-gray-500 font-medium mt-0.5">
                    {mode === "signup"
                      ? "Start tracking spending in under a minute."
                      : "Sign in to access your personal finance dashboard."}
                  </p>
                </div>

                {/* Mode Selector Tabs */}
                <div className="grid grid-cols-2 p-1 bg-[#f4faf8] rounded-2xl md:rounded-none border border-[#d2e9e2] mb-5">
                  <button
                    type="button"
                    onClick={() => setMode("signin")}
                    className={`py-2 text-xs font-bold rounded-xl md:rounded-none transition-all cursor-pointer ${mode === "signin"
                        ? "bg-white text-[#00846B] shadow-sm border border-[#d2e9e2]"
                        : "text-gray-500 hover:text-gray-700"
                      }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("signup")}
                    className={`py-2 text-xs font-bold rounded-xl md:rounded-none transition-all cursor-pointer ${mode === "signup"
                        ? "bg-white text-[#00846B] shadow-sm border border-[#d2e9e2]"
                        : "text-gray-500 hover:text-gray-700"
                      }`}
                  >
                    Create Account
                  </button>
                </div>

                <form onSubmit={submit} className="space-y-3.5">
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
                          className={`pl-10 h-10.5 sm:h-11 bg-[#f8faf9] border border-[#d2e9e2] text-[#0f3830] font-semibold text-xs sm:text-sm placeholder:text-gray-400 focus-visible:ring-[#00846B]/30 focus-visible:border-[#00846B] rounded-xl md:rounded-none transition-all ${fieldErrors["name"] ? "border-red-500 focus-visible:ring-red-400" : ""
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
                        className={`pl-10 h-10.5 sm:h-11 bg-[#f8faf9] border border-[#d2e9e2] text-[#0f3830] font-semibold text-xs sm:text-sm placeholder:text-gray-400 focus-visible:ring-[#00846B]/30 focus-visible:border-[#00846B] rounded-xl md:rounded-none transition-all ${fieldErrors["email"] ? "border-red-500 focus-visible:ring-red-400" : ""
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
                        className={`pl-10 h-10.5 sm:h-11 bg-[#f8faf9] border border-[#d2e9e2] text-[#0f3830] font-semibold text-xs sm:text-sm placeholder:text-gray-400 focus-visible:ring-[#00846B]/30 focus-visible:border-[#00846B] rounded-xl md:rounded-none transition-all ${fieldErrors["password"] ? "border-red-500 focus-visible:ring-red-400" : ""
                          }`}
                      />
                    </div>
                    {fieldErrors["password"] && (
                      <p className="text-[10px] font-bold text-red-500 mt-0.5">{fieldErrors["password"]}</p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-10.5 sm:h-11 mt-1 bg-[#00846B] hover:bg-[#00705a] text-white font-bold text-xs sm:text-sm tracking-wider uppercase rounded-xl md:rounded-none transition-all shadow-md active:scale-[0.98] cursor-pointer"
                    disabled={busy}
                  >
                    {mode === "signup" ? "Create Account" : "Sign In"}
                  </Button>
                </form>

                <div className="my-4 flex items-center gap-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  <span className="h-px flex-1 bg-gray-200" />
                  or continue with
                  <span className="h-px flex-1 bg-gray-200" />
                </div>

                <button
                  type="button"
                  className="w-full h-10 bg-white hover:bg-gray-50 border border-gray-300 text-[#0f3830] rounded-xl md:rounded-none transition-all active:scale-[0.98] flex items-center justify-center font-bold text-xs gap-2 shadow-xs cursor-pointer"
                  onClick={google}
                  disabled={busy}
                >
                  <svg className="size-3.5" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
                    <path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"></path>
                  </svg>
                  Google Workspace
                </button>
              </>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

