import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";

export type AssetCategory =
  "bank" | "cash" | "crypto" | "stocks" | "real_estate" | "liability" | "other";

export interface AssetItem {
  id: string;
  name: string;
  category: AssetCategory;
  amount: number; // positive number
  growthRate?: number | undefined; // annual % estimated return or interest
  institution?: string | undefined;
  notes?: string | undefined;
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = "ledgerly_assets_portfolio";

const DEFAULT_ASSETS: AssetItem[] = [
  {
    id: "ast-1",
    name: "Main Savings & Checking",
    category: "bank",
    amount: 1450000,
    institution: "Commercial Bank",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "ast-2",
    name: "Emergency Cash Vault",
    category: "cash",
    amount: 150000,
    institution: "Physical Safe",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "ast-3",
    name: "Bitcoin & Crypto Portfolio",
    category: "crypto",
    amount: 850000,
    growthRate: 15,
    institution: "Binance / Cold Wallet",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "ast-4",
    name: "CSE Dividend Stocks & Funds",
    category: "stocks",
    amount: 620000,
    growthRate: 11,
    institution: "CAL Stockbrokers",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "ast-5",
    name: "Credit Card & Personal Loan",
    category: "liability",
    amount: 85000,
    institution: "HSBC Platinum",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export function useAssetsStore() {
  const [assets, setAssets] = useState<AssetItem[]>(() => {
    if (typeof window === "undefined") return DEFAULT_ASSETS;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_ASSETS));
        return DEFAULT_ASSETS;
      }
      return JSON.parse(raw);
    } catch {
      return DEFAULT_ASSETS;
    }
  });

  const saveAssets = useCallback((newAssets: AssetItem[]) => {
    setAssets(newAssets);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newAssets));
    }
  }, []);

  const addAsset = (item: Omit<AssetItem, "id" | "createdAt" | "updatedAt">) => {
    const newItem: AssetItem = {
      ...item,
      id: `ast-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const next = [newItem, ...assets];
    saveAssets(next);
    toast.success(`Added "${item.name}" to your portfolio!`);
  };

  const updateAsset = (id: string, updates: Partial<Omit<AssetItem, "id" | "createdAt">>) => {
    const next = assets.map((ast) =>
      ast.id === id
        ? {
            ...ast,
            ...updates,
            updatedAt: new Date().toISOString(),
          }
        : ast,
    );
    saveAssets(next);
    toast.success("Asset valuation updated!");
  };

  const deleteAsset = (id: string) => {
    const target = assets.find((a) => a.id === id);
    const next = assets.filter((ast) => ast.id !== id);
    saveAssets(next);
    toast.info(`Removed "${target?.name || "item"}" from portfolio.`);
  };

  const totalAssets = assets
    .filter((a) => a.category !== "liability")
    .reduce((sum, a) => sum + Number(a.amount || 0), 0);

  const totalLiabilities = assets
    .filter((a) => a.category === "liability")
    .reduce((sum, a) => sum + Number(a.amount || 0), 0);

  const netWorth = totalAssets - totalLiabilities;

  const categoryLabels: Record<AssetCategory, { label: string; color: string; icon: string }> = {
    bank: { label: "Bank Accounts", color: "#3b82f6", icon: "🏦" },
    cash: { label: "Cash", color: "#10b981", icon: "💵" },
    crypto: { label: "Crypto & Web3", color: "#f59e0b", icon: "🪙" },
    stocks: { label: "Stocks & Funds", color: "#8b5cf6", icon: "📈" },
    real_estate: { label: "Real Estate", color: "#ec4899", icon: "🏠" },
    liability: { label: "Debts & Liabilities", color: "#ef4444", icon: "💳" },
    other: { label: "Other Assets", color: "#6b7280", icon: "💎" },
  };

  const breakdown = (Object.keys(categoryLabels) as AssetCategory[]).map((cat) => {
    const catItems = assets.filter((a) => a.category === cat);
    const sum = catItems.reduce((acc, a) => acc + Number(a.amount || 0), 0);
    return {
      category: cat,
      label: categoryLabels[cat].label,
      color: categoryLabels[cat].color,
      icon: categoryLabels[cat].icon,
      count: catItems.length,
      amount: sum,
      percentage: totalAssets > 0 && cat !== "liability" ? (sum / totalAssets) * 100 : 0,
    };
  });

  return {
    assets,
    addAsset,
    updateAsset,
    deleteAsset,
    totalAssets,
    totalLiabilities,
    netWorth,
    breakdown,
    categoryLabels,
  };
}
