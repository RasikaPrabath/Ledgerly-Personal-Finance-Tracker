import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { categoriesQuery, profileQuery } from "@/lib/queries";
import { createCategory, deleteAllTransactions, deleteCategory, updateProfile } from "@/lib/finance.functions";
import { categoryInput, profileInput } from "@/lib/schemas";
import { CURRENCIES } from "@/lib/money";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Ledgerly" },
      {
        name: "description",
        content:
          "Change your display name, currency, and manage the categories used across Ledgerly.",
      },
      { property: "og:title", content: "Settings — Ledgerly" },
      { property: "og:description", content: "Profile, currency and category management." },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const queryClient = useQueryClient();
  const { data: profile } = useQuery(profileQuery());
  const { data: categories = [] } = useQuery(categoriesQuery());

  const [name, setName] = useState("");
  const [currency, setCurrency] = useState("LKR");
  const [catName, setCatName] = useState("");
  const [catKind, setCatKind] = useState<"income" | "expense">("expense");
  const [catColor, setCatColor] = useState("#22c55e");
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({});
  const [catErrors, setCatErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!profile) return;
    setName(profile.display_name ?? "");
    setCurrency(profile.currency ?? "LKR");
  }, [profile]);

  const saveProfile = useServerFn(updateProfile);
  const addCategory = useServerFn(createCategory);
  const removeCategory = useServerFn(deleteCategory);

  const clearAll = useServerFn(deleteAllTransactions);
  const clearAllMutation = useMutation({
    mutationFn: () => clearAll(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["budgets"] });
      toast.success("All mock transactions cleared!");
    },
    onError: () => toast.error("Could not clear transactions"),
  });

  const profileMutation = useMutation({
    mutationFn: async () => {
      setProfileErrors({});
      const parsed = profileInput.safeParse({ display_name: name || null, currency });
      if (!parsed.success) {
        const errors: Record<string, string> = {};
        for (const issue of parsed.error.issues) {
          const field = issue.path[0] as string;
          if (field && !errors[field]) {
            errors[field] = issue.message;
          }
        }
        setProfileErrors(errors);
        throw new Error(parsed.error.issues[0]?.message ?? "Check profile form for errors");
      }
      await saveProfile({ data: parsed.data });
    },
    onSuccess: () => {
      queryClient.invalidateQueries();
      setProfileErrors({});
      toast.success("Profile updated");
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not save"),
  });

  const categoryMutation = useMutation({
    mutationFn: async () => {
      setCatErrors({});
      const parsed = categoryInput.safeParse({ name: catName, kind: catKind, color: catColor });
      if (!parsed.success) {
        const errors: Record<string, string> = {};
        for (const issue of parsed.error.issues) {
          const field = issue.path[0] as string;
          if (field && !errors[field]) {
            errors[field] = issue.message;
          }
        }
        setCatErrors(errors);
        throw new Error(parsed.error.issues[0]?.message ?? "Check category form for errors");
      }
      await addCategory({ data: parsed.data });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      setCatName("");
      setCatErrors({});
      toast.success("Category added");
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not add category"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => removeCategory({ data: { id } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Category deleted");
    },
    onError: () => toast.error("Could not delete that category"),
  });

  return (
    <AppShell title="Settings" description="Your profile, currency and categories.">
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-semibold">Profile</h2>
          <div className="mt-4 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="dname">Display name</Label>
              <Input
                id="dname"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (profileErrors["display_name"]) setProfileErrors((prev) => ({ ...prev, display_name: "" }));
                }}
                maxLength={60}
                placeholder="Nimal Perera"
                className={profileErrors["display_name"] ? "border-destructive focus-visible:ring-destructive" : ""}
              />
              {profileErrors["display_name"] && (
                <p className="text-xs font-semibold text-destructive">{profileErrors["display_name"]}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label>Currency</Label>
              <Select
                value={currency}
                onValueChange={(v) => {
                  setCurrency(v);
                  if (profileErrors["currency"]) setProfileErrors((prev) => ({ ...prev, currency: "" }));
                }}
              >
                <SelectTrigger className={profileErrors["currency"] ? "border-destructive focus-visible:ring-destructive" : ""}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {profileErrors["currency"] && (
                <p className="text-xs font-semibold text-destructive">{profileErrors["currency"]}</p>
              )}
            </div>
            <Button onClick={() => profileMutation.mutate()} disabled={profileMutation.isPending}>
              Save profile
            </Button>
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-semibold">Add a category</h2>
          <div className="mt-4 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cname">Name</Label>
              <Input
                id="cname"
                value={catName}
                onChange={(e) => {
                  setCatName(e.target.value);
                  if (catErrors["name"]) setCatErrors((prev) => ({ ...prev, name: "" }));
                }}
                maxLength={40}
                placeholder="Tuition"
                className={catErrors["name"] ? "border-destructive focus-visible:ring-destructive" : ""}
              />
              {catErrors["name"] && (
                <p className="text-xs font-semibold text-destructive">{catErrors["name"]}</p>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Kind</Label>
                <Select value={catKind} onValueChange={(v) => setCatKind(v as typeof catKind)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="expense">Expense</SelectItem>
                    <SelectItem value="income">Income</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="ccolor">Colour</Label>
                <Input
                  id="ccolor"
                  type="color"
                  value={catColor}
                  onChange={(e) => {
                    setCatColor(e.target.value);
                    if (catErrors["color"]) setCatErrors((prev) => ({ ...prev, color: "" }));
                  }}
                  className={`h-10 p-1 ${catErrors["color"] ? "border-destructive" : ""}`}
                />
                {catErrors["color"] && (
                  <p className="text-xs font-semibold text-destructive">{catErrors["color"]}</p>
                )}
              </div>
            </div>
            <Button onClick={() => categoryMutation.mutate()} disabled={categoryMutation.isPending}>
              <Plus className="size-4" /> Add category
            </Button>
          </div>
        </section>
      </div>

      <section className="mt-6 rounded-2xl border border-border bg-card p-5">
        <h2 className="font-semibold">Your categories</h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <li
              key={c.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/40 px-4 py-3"
            >
              <span className="flex min-w-0 items-center gap-3">
                <span
                  className="size-3 shrink-0 rounded-full"
                  style={{ backgroundColor: c.color }}
                />
                <span className="min-w-0">
                  <span className="block truncate text-sm">{c.name}</span>
                  <span className="text-xs capitalize text-muted-foreground">{c.kind}</span>
                </span>
              </span>
              <Button
                size="icon"
                variant="ghost"
                aria-label={`Delete ${c.name}`}
                onClick={() => deleteMutation.mutate(c.id)}
              >
                <Trash2 className="size-4 text-destructive" />
              </Button>
            </li>
          ))}
        </ul>
        {categories.length === 0 && (
          <p className="mt-4 text-sm text-muted-foreground">No categories yet.</p>
        )}
      </section>

      <section className="mt-6 rounded-2xl border border-destructive/30 bg-destructive/5 p-5">
        <h2 className="font-bold text-destructive flex items-center gap-2">
          <Trash2 className="size-4" /> Danger Zone — Clear Ledger Data
        </h2>
        <p className="text-xs text-muted-foreground mt-1 mb-4">
          Wipe all demo/mock transactions from your account to start clean with your real financial data.
        </p>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" className="font-bold gap-2">
              <Trash2 className="size-4" /> Clear All Transactions
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent className="sm:max-w-md">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-lg font-extrabold text-foreground">
                Clear All Mock Transactions?
              </AlertDialogTitle>
              <AlertDialogDescription className="text-xs text-muted-foreground font-medium">
                This will permanently delete all mock transaction records from your account. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="gap-2 sm:gap-0">
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => clearAllMutation.mutate()}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90 font-bold"
              >
                Delete All Data
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </section>
    </AppShell>
  );
}
