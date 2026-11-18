// ============================================================
// CoinScope — cn() utility (Tailwind class merger)
// ============================================================

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merge Tailwind CSS classes safely, resolving conflicts.
 * Uses clsx for conditionals + tailwind-merge for deduplication.
 *
 * @example
 * cn("px-4 py-2", isActive && "bg-primary", "text-sm")
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
