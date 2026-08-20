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
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  CheckCircle,
} from "lucide-react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

import { bootstrapUser } from "@/lib/finance.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const searchSchema = z
  .object({
    mode: z.enum(["signin", "signup", "reset"]).optional(),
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
  confirmPassword: z.string().optional(),
  name: z.string().trim().max(60, "Name cannot exceed 60 characters").optional(),
});

function AuthPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const search = Route.useSearch();
  const [mode, setMode] = useState<"signin" | "signup" | "reset">(
    search?.mode === "reset" ? "reset" : search?.mode === "signin" ? "signin" : "signup",
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");
  const [rememberMe, setRememberMe] = useState(true);

  // Field visibility states
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Reset password states (when coming from email link)
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);

  // Forgot password modal state
  const [isForgotOpen, setIsForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotBusy, setForgotBusy] = useState(false);
  const [forgotSuccess, setForgotSuccess] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [checkEmail, setCheckEmail] = useState(false);

  useEffect(() => {
    // Check URL hash for recovery token or reset parameter
    const isRecoveryHash =
      typeof window !== "undefined" && window.location.hash.includes("type=recovery");
    if (isRecoveryHash || search?.mode === "reset") {
      setMode("reset");
    }

    const { data: authListener } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setMode("reset");
      }
    });

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) {
          supabase.auth.signOut();
          return;
        }
        // Redirect to dashboard ONLY if user is already logged in AND NOT in password reset mode
        if (data.session?.user && !isRecoveryHash && search?.mode !== "reset") {
          window.location.href = "/dashboard";
        }
      })
      .catch(() => {
        supabase.auth.signOut();
      });

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, [search?.mode]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});

    const parsed = credentials.safeParse({ email, password, confirmPassword, name });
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

    if (mode === "signup" && password !== confirmPassword) {
      setFieldErrors((prev) => ({ ...prev, confirmPassword: "Passwords do not match" }));
      toast.error("Passwords do not match");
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

  // Handle password update after clicking email recovery link
  async function handleResetSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});

    if (!newPassword || newPassword.length < 6) {
      setFieldErrors({ newPassword: "Password must be at least 6 characters" });
      toast.error("Password must be at least 6 characters");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setFieldErrors({ confirmNewPassword: "Passwords do not match" });
      toast.error("Passwords do not match");
      return;
    }

    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;

      toast.success("Password updated successfully! Welcome back.");
      await bootstrapUser({ data: {} });
      queryClient.invalidateQueries();
      await new Promise((r) => setTimeout(r, 400));
      window.location.href = "/dashboard";
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update password");
    } finally {
      setBusy(false);
    }
  }

  async function handleForgotPassword(e: React.FormEvent) {
    e.preventDefault();
    if (!forgotEmail || !forgotEmail.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }
    setForgotBusy(true);
    try {
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const { error } = await supabase.auth.resetPasswordForEmail(forgotEmail, {
        redirectTo: `${origin}/auth?mode=reset`,
      });
      if (error) throw error;
      setForgotSuccess(true);
      toast.success("Password reset instructions sent to your email!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send reset email");
    } finally {
      setForgotBusy(false);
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
    <div className="dark min-h-screen flex flex-col text-foreground relative creato-bg overflow-x-clip">
      {/* ── Ambient Deep Blue Glows ── */}
      <div className="absolute top-[5%] left-[5%] w-[280px] h-[280px] sm:w-[600px] sm:h-[600px] rounded-full bg-blue-600/[0.05] blur-[100px] sm:blur-[180px] pointer-events-none z-0" />
      <div className="absolute bottom-[5%] right-[5%] w-[280px] h-[280px] sm:w-[650px] sm:h-[650px] rounded-full bg-indigo-700/[0.04] blur-[100px] sm:blur-[190px] pointer-events-none z-0" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[280px] h-[280px] sm:w-[600px] sm:h-[600px] rounded-full bg-blue-500/[0.035] blur-[90px] sm:blur-[170px] pointer-events-none z-0" />

      <Navbar isLanding hideThemeToggle />

      <main className="flex-1 flex items-center justify-center py-6 sm:py-16 lg:py-12 px-4 sm:px-6 relative">
        <div className="w-full max-w-md lg:max-w-5xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Desktop Visual Banner Column */}
          <div className="hidden lg:flex lg:col-span-7 flex-col justify-between relative rounded-3xl overflow-hidden border border-white/10 shadow-xl p-8 bg-white/[0.02] backdrop-blur-xl min-h-[520px] group">
            <img
              src="/images/login_desktop_banner.png"
              alt="Ledgerly Desktop Banner"
              className="absolute inset-0 w-full h-full object-cover object-center opacity-80 transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-slate-950/20 pointer-events-none" />

            <div />

            {/* Bottom Content / Highlights */}
            <div className="relative z-10 space-y-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-cyan-400 text-xs font-semibold backdrop-blur-md">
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
                <div className="p-3 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-md flex items-center gap-2.5">
                  <div className="size-8 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center shrink-0">
                    <BarChart3 className="size-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">Smart Analytics</p>
                    <p className="text-[10px] text-gray-300">Real-time spend insights</p>
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-md flex items-center gap-2.5">
                  <div className="size-8 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center shrink-0">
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
            <div className="flex flex-col justify-between p-2">
              {checkEmail ? (
                <div className="space-y-4 text-center py-4">
                  <div className="mx-auto size-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center mb-2 shadow-md shadow-blue-600/20">
                    <Mail className="size-7" />
                  </div>
                  <h1 className="text-2xl font-black text-white">Check your email</h1>
                  <p className="text-xs text-gray-300 leading-relaxed font-medium">
                    We sent a confirmation link to{" "}
                    <span className="text-cyan-400 font-bold">{email}</span>. Click it to activate
                    your account, then return to sign in.
                  </p>
                  <Button
                    className="w-full h-11 mt-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm rounded-xl transition-all active:scale-[0.98] cursor-pointer border-0 shadow-none"
                    onClick={() => {
                      setCheckEmail(false);
                      setMode("signin");
                    }}
                  >
                    Back to sign in
                  </Button>
                </div>
              ) : mode === "reset" ? (
                /* ── Reset Password Screen (When clicking email link) ── */
                <div className="space-y-5">
                  <div className="text-center">
                    <div className="mx-auto size-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center mb-3">
                      <KeyRound className="size-6" />
                    </div>
                    <h2 className="text-2xl font-bold text-white tracking-tight">
                      Set New Password
                    </h2>
                    <p className="text-xs text-gray-400 font-normal mt-1">
                      Please enter your new account password below.
                    </p>
                  </div>

                  <form onSubmit={handleResetSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="newPassword" className="text-xs font-semibold text-gray-200">
                        New Password
                      </Label>
                      <div className="relative group">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-gray-400 group-focus-within:text-cyan-400 transition-colors pointer-events-none" />
                        <Input
                          id="newPassword"
                          type={showNewPassword ? "text" : "password"}
                          value={newPassword}
                          onChange={(e) => {
                            setNewPassword(e.target.value);
                            if (fieldErrors["newPassword"])
                              setFieldErrors((prev) => ({ ...prev, newPassword: "" }));
                          }}
                          placeholder="Enter new password"
                          maxLength={72}
                          required
                          className={`pl-10 pr-10 h-11 bg-white/5 border border-white/10 text-white font-medium text-sm placeholder:text-sm placeholder:text-gray-400/35 rounded-xl ${
                            fieldErrors["newPassword"] ? "border-red-500 ring-1 ring-red-500" : ""
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors cursor-pointer"
                        >
                          {showNewPassword ? (
                            <EyeOff className="size-4" />
                          ) : (
                            <Eye className="size-4" />
                          )}
                        </button>
                      </div>
                      {fieldErrors["newPassword"] && (
                        <p className="text-[10px] font-semibold text-red-500 mt-0.5">
                          {fieldErrors["newPassword"]}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label
                        htmlFor="confirmNewPassword"
                        className="text-xs font-semibold text-gray-200"
                      >
                        Confirm New Password
                      </Label>
                      <div className="relative group">
                        <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-gray-400 group-focus-within:text-cyan-400 transition-colors pointer-events-none" />
                        <Input
                          id="confirmNewPassword"
                          type={showConfirmNewPassword ? "text" : "password"}
                          value={confirmNewPassword}
                          onChange={(e) => {
                            setConfirmNewPassword(e.target.value);
                            if (fieldErrors["confirmNewPassword"])
                              setFieldErrors((prev) => ({ ...prev, confirmNewPassword: "" }));
                          }}
                          placeholder="Re-enter new password"
                          maxLength={72}
                          required
                          className={`pl-10 pr-10 h-11 bg-white/5 border border-white/10 text-white font-medium text-sm placeholder:text-sm placeholder:text-gray-400/35 rounded-xl ${
                            fieldErrors["confirmNewPassword"]
                              ? "border-red-500 ring-1 ring-red-500"
                              : ""
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmNewPassword(!showConfirmNewPassword)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors cursor-pointer"
                        >
                          {showConfirmNewPassword ? (
                            <EyeOff className="size-4" />
                          ) : (
                            <Eye className="size-4" />
                          )}
                        </button>
                      </div>
                      {fieldErrors["confirmNewPassword"] && (
                        <p className="text-[10px] font-semibold text-red-500 mt-0.5">
                          {fieldErrors["confirmNewPassword"]}
                        </p>
                      )}
                    </div>

                    <Button
                      type="submit"
                      disabled={busy}
                      className="w-full h-11 mt-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs sm:text-sm rounded-xl transition-all flex items-center justify-center gap-2 border-0 shadow-lg shadow-blue-600/20"
                    >
                      {busy ? (
                        <>
                          <Loader2 className="size-4 animate-spin" />
                          <span>Updating Password...</span>
                        </>
                      ) : (
                        <>
                          <span>Save & Continue</span>
                          <ArrowRight className="size-4" />
                        </>
                      )}
                    </Button>
                  </form>
                </div>
              ) : (
                <>
                  {/* Header */}
                  <div className="text-center mb-5">
                    <div className="inline-flex lg:hidden items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[11px] font-semibold mb-2">
                      <Sparkles className="size-3.5" />
                      <span>Ledgerly Mobile</span>
                    </div>
                    <h2 className="text-2xl font-bold text-white tracking-tight">
                      {mode === "signup" ? "Create Account" : "Welcome Back"}
                    </h2>
                    <p className="text-xs text-gray-400 font-normal mt-1">
                      {mode === "signup"
                        ? "Start tracking your spending in seconds."
                        : "Sign in to manage your budget and cash flow."}
                    </p>
                  </div>

                  {/* Mode Selector Tabs */}
                  <div className="grid grid-cols-2 p-1 bg-transparent rounded-2xl border border-white/10 mb-5">
                    <button
                      type="button"
                      onClick={() => {
                        setMode("signin");
                        setFieldErrors({});
                      }}
                      className={`py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                        mode === "signin"
                          ? "bg-white/10 text-white shadow-sm border border-cyan-500/35"
                          : "text-gray-400 hover:text-white"
                      }`}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMode("signup");
                        setFieldErrors({});
                      }}
                      className={`py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                        mode === "signup"
                          ? "bg-white/10 text-white shadow-sm border border-cyan-500/35"
                          : "text-gray-400 hover:text-white"
                      }`}
                    >
                      Create Account
                    </button>
                  </div>

                  <form onSubmit={submit} className="space-y-4">
                    {mode === "signup" && (
                      <div className="space-y-1.5">
                        <Label htmlFor="name" className="text-xs font-semibold text-gray-200">
                          Full Name
                        </Label>
                        <div className="relative group">
                          <User className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-gray-400 group-focus-within:text-cyan-400 transition-colors pointer-events-none" />
                          <Input
                            id="name"
                            value={name}
                            onChange={(e) => {
                              setName(e.target.value);
                              if (fieldErrors["name"])
                                setFieldErrors((prev) => ({ ...prev, name: "" }));
                            }}
                            placeholder="Enter your full name"
                            maxLength={60}
                            className={`pl-10 h-11 bg-white/5 border border-white/10 shadow-none hover:border-white/20 focus-visible:ring-1 focus-visible:ring-cyan-500 focus-visible:border-cyan-500 text-white font-medium text-base sm:text-sm placeholder:text-sm placeholder:text-gray-400/35 placeholder:font-normal placeholder:tracking-wide rounded-xl transition-all ${
                              fieldErrors["name"] ? "border-red-500 ring-1 ring-red-500" : ""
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

                    {/* Email Input */}
                    <div className="space-y-1.5">
                      <Label htmlFor="email" className="text-xs font-semibold text-gray-200">
                        Email Address
                      </Label>
                      <div className="relative group">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-gray-400 group-focus-within:text-cyan-400 transition-colors pointer-events-none" />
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
                          placeholder="Enter your email address"
                          maxLength={255}
                          required
                          className={`pl-10 h-11 bg-white/5 border border-white/10 shadow-none hover:border-white/20 focus-visible:ring-1 focus-visible:ring-cyan-500 focus-visible:border-cyan-500 text-white font-medium text-base sm:text-sm placeholder:text-sm placeholder:text-gray-400/35 placeholder:font-normal placeholder:tracking-wide rounded-xl transition-all ${
                            fieldErrors["email"] ? "border-red-500 ring-1 ring-red-500" : ""
                          }`}
                        />
                      </div>
                      {fieldErrors["email"] && (
                        <p className="text-[10px] font-semibold text-red-500 mt-0.5">
                          {fieldErrors["email"]}
                        </p>
                      )}
                    </div>

                    {/* Password Input with Visibility Toggle */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <Label htmlFor="password" className="text-xs font-semibold text-gray-200">
                          Password
                        </Label>
                      </div>
                      <div className="relative group">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-gray-400 group-focus-within:text-cyan-400 transition-colors pointer-events-none" />
                        <Input
                          id="password"
                          type={showPassword ? "text" : "password"}
                          autoComplete={mode === "signup" ? "new-password" : "current-password"}
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            if (fieldErrors["password"])
                              setFieldErrors((prev) => ({ ...prev, password: "" }));
                          }}
                          placeholder="Enter your password"
                          maxLength={72}
                          required
                          className={`pl-10 pr-10 h-11 bg-white/5 border border-white/10 shadow-none hover:border-white/20 focus-visible:ring-1 focus-visible:ring-cyan-500 focus-visible:border-cyan-500 text-white font-medium text-base sm:text-sm placeholder:text-sm placeholder:text-gray-400/35 placeholder:font-normal placeholder:tracking-wide rounded-xl transition-all ${
                            fieldErrors["password"] ? "border-red-500 ring-1 ring-red-500" : ""
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors cursor-pointer"
                          aria-label={showPassword ? "Hide password" : "Show password"}
                        >
                          {showPassword ? (
                            <EyeOff className="size-4" />
                          ) : (
                            <Eye className="size-4" />
                          )}
                        </button>
                      </div>
                      {fieldErrors["password"] && (
                        <p className="text-[10px] font-semibold text-red-500 mt-0.5">
                          {fieldErrors["password"]}
                        </p>
                      )}
                    </div>

                    {/* Confirm Password (Only on Sign Up Mode) */}
                    {mode === "signup" && (
                      <div className="space-y-1.5">
                        <Label
                          htmlFor="confirmPassword"
                          className="text-xs font-semibold text-gray-200"
                        >
                          Confirm Password
                        </Label>
                        <div className="relative group">
                          <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-gray-400 group-focus-within:text-cyan-400 transition-colors pointer-events-none" />
                          <Input
                            id="confirmPassword"
                            type={showConfirmPassword ? "text" : "password"}
                            autoComplete="new-password"
                            value={confirmPassword}
                            onChange={(e) => {
                              setConfirmPassword(e.target.value);
                              if (fieldErrors["confirmPassword"])
                                setFieldErrors((prev) => ({ ...prev, confirmPassword: "" }));
                            }}
                            placeholder="Re-enter your password"
                            maxLength={72}
                            required
                            className={`pl-10 pr-10 h-11 bg-white/5 border border-white/10 shadow-none hover:border-white/20 focus-visible:ring-1 focus-visible:ring-cyan-500 focus-visible:border-cyan-500 text-white font-medium text-base sm:text-sm placeholder:text-sm placeholder:text-gray-400/35 placeholder:font-normal placeholder:tracking-wide rounded-xl transition-all ${
                              fieldErrors["confirmPassword"]
                                ? "border-red-500 ring-1 ring-red-500"
                                : ""
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors cursor-pointer"
                            aria-label={
                              showConfirmPassword
                                ? "Hide confirm password"
                                : "Show confirm password"
                            }
                          >
                            {showConfirmPassword ? (
                              <EyeOff className="size-4" />
                            ) : (
                              <Eye className="size-4" />
                            )}
                          </button>
                        </div>
                        {fieldErrors["confirmPassword"] && (
                          <p className="text-[10px] font-semibold text-red-500 mt-0.5">
                            {fieldErrors["confirmPassword"]}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Remember Me & Forgot Password Row (Only on Sign In Mode) */}
                    {mode === "signin" && (
                      <div className="flex items-center justify-between pt-1">
                        <label className="flex items-center gap-2 cursor-pointer group select-none">
                          <input
                            type="checkbox"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            className="size-4 rounded border-white/20 bg-white/5 text-cyan-500 focus:ring-cyan-500 focus:ring-offset-slate-950 accent-cyan-500 cursor-pointer"
                          />
                          <span className="text-xs text-gray-300 group-hover:text-white transition-colors font-medium">
                            Remember me
                          </span>
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setForgotEmail(email);
                            setForgotSuccess(false);
                            setIsForgotOpen(true);
                          }}
                          className="text-xs font-medium text-cyan-400 hover:text-cyan-300 hover:underline transition-colors cursor-pointer"
                        >
                          Forgot password?
                        </button>
                      </div>
                    )}

                    {/* Submit Button */}
                    <Button
                      type="submit"
                      className="w-full h-11 mt-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs sm:text-sm rounded-xl transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 border-0 shadow-lg shadow-blue-600/20"
                      disabled={busy}
                    >
                      {busy ? (
                        <>
                          <Loader2 className="size-4 animate-spin" />
                          <span>Processing...</span>
                        </>
                      ) : (
                        <>
                          <span>{mode === "signup" ? "Create Account" : "Sign In"}</span>
                          <ArrowRight className="size-4" />
                        </>
                      )}
                    </Button>
                  </form>

                  <div className="my-4 flex items-center gap-3 text-xs font-normal text-gray-400">
                    <span className="h-px flex-1 bg-white/10" />
                    or continue with
                    <span className="h-px flex-1 bg-white/10" />
                  </div>

                  {/* Social Google Login Button */}
                  <button
                    type="button"
                    className="w-full h-11 bg-transparent hover:bg-white/5 border border-white/10 text-white rounded-xl transition-all active:scale-[0.98] flex items-center justify-center font-semibold text-xs gap-2.5 shadow-none cursor-pointer"
                    onClick={google}
                    disabled={busy}
                  >
                    <svg className="size-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                    Google Workspace
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* ── World-Standard Forgot Password Modal ── */}
      <Dialog open={isForgotOpen} onOpenChange={setIsForgotOpen}>
        <DialogContent className="sm:max-w-md bg-slate-950 border border-white/10 text-white rounded-3xl backdrop-blur-2xl shadow-2xl p-6">
          <DialogHeader className="space-y-3 text-center flex flex-col items-center justify-center">
            <div className="mx-auto size-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center">
              <KeyRound className="size-6" />
            </div>
            <div className="text-center">
              <DialogTitle className="text-xl font-bold text-white text-center">
                Reset Your Password
              </DialogTitle>
              <DialogDescription className="text-xs text-gray-400 mt-1 text-center">
                Enter your email address and we'll send you instructions to reset your password.
              </DialogDescription>
            </div>
          </DialogHeader>

          {forgotSuccess ? (
            <div className="py-4 space-y-4 text-center">
              <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold flex items-center justify-center gap-2">
                <CheckCircle className="size-4 shrink-0" />
                <span>Check your inbox! Password reset link sent.</span>
              </div>
              <Button
                type="button"
                className="w-full h-11 bg-white/10 hover:bg-white/15 text-white font-semibold text-xs rounded-xl"
                onClick={() => setIsForgotOpen(false)}
              >
                Close Window
              </Button>
            </div>
          ) : (
            <form onSubmit={handleForgotPassword} className="space-y-4 mt-2">
              <div className="space-y-1.5">
                <Label htmlFor="forgotEmail" className="text-xs font-semibold text-gray-200">
                  Account Email Address
                </Label>
                <div className="relative group">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-gray-400 group-focus-within:text-cyan-400 transition-colors pointer-events-none" />
                  <Input
                    id="forgotEmail"
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="Enter your account email"
                    required
                    className="pl-10 h-11 bg-white/5 border border-white/10 text-white font-medium text-sm placeholder:text-sm placeholder:text-gray-400/35 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 w-full">
                <Button
                  type="button"
                  className="w-full h-11 bg-white/5 hover:bg-white/10 text-gray-300 font-semibold text-xs rounded-xl border border-white/10 flex items-center justify-center cursor-pointer transition-all active:scale-[0.98]"
                  onClick={() => setIsForgotOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={forgotBusy}
                  className="w-full h-11 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-2 border-0 shadow-lg shadow-blue-600/20 cursor-pointer transition-all active:scale-[0.98]"
                >
                  {forgotBusy ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <span>Send Reset Link</span>
                  )}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <div className="border-t border-white/10">
        <Footer isLanding />
      </div>
    </div>
  );
}
