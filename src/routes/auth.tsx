import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Wallet, Mail, Lock, User, Sparkles } from "lucide-react";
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
        // Clear stale/corrupted local storage tokens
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
        // Wait for Supabase to fully persist the session before navigating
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
        // Wait for Supabase to fully persist the session before navigating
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
    <div className="min-h-screen flex flex-col grid-noise bg-background">
      <Navbar />

      <main className="flex-1 flex items-center justify-center py-16 px-5 relative overflow-hidden">
        {/* Ambient Blur Glowing Blobs */}
        <div className="absolute top-[20%] left-[20%] w-72 h-72 bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-[20%] right-[20%] w-80 h-80 bg-chart-5/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="w-full max-w-md relative z-10">
          <div className="glass-card p-8 sm:p-10 rounded-2xl shadow-2xl transition-all duration-300">
            {checkEmail ? (
              <div className="space-y-4 text-center">
                <div className="mx-auto w-12 h-12 rounded-full bg-primary/15 flex items-center justify-center text-primary mb-2">
                  <Mail className="h-6 w-6" />
                </div>
                <h1 className="text-2xl font-bold tracking-tight">Check your email</h1>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  We sent a confirmation link to <span className="text-foreground font-semibold">{email}</span>.
                  Click it to activate your account, then come back and sign in.
                </p>
                <Button
                  variant="secondary"
                  className="w-full mt-4 h-11 transition-all duration-300 active:scale-[0.98]"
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
                <div className="text-center mb-8">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-medium mb-3">
                    <Sparkles className="h-3.5 w-3.5" />
                    Ledgerly Secure Auth
                  </div>
                  <h1 className="text-2xl font-bold tracking-tight">
                    {mode === "signup" ? "Create your account" : "Welcome back"}
                  </h1>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {mode === "signup"
                      ? "Start tracking spending in under a minute."
                      : "Sign in to access your personal dashboard."}
                  </p>
                </div>

                <form onSubmit={submit} className="space-y-5">
                  {mode === "signup" && (
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-xs font-semibold tracking-wide uppercase text-muted-foreground/80">Name</Label>
                      <div className="relative">
                        <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/75 pointer-events-none" />
                        <Input
                          id="name"
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value);
                            if (fieldErrors["name"]) setFieldErrors((prev) => ({ ...prev, name: "" }));
                          }}
                          placeholder="Nimal Perera"
                          maxLength={60}
                          className={`pl-10 h-11 bg-black/20 border-border/60 placeholder:text-muted-foreground/45 focus-visible:ring-primary/40 transition-all duration-200 ${
                            fieldErrors["name"] ? "border-destructive focus-visible:ring-destructive" : ""
                          }`}
                        />
                      </div>
                      {fieldErrors["name"] && (
                        <p className="text-xs font-semibold text-destructive mt-1">{fieldErrors["name"]}</p>
                      )}
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-xs font-semibold tracking-wide uppercase text-muted-foreground/80">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/75 pointer-events-none" />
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
                        className={`pl-10 h-11 bg-black/20 border-border/60 placeholder:text-muted-foreground/45 focus-visible:ring-primary/40 transition-all duration-200 ${
                          fieldErrors["email"] ? "border-destructive focus-visible:ring-destructive" : ""
                        }`}
                      />
                    </div>
                    {fieldErrors["email"] && (
                      <p className="text-xs font-semibold text-destructive mt-1">{fieldErrors["email"]}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <Label htmlFor="password" className="text-xs font-semibold tracking-wide uppercase text-muted-foreground/80">Password</Label>
                      {mode === "signin" && (
                        <a href="#" className="text-xs text-primary/80 hover:text-primary transition-colors hover:underline">
                          Forgot password?
                        </a>
                      )}
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/75 pointer-events-none" />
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
                        className={`pl-10 h-11 bg-black/20 border-border/60 placeholder:text-muted-foreground/45 focus-visible:ring-primary/40 transition-all duration-200 ${
                          fieldErrors["password"] ? "border-destructive focus-visible:ring-destructive" : ""
                        }`}
                      />
                    </div>
                    {fieldErrors["password"] && (
                      <p className="text-xs font-semibold text-destructive mt-1">{fieldErrors["password"]}</p>
                    )}
                  </div>

                  <Button type="submit" className="w-full h-11 mt-2 text-xs font-semibold tracking-wider uppercase transition-all duration-300 active:scale-[0.98] shadow-lg shadow-primary/10 hover:shadow-primary/20" disabled={busy}>
                    {mode === "signup" ? "Create account" : "Sign in"}
                  </Button>
                </form>

                <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="h-px flex-1 bg-border/50" />
                  or continue with
                  <span className="h-px flex-1 bg-border/50" />
                </div>

                <Button
                  variant="secondary"
                  className="w-full h-11 bg-black/25 hover:bg-black/35 border border-border/40 hover:border-border/80 transition-all duration-300 active:scale-[0.98] flex items-center justify-center font-medium gap-2"
                  onClick={google}
                  disabled={busy}
                >
                  <svg className="h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
                    <path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"></path>
                  </svg>
                  Google Workspace
                </Button>

                <p className="mt-8 text-center text-sm text-muted-foreground">
                  {mode === "signup" ? "Already have an account?" : "New to Ledgerly?"}{" "}
                  <button
                    type="button"
                    className="font-semibold text-primary hover:text-primary/80 transition-colors hover:underline"
                    onClick={() => setMode(mode === "signup" ? "signin" : "signup")}
                  >
                    {mode === "signup" ? "Sign in instead" : "Create an account"}
                  </button>
                </p>
              </>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
