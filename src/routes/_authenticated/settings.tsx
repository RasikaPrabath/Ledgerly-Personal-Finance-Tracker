import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Pencil, Plus, Trash2 } from "lucide-react";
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
    onMutate: async () => {
      if (!editingCategory) return;
      const parsed = categoryInput.safeParse({
        name: editCatName,
        kind: editCatKind,
        color: editCatColor,
      });
      if (!parsed.success) return;

      const targetId = editingCategory.id;
      setEditingCategory(null);
      await queryClient.cancelQueries({ queryKey: ["categories"] });
      const previousCategories = queryClient.getQueryData(["categories"]);
      queryClient.setQueryData(["categories"], (old: any[] = []) =>
        old.map((c) =>
          c.id === targetId
            ? { ...c, name: parsed.data.name, kind: parsed.data.kind, color: parsed.data.color }
            : c,
        ),
      );
      return { previousCategories };
    },
    onError: (e, _vars, context) => {
      if (context?.previousCategories) {
        queryClient.setQueryData(["categories"], context.previousCategories);
      }
      toast.error(e instanceof Error ? e.message : "Could not update category");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"], refetchType: "none" });
      queryClient.invalidateQueries({ queryKey: ["dashboard"], refetchType: "none" });
      setEditCatErrors({});
      toast.success("Category updated");
    },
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
    onMutate: async () => {
      const parsed = categoryInput.safeParse({ name: catName, kind: catKind, color: catColor });
      if (!parsed.success) return;

      await queryClient.cancelQueries({ queryKey: ["categories"] });
      const previousCategories = queryClient.getQueryData(["categories"]);
      queryClient.setQueryData(["categories"], (old: any[] = []) => [
        ...old,
        {
          id: `temp-${Date.now()}`,
          name: parsed.data.name,
          kind: parsed.data.kind,
          color: parsed.data.color,
        },
      ]);
      setCatName("");
      return { previousCategories };
    },
    onError: (e, _vars, context) => {
      if (context?.previousCategories) {
        queryClient.setQueryData(["categories"], context.previousCategories);
      }
      toast.error(e instanceof Error ? e.message : "Could not add category");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      setCatErrors({});
      toast.success("Category added");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => removeCategory({ data: { id } }),
    onMutate: async (deletedId: string) => {
      await queryClient.cancelQueries({ queryKey: ["categories"] });
      const previousCategories = queryClient.getQueryData(["categories"]);
      queryClient.setQueryData(["categories"], (old: any[] = []) =>
        old.filter((c) => c.id !== deletedId),
      );
      return { previousCategories };
    },
    onError: (_err, _id, context) => {
      if (context?.previousCategories) {
        queryClient.setQueryData(["categories"], context.previousCategories);
      }
      toast.error("Could not delete that category");
    },
    onSuccess: () => {
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ["categories"], refetchType: "none" });
      queryClient.invalidateQueries({ queryKey: ["dashboard"], refetchType: "none" });
      toast.success("Category deleted");
    },
  });

  return (
    <AppShell
      title="Settings"
      description="Your profile, currency and categories."
      showHideToggle={false}
    >
      <div className="grid gap-6 lg:grid-cols-2">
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
              onClick={() => {
                if (profileMutation.isPending) return;
                profileMutation.mutate();
              }}
              disabled={profileMutation.isPending}
              className="hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 font-extrabold gap-1.5 bg-primary dark:bg-white hover:bg-primary-hover dark:hover:bg-slate-100 text-white dark:text-[#0c0d0e] shadow-md border-0 rounded-full cursor-pointer disabled:opacity-50"
            >
              {profileMutation.isPending ? "Saving…" : "Save profile"}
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
              onClick={() => {
                if (categoryMutation.isPending) return;
                categoryMutation.mutate();
              }}
              disabled={categoryMutation.isPending}
              className="hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 font-extrabold gap-1.5 bg-primary dark:bg-white hover:bg-primary-hover dark:hover:bg-slate-100 text-white dark:text-[#0c0d0e] shadow-md border-0 rounded-full cursor-pointer disabled:opacity-50"
            >
              <Plus className="size-4" /> {categoryMutation.isPending ? "Adding…" : "Add category"}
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
                  disabled={deleteMutation.isPending}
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
              disabled={deleteMutation.isPending}
              onClick={() => setDeleteTarget(null)}
              className="w-full font-bold rounded-full text-xs sm:text-sm h-10 border-border/60 hover:bg-secondary cursor-pointer mt-0 disabled:opacity-50"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={deleteMutation.isPending}
              onClick={(e) => {
                e.preventDefault();
                if (deleteMutation.isPending) return;
                if (deleteTarget) {
                  deleteMutation.mutate(deleteTarget.id);
                }
              }}
              className="w-full font-bold rounded-full bg-red-700 text-white hover:bg-red-800 text-xs sm:text-sm h-10 gap-2 cursor-pointer shadow-none border-0 outline-none focus-visible:ring-0 focus-visible:ring-offset-0 disabled:opacity-50"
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
