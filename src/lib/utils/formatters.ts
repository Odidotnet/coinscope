// ============================================================
// CoinScope — Utility Functions
// ============================================================

/**
 * Format a number as a currency string.
 * e.g. 65432.12 → "$65,432.12"
 */
export function formatCurrency(
  value: number | null | undefined,
  currency = "usd",
  compact = false
): string {
  if (value == null || isNaN(value)) return "—";

  const currencyUpper = currency.toUpperCase();

  // Crypto currencies — format as BTC/ETH with 8 decimal places
  if (["BTC", "ETH"].includes(currencyUpper)) {
    return `${currencyUpper === "BTC" ? "₿" : "Ξ"}${value.toFixed(8)}`;
  }

  const opts: Intl.NumberFormatOptions = {
    style: "currency",
    currency: currencyUpper,
    notation: compact ? "compact" : "standard",
    compactDisplay: "short",
  };

  // Adjust decimal places based on price range
  if (!compact) {
    if (value < 0.001) opts.maximumFractionDigits = 8;
    else if (value < 1) opts.maximumFractionDigits = 4;
    else if (value < 1000) opts.maximumFractionDigits = 2;
    else opts.maximumFractionDigits = 2;
  }

  return new Intl.NumberFormat("en-US", opts).format(value);
}

/**
 * Format large numbers compactly.
 * e.g. 1_234_567_890 → "$1.23B"
 */
export function formatMarketCap(
  value: number | null | undefined,
  currency = "usd"
): string {
  if (value == null || isNaN(value)) return "—";
  return formatCurrency(value, currency, true);
}

/**
 * Format a percentage change with sign and color class.
 * e.g. 2.34 → "+2.34%"
 */
export function formatPercentage(
  value: number | null | undefined,
  decimals = 2
): string {
  if (value == null || isNaN(value)) return "—";
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(decimals)}%`;
}

/**
 * Returns Tailwind color classes for a numeric change value.
 */
export function getPriceChangeClass(value: number | null | undefined): string {
  if (value == null) return "text-muted-foreground";
  return value >= 0 ? "text-emerald-500" : "text-red-500";
}

/**
 * Format a large number (volume, supply).
 * e.g. 19_000_000 → "19M"
 */
export function formatNumber(
  value: number | null | undefined,
  decimals = 2
): string {
  if (value == null || isNaN(value)) return "—";

  const abs = Math.abs(value);
  if (abs >= 1_000_000_000_000) return `${(value / 1_000_000_000_000).toFixed(decimals)}T`;
  if (abs >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(decimals)}B`;
  if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(decimals)}M`;
  if (abs >= 1_000) return `${(value / 1_000).toFixed(decimals)}K`;
  return value.toFixed(decimals);
}

/**
 * Format a date string.
 */
export function formatDate(
  dateStr: string | null | undefined,
  options?: Intl.DateTimeFormatOptions
): string {
  if (!dateStr) return "—";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    ...options,
  }).format(new Date(dateStr));
}

/**
 * Clamp a number between min and max.
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Debounce a function.
 */
export function debounce<T extends (...args: unknown[]) => void>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Build a query string from an object.
 */
export function buildQueryString(
  params: Record<string, string | number | boolean | undefined | null>
): string {
  const qs = Object.entries(params)
    .filter(([, v]) => v != null && v !== "")
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join("&");
  return qs ? `?${qs}` : "";
}

/**
 * Sleep for a given number of milliseconds.
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * cn utility — merges Tailwind classes safely.
 * Requires clsx + tailwind-merge (installed separately).
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}
