import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Pencil, Plus, Trash2, Shield, Fingerprint, Lock, KeyRound, EyeOff, Eye } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { usePrivacyVault } from "@/components/privacy-vault-provider";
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
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { categoriesQuery, profileQuery } from "@/lib/queries";
import {
  createCategory,
  deleteCategory,
  updateCategory,
  updateProfile,
} from "@/lib/finance.functions";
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
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);

  useEffect(() => {
    if (!profile) return;
    setName(profile.display_name ?? "");
    setCurrency(profile.currency ?? "LKR");
  }, [profile]);

  const saveProfile = useServerFn(updateProfile);
  const addCategory = useServerFn(createCategory);
  const removeCategory = useServerFn(deleteCategory);
  const editCategory = useServerFn(updateCategory);

  const [editingCategory, setEditingCategory] = useState<{
    id: string;
    name: string;
    kind: "income" | "expense";
    color: string;
  } | null>(null);
  const [editCatName, setEditCatName] = useState("");
  const [editCatKind, setEditCatKind] = useState<"income" | "expense">("expense");
  const [editCatColor, setEditCatColor] = useState("#22c55e");
  const [editCatErrors, setEditCatErrors] = useState<Record<string, string>>({});

  const handleEditCatClick = (c: any) => {
    setEditingCategory(c);
    setEditCatName(c.name);
    setEditCatKind(c.kind);
    setEditCatColor(c.color);
    setEditCatErrors({});
  };

  const editMutation = useMutation({
    mutationFn: async () => {
      if (!editingCategory) return;
      setEditCatErrors({});
      const parsed = categoryInput.safeParse({
        name: editCatName,
        kind: editCatKind,
        color: editCatColor,
      });
      if (!parsed.success) {
        const errors: Record<string, string> = {};
        for (const issue of parsed.error.issues) {
          const field = issue.path[0] as string;
          if (field && !errors[field]) {
            errors[field] = issue.message;
          }
        }
        setEditCatErrors(errors);
        throw new Error(parsed.error.issues[0]?.message ?? "Check category form for errors");
      }
      await editCategory({ data: { id: editingCategory.id, ...parsed.data } });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setEditingCategory(null);
      setEditCatErrors({});
      toast.success("Category updated");
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not update category"),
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
      setDeleteTarget(null);
    },
    onError: () => {
      toast.error("Could not delete that category");
      setDeleteTarget(null);
    },
  });

  return (
    <AppShell title="Settings" description="Your profile, currency, categories, and Privacy Vault security.">
      <div className="grid gap-6 lg:grid-cols-2">
        <PrivacyVaultSettingsSection />

        <section className="rounded-2xl border border-white/10 glass-card p-5">
          <h2 className="font-semibold">Profile</h2>
          <div className="mt-4 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="dname">Display name</Label>
              <Input
                id="dname"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (profileErrors["display_name"])
                    setProfileErrors((prev) => ({ ...prev, display_name: "" }));
                }}
                maxLength={60}
                placeholder="Enter your display name"
                className={
                  profileErrors["display_name"]
                    ? "border-destructive focus-visible:ring-destructive"
                    : ""
                }
              />
              {profileErrors["display_name"] && (
                <p className="text-xs font-semibold text-destructive">
                  {profileErrors["display_name"]}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label>Currency</Label>
              <Select
                value={currency}
                onValueChange={(v) => {
                  setCurrency(v);
                  if (profileErrors["currency"])
                    setProfileErrors((prev) => ({ ...prev, currency: "" }));
                }}
              >
                <SelectTrigger
                  className={
                    profileErrors["currency"]
                      ? "border-destructive focus-visible:ring-destructive"
                      : ""
                  }
                >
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
                <p className="text-xs font-semibold text-destructive">
                  {profileErrors["currency"]}
                </p>
              )}
            </div>
            <Button
              onClick={() => profileMutation.mutate()}
              disabled={profileMutation.isPending}
              className="hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 font-extrabold gap-1.5 bg-primary dark:bg-white hover:bg-primary-hover dark:hover:bg-slate-100 text-white dark:text-[#0c0d0e] shadow-md border-0 rounded-full cursor-pointer"
            >
              Save profile
            </Button>
          </div>
        </section>

        <section className="rounded-2xl border border-white/10 glass-card p-5">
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
                className={
                  catErrors["name"] ? "border-destructive focus-visible:ring-destructive" : ""
                }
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
            <Button
              onClick={() => categoryMutation.mutate()}
              disabled={categoryMutation.isPending}
              className="hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 font-extrabold gap-1.5 bg-primary dark:bg-white hover:bg-primary-hover dark:hover:bg-slate-100 text-white dark:text-[#0c0d0e] shadow-md border-0 rounded-full cursor-pointer"
            >
              <Plus className="size-4" /> Add category
            </Button>
          </div>
        </section>
      </div>

      <section className="mt-6 rounded-2xl border border-white/10 glass-card p-5">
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
              <div className="flex items-center gap-1 shrink-0">
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={`Edit ${c.name}`}
                  className="size-8 text-muted-foreground hover:text-foreground hover:bg-white/8 transition-colors cursor-pointer"
                  onClick={() => handleEditCatClick(c)}
                >
                  <Pencil className="size-4 text-primary" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={`Delete ${c.name}`}
                  className="size-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                  onClick={() => setDeleteTarget({ id: c.id, name: c.name })}
                >
                  <Trash2 className="size-4 text-destructive" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
        {categories.length === 0 && (
          <p className="mt-4 text-sm text-muted-foreground">No categories yet.</p>
        )}
      </section>

      {/* Delete Category Confirmation Dialog */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent className="w-[92vw] max-w-[380px] sm:w-full sm:max-w-md rounded-[28px] sm:rounded-[32px] p-3.5 sm:p-5 glass-card border border-border/50 bg-card/95 backdrop-blur-xl shadow-2xl">
          <AlertDialogHeader className="text-left space-y-2">
            <AlertDialogTitle className="flex items-center gap-2.5 text-base sm:text-lg font-extrabold text-foreground">
              <div className="size-9 rounded-xl bg-destructive/15 border border-destructive/30 flex items-center justify-center shrink-0">
                <Trash2 className="size-4 text-destructive" />
              </div>
              Delete Category?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs sm:text-sm font-medium text-muted-foreground leading-relaxed pt-1">
              Are you sure you want to delete the category{" "}
              <span className="font-bold text-foreground">"{deleteTarget?.name}"</span>? Linked
              transactions will become uncategorised, and associated budget limits will be removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="grid grid-cols-2 gap-2.5 sm:gap-3 mt-5">
            <AlertDialogCancel
              onClick={() => setDeleteTarget(null)}
              className="w-full font-bold rounded-full text-xs sm:text-sm h-10 border-border/60 hover:bg-secondary cursor-pointer mt-0"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                if (deleteTarget) {
                  deleteMutation.mutate(deleteTarget.id);
                }
              }}
              disabled={deleteMutation.isPending}
              className="w-full font-bold rounded-full bg-red-700 text-white hover:bg-red-800 text-xs sm:text-sm h-10 gap-2 cursor-pointer shadow-none border-0 outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
            >
              {deleteMutation.isPending ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Edit Category Dialog */}
      <Dialog open={!!editingCategory} onOpenChange={(open) => !open && setEditingCategory(null)}>
        <DialogContent className="w-[92vw] max-w-[380px] sm:w-full sm:max-w-md rounded-[28px] sm:rounded-[32px] p-3.5 sm:p-5 glass-card border border-border/50 bg-card/95 backdrop-blur-xl shadow-2xl">
          <DialogHeader>
            <DialogTitle className="font-extrabold text-foreground">Edit Category</DialogTitle>
            <DialogDescription className="text-muted-foreground font-medium text-xs">
              Modify the properties of category{" "}
              <strong className="text-foreground">"{editingCategory?.name}"</strong>.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-cname" className="font-bold text-foreground">
                Name
              </Label>
              <Input
                id="edit-cname"
                value={editCatName}
                onChange={(e) => {
                  setEditCatName(e.target.value);
                  if (editCatErrors["name"]) setEditCatErrors((prev) => ({ ...prev, name: "" }));
                }}
                maxLength={40}
                placeholder="Category Name"
                className={
                  editCatErrors["name"]
                    ? "border-destructive focus-visible:ring-destructive font-semibold"
                    : "font-semibold"
                }
              />
              {editCatErrors["name"] && (
                <p className="text-xs font-semibold text-destructive">{editCatErrors["name"]}</p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="font-bold text-foreground">Kind</Label>
                <Select
                  value={editCatKind}
                  onValueChange={(v) => setEditCatKind(v as typeof editCatKind)}
                >
                  <SelectTrigger className="font-semibold">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="expense">Expense</SelectItem>
                    <SelectItem value="income">Income</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-ccolor" className="font-bold text-foreground">
                  Colour
                </Label>
                <Input
                  id="edit-ccolor"
                  type="color"
                  value={editCatColor}
                  onChange={(e) => {
                    setEditCatColor(e.target.value);
                    if (editCatErrors["color"])
                      setEditCatErrors((prev) => ({ ...prev, color: "" }));
                  }}
                  className={`h-10 p-1 cursor-pointer ${editCatErrors["color"] ? "border-destructive" : ""}`}
                />
                {editCatErrors["color"] && (
                  <p className="text-xs font-semibold text-destructive">{editCatErrors["color"]}</p>
                )}
              </div>
            </div>
          </div>
          <DialogFooter className="grid grid-cols-2 gap-2.5 sm:gap-3 mt-2">
            <Button
              variant="outline"
              className="hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 font-extrabold gap-1.5 bg-card border border-border text-foreground hover:bg-secondary hover:border-primary/50 shadow-sm rounded-full h-10 cursor-pointer mt-0"
              onClick={() => setEditingCategory(null)}
            >
              Cancel
            </Button>
            <Button
              onClick={() => editMutation.mutate()}
              disabled={editMutation.isPending}
              className="hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 font-extrabold gap-1.5 bg-primary dark:bg-white hover:bg-primary-hover dark:hover:bg-slate-100 text-white dark:text-[#0c0d0e] shadow-md border-0 rounded-full h-10 cursor-pointer"
            >
              {editMutation.isPending ? "Saving…" : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}

function PrivacyVaultSettingsSection() {
  const {
    isVaultEnabled,
    toggleVaultEnabled,
    hasPin,
    setPin,
    clearPin,
    biometricAvailable,
    biometricEnabled,
    toggleBiometrics,
    idleTimeout,
    setIdleTimeout,
    lockOnTabSwitch,
    setLockOnTabSwitch,
    isPrivacyMode,
    togglePrivacyMode,
  } = usePrivacyVault();

  const [pinDialog, setPinDialog] = useState(false);
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");

  const handleSavePin = async () => {
    if (newPin.length < 4) {
      toast.error("PIN must be at least 4 digits.");
      return;
    }
    if (newPin !== confirmPin) {
      toast.error("PINs do not match.");
      return;
    }
    await setPin(newPin);
    setNewPin("");
    setConfirmPin("");
    setPinDialog(false);
  };

  return (
    <section className="rounded-2xl border border-white/10 glass-card p-5 lg:col-span-2 shadow-lg">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-primary/10 border border-primary/20 text-primary">
            <Shield className="size-6" />
          </div>
          <div>
            <h2 className="font-extrabold text-lg text-foreground flex items-center gap-2">
              Privacy Vault & Security Lock
              <span
                className={`text-[10px] font-extrabold tracking-wider uppercase px-2.5 py-0.5 rounded-full border ${
                  isVaultEnabled && hasPin
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                    : "bg-muted text-muted-foreground border-border/50"
                }`}
              >
                {isVaultEnabled && hasPin ? "Vault Protected" : "Disabled"}
              </span>
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Secure your financial data with PIN, Touch ID/Face ID biometrics, idle locks, and tab privacy masking.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Switch
            checked={isVaultEnabled && hasPin}
            onCheckedChange={(checked) => {
              if (checked && !hasPin) {
                setPinDialog(true);
              } else {
                toggleVaultEnabled(checked);
              }
            }}
          />
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* PIN Security Card */}
        <div className="rounded-xl border border-border/40 bg-white/5 p-4 flex flex-col justify-between hover:border-white/20 transition-colors">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-bold text-foreground flex items-center gap-2">
                <KeyRound className="size-4 text-primary" /> Security PIN
              </span>
              <span className="text-[10px] uppercase font-extrabold text-muted-foreground">
                {hasPin ? "Configured" : "Not Set"}
              </span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {hasPin
                ? "4-6 digit passcode required to unlock your financial vault."
                : "Set a passcode to lock the app when inactive."}
            </p>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPinDialog(true)}
              className="w-full text-xs font-bold rounded-full border-border/50 hover:bg-white/10 cursor-pointer"
            >
              {hasPin ? "Change Security PIN" : "Set Security PIN"}
            </Button>
            {hasPin && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearPin}
                className="text-xs font-bold text-destructive hover:bg-destructive/10 rounded-full cursor-pointer"
              >
                Disable
              </Button>
            )}
          </div>
        </div>

        {/* Biometric WebAuthn Card */}
        <div className="rounded-xl border border-border/40 bg-white/5 p-4 flex flex-col justify-between hover:border-white/20 transition-colors">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-bold text-foreground flex items-center gap-2">
                <Fingerprint className="size-4 text-emerald-400" /> Biometrics / Passkey
              </span>
              <Switch
                disabled={!biometricAvailable || !hasPin}
                checked={biometricEnabled}
                onCheckedChange={(val) => toggleBiometrics(val)}
              />
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {biometricAvailable
                ? "Unlock Ledgerly using Touch ID, Face ID, or Windows Hello."
                : "Biometric hardware not detected or unsupported on this device."}
            </p>
          </div>
          {!hasPin && (
            <p className="mt-2 text-[11px] text-amber-400 font-medium">
              * Set a Security PIN first to enable biometrics.
            </p>
          )}
        </div>

        {/* Idle Auto-Lock Card */}
        <div className="rounded-xl border border-border/40 bg-white/5 p-4 flex flex-col justify-between hover:border-white/20 transition-colors">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-bold text-foreground flex items-center gap-2">
                <Lock className="size-4 text-indigo-400" /> Auto-Lock Timeout
              </span>
            </div>
            <p className="text-xs text-muted-foreground mb-3">
              Automatically lock the app after inactivity.
            </p>
            <Select
              disabled={!hasPin}
              value={String(idleTimeout)}
              onValueChange={(val) => setIdleTimeout(parseInt(val, 10))}
            >
              <SelectTrigger className="w-full h-9 text-xs font-bold rounded-lg border-border/50">
                <SelectValue placeholder="Select timeout" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">After 1 minute</SelectItem>
                <SelectItem value="5">After 5 minutes</SelectItem>
                <SelectItem value="15">After 15 minutes</SelectItem>
                <SelectItem value="0">Disabled (Manual Lock Only)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Tab Switch Privacy Blur Card */}
        <div className="rounded-xl border border-border/40 bg-white/5 p-4 flex flex-col justify-between hover:border-white/20 transition-colors">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-bold text-foreground flex items-center gap-2">
                <Shield className="size-4 text-blue-400" /> Auto-Lock on Tab Switch
              </span>
              <Switch
                disabled={!hasPin}
                checked={lockOnTabSwitch}
                onCheckedChange={(val) => setLockOnTabSwitch(val)}
              />
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Lock and blur financial screens immediately when switching tabs or windows.
            </p>
          </div>
        </div>

        {/* Balance Masking Mode */}
        <div className="rounded-xl border border-border/40 bg-white/5 p-4 flex flex-col justify-between hover:border-white/20 transition-colors sm:col-span-2 lg:col-span-2">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-bold text-foreground flex items-center gap-2">
                <EyeOff className="size-4 text-amber-400" /> Privacy Mode (Mask Amounts)
              </span>
              <Switch checked={isPrivacyMode} onCheckedChange={() => togglePrivacyMode()} />
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Mask all income, expenses, and account balances with `••••••` across the dashboard when viewing in public settings.
            </p>
          </div>
        </div>
      </div>

      {/* Set PIN Dialog */}
      <Dialog open={pinDialog} onOpenChange={setPinDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-foreground font-extrabold">
              <KeyRound className="size-5 text-primary" /> Setup Security PIN
            </DialogTitle>
            <DialogDescription>
              Enter a 4 to 6 digit security passcode to protect your Ledgerly financial vault.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="new-pin" className="font-bold text-xs uppercase tracking-wider text-muted-foreground">
                Enter New PIN
              </Label>
              <Input
                id="new-pin"
                type="password"
                maxLength={6}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ""))}
                placeholder="••••"
                className="text-center text-xl tracking-[0.5em] font-mono font-bold py-5"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirm-pin" className="font-bold text-xs uppercase tracking-wider text-muted-foreground">
                Confirm New PIN
              </Label>
              <Input
                id="confirm-pin"
                type="password"
                maxLength={6}
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ""))}
                placeholder="••••"
                className="text-center text-xl tracking-[0.5em] font-mono font-bold py-5"
              />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" className="rounded-full font-bold" onClick={() => setPinDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSavePin}
              disabled={newPin.length < 4 || newPin !== confirmPin}
              className="rounded-full font-bold bg-primary text-white hover:bg-primary-hover"
            >
              Save Security PIN
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
