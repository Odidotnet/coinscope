"use client";

// ============================================================
// CoinScope — useTrending & useSearchCoins Hooks
// ============================================================

import { useQuery } from "@tanstack/react-query";
import type { ApiResponse, SearchCoinResult, TrendingCoin } from "@/lib/types";
import { useDebounce } from "./useDebounce";

async function fetchTrending(): Promise<TrendingCoin[]> {
  const res = await fetch("/api/trending");
  if (!res.ok) throw new Error("Failed to fetch trending coins");
  const json: ApiResponse<{ coins: TrendingCoin[] }> = await res.json();
  if (json.error) throw new Error(json.error);
  return json.data?.coins ?? [];
}

export function useTrending() {
  return useQuery({
    queryKey: ["trending"],
    queryFn: fetchTrending,
    staleTime: 5 * 60_000,
    refetchInterval: 5 * 60_000,
  });
}

async function fetchSearchCoins(query: string): Promise<SearchCoinResult[]> {
  const qs = new URLSearchParams({ q: query });
  const res = await fetch(`/api/search?${qs}`);
  if (!res.ok) throw new Error("Search failed");
  const json: ApiResponse<{ coins: SearchCoinResult[] }> = await res.json();
  if (json.error) throw new Error(json.error);
  return json.data?.coins ?? [];
}

export function useSearchCoins(query: string) {
  const debouncedQuery = useDebounce(query.trim(), 300);

  return useQuery({
    queryKey: ["search", debouncedQuery],
    queryFn: () => fetchSearchCoins(debouncedQuery),
    enabled: debouncedQuery.length >= 1,
    staleTime: 60_000,
  });
}
