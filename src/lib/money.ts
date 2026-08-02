export function formatMoney(amount: number, currency = "LKR") {
  if (amount === undefined || amount === null || Number.isNaN(amount)) {
    return `${currency} 0.00`;
  }
  const clean = Math.abs(amount) < 0.005 ? 0 : amount;
  const abs = Math.abs(clean);
  const formatted = abs.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${clean < 0 ? "-" : ""}${currency} ${formatted}`;
}

export function formatCompact(amount: number, currency = "LKR") {
  if (amount === undefined || amount === null || Number.isNaN(amount)) {
    return `${currency} 0`;
  }
  const clean = Math.abs(amount) < 0.005 ? 0 : amount;
  const abs = Math.abs(clean);
  const sign = clean < 0 ? "-" : "";
  const prefix = currency ? `${currency} ` : "";
  if (abs >= 1_000_000) return `${sign}${prefix}${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${sign}${prefix}${(abs / 1_000).toFixed(1)}K`;
  return `${sign}${prefix}${abs.toFixed(0)}`;
}

export const CURRENCIES = ["LKR", "USD", "EUR", "GBP", "INR", "AUD", "AED", "SGD"];
