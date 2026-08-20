import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { StatCard, EmptyState } from "@/components/stat-card";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { useAssetsStore, type AssetCategory, type AssetItem } from "@/lib/assets.store";
import { formatMoney } from "@/lib/money";
import { useQuery } from "@tanstack/react-query";
import { profileQuery } from "@/lib/queries";
import {
  Landmark,
  Plus,
  Pencil,
  Trash2,
  TrendingUp,
  ShieldAlert,
  PieChart,
  Search,
  ArrowUpRight,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/assets")({
  head: () => ({
    meta: [
      { title: "Net Worth & Assets — Ledgerly" },
      {
        name: "description",
        content:
          "Track bank accounts, cash, crypto, stocks, real estate, debts & liabilities to monitor your total net worth.",
      },
      { property: "og:title", content: "Net Worth & Assets — Ledgerly" },
    ],
  }),
  component: AssetsPage,
});

function AssetsPage() {
  const { data: profile } = useQuery(profileQuery());
  const currency = profile?.currency ?? "LKR";

  const {
    assets,
    addAsset,
    updateAsset,
    deleteAsset,
    totalAssets,
    totalLiabilities,
    netWorth,
    breakdown,
    categoryLabels,
  } = useAssetsStore();

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AssetItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<AssetItem | null>(null);

  // Form state
  const [formName, setFormName] = useState("");
  const [formCategory, setFormCategory] = useState<AssetCategory>("bank");
  const [formAmount, setFormAmount] = useState("");
  const [formGrowth, setFormGrowth] = useState("");
  const [formInstitution, setFormInstitution] = useState("");
  const [formNotes, setFormNotes] = useState("");
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const handleOpenAdd = () => {
    setFormName("");
    setFormCategory("bank");
    setFormAmount("");
    setFormGrowth("");
    setFormInstitution("");
    setFormNotes("");
    setFormErrors({});
    setIsAddOpen(true);
  };

  const handleOpenEdit = (item: AssetItem) => {
    setEditingItem(item);
    setFormName(item.name);
    setFormCategory(item.category);
    setFormAmount(String(item.amount));
    setFormGrowth(item.growthRate ? String(item.growthRate) : "");
    setFormInstitution(item.institution || "");
    setFormNotes(item.notes || "");
    setFormErrors({});
  };

  const handleSave = () => {
    const errors: Record<string, string> = {};
    if (!formName.trim()) errors["name"] = "Asset name is required";
    const amt = parseFloat(formAmount);
    if (isNaN(amt) || amt < 0) errors["amount"] = "Valid amount is required";

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const payload = {
      name: formName.trim(),
      category: formCategory,
      amount: amt,
      growthRate: formGrowth ? parseFloat(formGrowth) : undefined,
      institution: formInstitution.trim() || undefined,
      notes: formNotes.trim() || undefined,
    };

    if (editingItem) {
      updateAsset(editingItem.id, payload);
      setEditingItem(null);
    } else {
      addAsset(payload);
      setIsAddOpen(false);
    }
  };

  const filteredAssets = assets.filter((ast) => {
    const matchCat = selectedCategory === "all" || ast.category === selectedCategory;
    const matchSearch =
      !searchQuery ||
      ast.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (ast.institution && ast.institution.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchCat && matchSearch;
  });

  const debtRatio = totalAssets > 0 ? ((totalLiabilities / totalAssets) * 100).toFixed(1) : "0.0";

  return (
    <AppShell
      title="Net Worth & Multi-Asset Portfolio"
      description="Track bank accounts, cash, crypto, stocks, property, debts & liabilities to monitor your total net worth."
      actions={
        <Button
          onClick={handleOpenAdd}
          className="rounded-full font-extrabold bg-primary dark:bg-white text-white dark:text-[#0c0d0e] hover:bg-primary-hover shadow-md gap-1.5 cursor-pointer"
        >
          <Plus className="size-4" /> Add Asset or Debt
        </Button>
      }
    >
      {/* Top Stat Cards Grid — 2x2 on Mobile, 4-in-a-row on Desktop */}
      <div className="grid gap-2.5 sm:gap-4 grid-cols-2 lg:grid-cols-4 mb-8">
        <StatCard
          label="Total Net Worth"
          value={formatMoney(netWorth, currency)}
          hint={netWorth >= 0 ? "Assets minus Liabilities" : "Liabilities exceed gross assets"}
          tone={netWorth >= 0 ? "pastelGreen" : "pastelRed"}
          icon={<Landmark className="size-4" />}
        />
        <StatCard
          label="Gross Assets"
          value={formatMoney(totalAssets, currency)}
          hint={`${assets.filter((a) => a.category !== "liability").length} active asset items`}
          tone="pastelBlue"
          icon={<TrendingUp className="size-4 text-blue-400" />}
        />
        <StatCard
          label="Total Liabilities"
          value={formatMoney(totalLiabilities, currency)}
          hint={`${assets.filter((a) => a.category === "liability").length} credit / debt items`}
          tone="warning"
          icon={<ShieldAlert className="size-4 text-amber-400" />}
        />
        <StatCard
          label="Debt-to-Asset Ratio"
          value={`${debtRatio}%`}
          hint={
            parseFloat(debtRatio) > 40
              ? "High leverage — consider paying debt"
              : "Healthy financial leverage"
          }
          tone={parseFloat(debtRatio) > 40 ? "pastelYellow" : "pastelCyan"}
          icon={<PieChart className="size-4 text-cyan-400" />}
        />
      </div>

      {/* Asset Allocation Progress Bar */}
      <section className="rounded-2xl border border-white/10 glass-card p-6 mb-8 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-extrabold text-lg text-foreground flex items-center gap-2">
            <PieChart className="size-5 text-primary" /> Asset Allocation & Breakdown
          </h2>
          <span className="text-xs text-muted-foreground font-semibold">
            {assets.length} items total
          </span>
        </div>

        {/* Visual Allocation Stack Bar */}
        {totalAssets > 0 ? (
          <div className="h-4 w-full rounded-full overflow-hidden flex bg-white/5 border border-white/10 mb-6">
            {breakdown
              .filter((b) => b.category !== "liability" && b.amount > 0)
              .map((b) => (
                <div
                  key={b.category}
                  style={{ width: `${b.percentage}%`, backgroundColor: b.color }}
                  title={`${b.label}: ${b.percentage.toFixed(1)}%`}
                  className="h-full transition-all duration-500 hover:opacity-80 cursor-pointer"
                />
              ))}
          </div>
        ) : null}

        {/* Category Cards Grid — 2x2 on Mobile, 3 on Tablet, 4 on Desktop */}
        <div className="grid gap-2.5 grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {breakdown.map((b) => (
            <div
              key={b.category}
              onClick={() =>
                setSelectedCategory(selectedCategory === b.category ? "all" : b.category)
              }
              className={`rounded-xl border p-2.5 sm:p-3.5 transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2 min-w-0 ${
                selectedCategory === b.category
                  ? "border-primary bg-primary/10 shadow-md ring-1 ring-primary/40"
                  : "border-border/40 bg-white/5 hover:border-white/20 hover:bg-white/8"
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xl sm:text-2xl shrink-0">{b.icon}</span>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-foreground truncate">{b.label}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {b.count} item{b.count !== 1 ? "s" : ""}
                  </p>
                </div>
              </div>
              <div className="text-left sm:text-right shrink-0">
                <p
                  className={`text-xs font-mono font-extrabold truncate ${b.category === "liability" ? "text-amber-400" : "text-foreground"}`}
                >
                  {formatMoney(b.amount, currency)}
                </p>
                {b.category !== "liability" && totalAssets > 0 && (
                  <p className="text-[10px] text-muted-foreground font-semibold">
                    {b.percentage.toFixed(1)}%
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Filter and Search Toolbar */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mb-6">
        {/* Category Pills Container - flex-wrap so ALL buttons are 100% visible immediately */}
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <Button
            variant={selectedCategory === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory("all")}
            className="rounded-full text-xs font-bold cursor-pointer px-3.5 h-8"
          >
            All Items ({assets.length})
          </Button>
          {(Object.keys(categoryLabels) as AssetCategory[]).map((cat) => (
            <Button
              key={cat}
              variant={selectedCategory === cat ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(cat)}
              className="rounded-full text-xs font-bold cursor-pointer gap-1.5 px-3.5 h-8"
            >
              <span>{categoryLabels[cat].icon}</span>
              <span>{categoryLabels[cat].label}</span>
            </Button>
          ))}
        </div>

        {/* Search Input Box */}
        <div className="relative w-full lg:w-64 shrink-0">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Search assets or institutions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-4 text-xs rounded-full h-9 border-border/50 bg-white/5 w-full"
          />
        </div>
      </div>

      {/* Assets Grid / List — 2-by-2 boxes on Mobile */}
      {filteredAssets.length > 0 ? (
        <div className="grid gap-2.5 sm:gap-4 grid-cols-2 lg:grid-cols-3">
          {filteredAssets.map((ast) => {
            const isLiability = ast.category === "liability";
            const catMeta = categoryLabels[ast.category];

            return (
              <div
                key={ast.id}
                className="rounded-2xl border border-white/10 glass-card p-3 sm:p-5 flex flex-col justify-between hover:border-white/20 transition-all shadow-md group relative overflow-hidden min-w-0"
              >
                {/* Accent top border */}
                <div
                  className="absolute top-0 left-0 right-0 h-1"
                  style={{ backgroundColor: catMeta.color }}
                />

                <div className="min-w-0">
                  <div className="flex items-start justify-between gap-1 sm:gap-2 mb-2.5">
                    <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
                      <span className="text-xl sm:text-2xl p-1.5 sm:p-2 rounded-xl bg-white/5 border border-white/10 shrink-0">
                        {catMeta.icon}
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-extrabold text-xs sm:text-sm text-foreground truncate">
                          {ast.name}
                        </h3>
                        <p className="text-[10px] sm:text-[11px] text-muted-foreground font-semibold truncate">
                          {ast.institution || catMeta.label}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-0.5 shrink-0 opacity-90 sm:opacity-80 sm:group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleOpenEdit(ast)}
                        className="size-6 sm:size-7 rounded-full hover:bg-white/10 text-muted-foreground hover:text-foreground cursor-pointer"
                        title="Edit Asset"
                      >
                        <Pencil className="size-3 sm:size-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeletingItem(ast)}
                        className="size-6 sm:size-7 rounded-full hover:bg-destructive/20 text-muted-foreground hover:text-destructive cursor-pointer"
                        title="Delete Item"
                      >
                        <Trash2 className="size-3 sm:size-3.5" />
                      </Button>
                    </div>
                  </div>

                  {ast.notes && (
                    <p className="text-[10px] sm:text-xs text-muted-foreground/80 mb-2.5 line-clamp-1 bg-white/5 p-1.5 rounded-lg border border-white/5 italic">
                      "{ast.notes}"
                    </p>
                  )}
                </div>

                <div className="mt-2.5 pt-2 sm:pt-3 border-t border-white/10 flex items-center justify-between min-w-0 gap-1">
                  <div className="min-w-0">
                    <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-muted-foreground block truncate">
                      Valuation
                    </span>
                    <p
                      className={`text-xs sm:text-base lg:text-lg font-black font-mono tracking-tight truncate ${
                        isLiability ? "text-amber-400" : "text-foreground"
                      }`}
                    >
                      {formatMoney(ast.amount, currency)}
                    </p>
                  </div>

                  {ast.growthRate !== undefined && (
                    <div className="text-right shrink-0">
                      <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-muted-foreground block truncate">
                        Est. Return
                      </span>
                      <p className="text-[10px] sm:text-xs font-extrabold text-emerald-400 flex items-center justify-end gap-0.5">
                        <ArrowUpRight className="size-3 sm:size-3.5" /> +{ast.growthRate}%
                      </p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="No assets or liabilities found"
          body={
            searchQuery || selectedCategory !== "all"
              ? "No items match your filter criteria. Try clearing search or selecting another category."
              : "Start building your wealth portfolio by adding bank accounts, cash reserves, crypto, or real estate assets."
          }
          action={
            <Button onClick={handleOpenAdd} className="rounded-full font-bold">
              <Plus className="size-4 mr-1.5" /> Add First Asset
            </Button>
          }
        />
      )}

      {/* Add / Edit Asset Dialog */}
      <Dialog
        open={isAddOpen || !!editingItem}
        onOpenChange={(open) => {
          if (!open) {
            setIsAddOpen(false);
            setEditingItem(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader className="text-center sm:text-center flex flex-col items-center">
            <div className="mx-auto size-11 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-1">
              <Landmark className="size-5" />
            </div>
            <DialogTitle className="font-extrabold text-lg text-foreground text-center">
              {editingItem ? "Edit Asset / Debt Valuation" : "Add Asset or Debt Item"}
            </DialogTitle>
            <DialogDescription className="text-center text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
              Record your bank accounts, savings, crypto holdings, stocks, property, debts &
              liabilities to calculate your net worth.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label
                htmlFor="ast-name"
                className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
              >
                Asset / Debt Name *
              </Label>
              <Input
                id="ast-name"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="e.g. Commercial Bank Fixed Deposit, Credit Card, Bitcoin HODL"
                className={formErrors["name"] ? "border-destructive" : ""}
              />
              {formErrors["name"] && (
                <p className="text-xs font-semibold text-destructive">{formErrors["name"]}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Category *
                </Label>
                <Select
                  value={formCategory}
                  onValueChange={(v) => setFormCategory(v as AssetCategory)}
                >
                  <SelectTrigger className="h-10 text-xs font-semibold">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(categoryLabels) as AssetCategory[]).map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {categoryLabels[cat].icon} {categoryLabels[cat].label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="ast-amount"
                  className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
                >
                  Valuation Amount ({currency}) *
                </Label>
                <Input
                  id="ast-amount"
                  type="number"
                  step="any"
                  value={formAmount}
                  onChange={(e) => setFormAmount(e.target.value)}
                  placeholder="250000"
                  className={formErrors["amount"] ? "border-destructive font-mono" : "font-mono"}
                />
                {formErrors["amount"] && (
                  <p className="text-xs font-semibold text-destructive">{formErrors["amount"]}</p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label
                  htmlFor="ast-inst"
                  className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
                >
                  Institution / Provider
                </Label>
                <Input
                  id="ast-inst"
                  value={formInstitution}
                  onChange={(e) => setFormInstitution(e.target.value)}
                  placeholder="e.g. Commercial Bank, HSBC, Binance"
                />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="ast-growth"
                  className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
                >
                  Est. Annual Return %
                </Label>
                <Input
                  id="ast-growth"
                  type="number"
                  step="any"
                  value={formGrowth}
                  onChange={(e) => setFormGrowth(e.target.value)}
                  placeholder="12.5"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="ast-notes"
                className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
              >
                Notes & Descriptions
              </Label>
              <Input
                id="ast-notes"
                value={formNotes}
                onChange={(e) => setFormNotes(e.target.value)}
                placeholder="e.g. Account #8402, 5-year fixed maturity date"
              />
            </div>
          </div>

          <DialogFooter className="flex flex-row items-center justify-center gap-3 pt-2">
            <Button
              variant="outline"
              className="rounded-full font-bold h-10 w-36 sm:w-40 text-xs shrink-0 cursor-pointer"
              onClick={() => {
                setIsAddOpen(false);
                setEditingItem(null);
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              className="rounded-full font-bold h-10 w-36 sm:w-40 text-xs bg-primary dark:bg-white text-white dark:text-[#0c0d0e] hover:bg-primary-hover shadow-md shrink-0 cursor-pointer"
            >
              {editingItem ? "Save Valuation" : "Add to Portfolio"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Alert */}
      <AlertDialog open={!!deletingItem} onOpenChange={(open) => !open && setDeletingItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-extrabold text-foreground">
              Delete "{deletingItem?.name}"?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove this item from your asset portfolio? This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex flex-row items-center justify-center gap-3 pt-2">
            <AlertDialogCancel className="rounded-full font-bold h-10 w-36 sm:w-40 text-xs shrink-0 cursor-pointer mt-0">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deletingItem) deleteAsset(deletingItem.id);
                setDeletingItem(null);
              }}
              className="rounded-full font-bold h-10 w-36 sm:w-40 text-xs bg-destructive text-destructive-foreground hover:bg-destructive/90 shrink-0 cursor-pointer"
            >
              Remove Asset
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}
