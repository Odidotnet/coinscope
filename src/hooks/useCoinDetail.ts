"use client";

// ============================================================
// CoinScope — useCoinDetail & useCoinChart Hooks
// ============================================================

import { useQuery } from "@tanstack/react-query";
import type { ApiResponse, CoinDetail, MarketChartData } from "@/lib/types";
import { useSettingsStore } from "@/store/useSettingsStore";

async function fetchCoinDetail(id: string): Promise<CoinDetail> {
  const res = await fetch(`/api/coins/${encodeURIComponent(id)}`);
  if (!res.ok) {
    if (res.status === 404) throw new Error("Coin not found");
    throw new Error(`Failed to fetch coin: ${res.status}`);
  }
  const json: ApiResponse<CoinDetail> = await res.json();
  if (json.error || !json.data) throw new Error(json.error ?? "Coin not found");
  return json.data;
}

async function fetchCoinChart(
  id: string,
  days: string,
  currency: string
): Promise<MarketChartData> {
  const qs = new URLSearchParams({ days, currency });
  const res = await fetch(`/api/coins/${encodeURIComponent(id)}/chart?${qs}`);
  if (!res.ok) throw new Error(`Failed to fetch chart: ${res.status}`);
  const json: ApiResponse<MarketChartData> = await res.json();
  if (json.error || !json.data) throw new Error(json.error ?? "Chart unavailable");
  return json.data;
}

export function useCoinDetail(id: string) {
  return useQuery({
    queryKey: ["coin", id],
    queryFn: () => fetchCoinDetail(id),
    enabled: Boolean(id),
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
}

export function useCoinChart(id: string, days = "7") {
  const currency = useSettingsStore((s) => s.currency);

  return useQuery({
    queryKey: ["coin", id, "chart", { days, currency }],
    queryFn: () => fetchCoinChart(id, days, currency),
    enabled: Boolean(id),
    staleTime: 5 * 60_000,
    placeholderData: (prev) => prev,
  });
}
