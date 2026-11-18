"use client";

// ============================================================
// CoinScope — useCoins Hook
// Fetches paginated coin market data via TanStack Query
// ============================================================

import { useQuery } from "@tanstack/react-query";
import type { ApiResponse, Coin } from "@/lib/types";
import { useSettingsStore } from "@/store/useSettingsStore";

interface UseCoinsOptions {
  page?: number;
  perPage?: number;
  category?: string;
  sparkline?: boolean;
  enabled?: boolean;
}

async function fetchCoins(params: {
  currency: string;
  page: number;
  perPage: number;
  category?: string;
  sparkline: boolean;
}): Promise<Coin[]> {
  const qs = new URLSearchParams({
    currency: params.currency,
    page: String(params.page),
    per_page: String(params.perPage),
    sparkline: String(params.sparkline),
    ...(params.category ? { category: params.category } : {}),
  });

  const res = await fetch(`/api/coins?${qs}`);
  if (!res.ok) throw new Error(`Failed to fetch coins: ${res.status}`);

  const json: ApiResponse<Coin[]> = await res.json();
  if (json.error) throw new Error(json.error);
  return json.data ?? [];
}

export function useCoins({
  page = 1,
  perPage = 50,
  category,
  sparkline = true,
  enabled = true,
}: UseCoinsOptions = {}) {
  const currency = useSettingsStore((s) => s.currency);

  return useQuery({
    queryKey: ["coins", { currency, page, perPage, category, sparkline }],
    queryFn: () => fetchCoins({ currency, page, perPage, category, sparkline }),
    enabled,
    // Refetch every 60 seconds for live-ish data
    refetchInterval: 60_000,
    placeholderData: (prev) => prev, // Keep previous data while refetching
  });
}
