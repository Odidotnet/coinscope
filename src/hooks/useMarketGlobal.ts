"use client";

// ============================================================
// CoinScope — useMarketGlobal Hook
// Fetches global market statistics
// ============================================================

import { useQuery } from "@tanstack/react-query";
import type { ApiResponse, GlobalMarketData } from "@/lib/types";

async function fetchGlobalMarket(): Promise<GlobalMarketData> {
  const res = await fetch("/api/market");
  if (!res.ok) throw new Error("Failed to fetch market data");
  const json: ApiResponse<GlobalMarketData> = await res.json();
  if (json.error) throw new Error(json.error);
  return json.data!;
}

export function useMarketGlobal() {
  return useQuery({
    queryKey: ["market", "global"],
    queryFn: fetchGlobalMarket,
    staleTime: 60_000,
    refetchInterval: 60_000,
  });
}
