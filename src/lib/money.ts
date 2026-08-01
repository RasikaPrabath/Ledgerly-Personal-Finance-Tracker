export function formatMoney(amount: number, currency = "LKR") {
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${amount < 0 ? "-" : ""}${currency} ${formatted}`;
}

export function formatCompact(amount: number, currency = "LKR") {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? "-" : "";
  if (abs >= 1_000_000) return `${sign}${currency} ${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${sign}${currency} ${(abs / 1_000).toFixed(1)}K`;
  return `${sign}${currency} ${abs.toFixed(0)}`;
}

export const CURRENCIES = ["LKR", "USD", "EUR", "GBP", "INR", "AUD", "AED", "SGD"];
