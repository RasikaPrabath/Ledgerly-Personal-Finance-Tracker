const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  LKR: "Rs",
  INR: "₹",
  AUD: "A$",
  AED: "د.إ",
  SGD: "S$",
};

export function getCurrencySymbol(currencyCode?: string) {
  let code = currencyCode;
  if (!code && typeof window !== "undefined") {
    code = localStorage.getItem("preferred_currency") || "USD";
  }
  code = code || "USD";
  return CURRENCY_SYMBOLS[code] || code;
}

export function formatMoney(amount: number, currencyCode?: string) {
  const symbol = getCurrencySymbol(currencyCode);
  if (amount === undefined || amount === null || Number.isNaN(amount)) {
    return `${symbol} 0.00`;
  }
  const clean = Math.abs(amount) < 0.005 ? 0 : amount;
  const abs = Math.abs(clean);
  const formatted = abs.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${clean < 0 ? "-" : ""}${symbol} ${formatted}`;
}

export function formatCompact(amount: number, currencyCode?: string) {
  const symbol = getCurrencySymbol(currencyCode);
  if (amount === undefined || amount === null || Number.isNaN(amount)) {
    return `${symbol} 0`;
  }
  const clean = Math.abs(amount) < 0.005 ? 0 : amount;
  const abs = Math.abs(clean);
  const sign = clean < 0 ? "-" : "";
  const prefix = symbol ? `${symbol} ` : "";
  if (abs >= 1_000_000) return `${sign}${prefix}${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${sign}${prefix}${(abs / 1_000).toFixed(1)}K`;
  return `${sign}${prefix}${abs.toFixed(0)}`;
}

export const CURRENCIES = ["LKR", "USD", "EUR", "GBP", "INR", "AUD", "AED", "SGD"];
