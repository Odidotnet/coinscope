// ============================================================
// CoinScope — CoinGecko API Client
// ============================================================
// Wraps CoinGecko REST API with:
//   - Automatic retries with exponential backoff
//   - Rate limit awareness (429 handling)
//   - Type-safe responses
// ============================================================

import { Coin, CoinDetail, GlobalMarketData, OHLCVData, TrendingCoin } from "@/lib/types";
import { buildQueryString, sleep } from "@/lib/utils/formatters";

const RAW_API_KEY = process.env.COINGECKO_API_KEY?.trim();
const API_KEY =
  RAW_API_KEY && !RAW_API_KEY.startsWith("your_") ? RAW_API_KEY : undefined;

const IS_PRO_KEY = Boolean(API_KEY && process.env.COINGECKO_PRO_API === "true");

const BASE_URL = IS_PRO_KEY
  ? process.env.COINGECKO_PRO_BASE_URL ?? "https://pro-api.coingecko.com/api/v3"
  : process.env.COINGECKO_BASE_URL ?? "https://api.coingecko.com/api/v3";

// ── Internal fetch with retry ───────────────────────────────

async function cgFetch<T>(
  path: string,
  params: Record<string, string | number | boolean | undefined> = {},
  retries = 2
): Promise<T> {
  const qs = buildQueryString(params);
  const url = `${BASE_URL}${path}${qs}`;

  const headers: Record<string, string> = {
    Accept: "application/json",
    "User-Agent": "CoinScope/1.0",
  };
  if (API_KEY) {
    headers[IS_PRO_KEY ? "x-cg-pro-api-key" : "x-cg-demo-api-key"] = API_KEY;
  }

  let lastError: Error | null = null;

  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const res = await fetch(url, {
        headers,
        signal: AbortSignal.timeout(10_000),
        next: { revalidate: 0 }, // We handle caching ourselves via Redis / memory
      });

      if (res.status === 429) {
        const retryAfter = Number(res.headers.get("Retry-After") ?? "2");
        if (attempt < retries - 1 && retryAfter <= 3) {
          console.warn(`[CoinGecko] Rate limited. Retrying in ${retryAfter}s...`);
          await sleep(retryAfter * 1000);
          continue;
        }
        throw new Error("CoinGecko API rate limit (429). Please wait a moment and retry.");
      }

      if (!res.ok) {
        throw new Error(`CoinGecko API error: ${res.status} ${res.statusText}`);
      }

      return res.json() as Promise<T>;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      if (attempt < retries - 1 && !lastError.message.includes("429")) {
        await sleep(Math.pow(2, attempt) * 500);
      }
    }
  }

  throw lastError ?? new Error("CoinGecko fetch failed after retries");
}

// ── Public API ──────────────────────────────────────────────

/**
 * Fetch paginated list of coins with market data.
 */
export async function getCoinsMarkets(opts: {
  currency?: string;
  page?: number;
  perPage?: number;
  sparkline?: boolean;
  priceChangePercentage?: string;
  category?: string;
  order?: string;
}): Promise<Coin[]> {
  return cgFetch<Coin[]>("/coins/markets", {
    vs_currency: opts.currency ?? "usd",
    page: opts.page ?? 1,
    per_page: opts.perPage ?? 50,
    sparkline: opts.sparkline ?? true,
    price_change_percentage: opts.priceChangePercentage ?? "1h,24h,7d",
    ...(opts.category ? { category: opts.category } : {}),
    order: opts.order ?? "market_cap_desc",
  });
}

/**
 * Fetch detailed data for a single coin.
 */
export async function getCoinDetail(id: string): Promise<CoinDetail> {
  return cgFetch<CoinDetail>(`/coins/${id}`, {
    localization: false,
    tickers: false,
    market_data: true,
    community_data: false,
    developer_data: false,
    sparkline: true,
  });
}

/**
 * Fetch OHLCV (candlestick) data for a coin.
 */
export async function getCoinOHLC(
  id: string,
  currency = "usd",
  days: number | "max" = 7
): Promise<OHLCVData[]> {
  const raw = await cgFetch<[number, number, number, number, number][]>(
    `/coins/${id}/ohlc`,
    { vs_currency: currency, days }
  );
  return raw.map(([timestamp, open, high, low, close]) => ({
    timestamp,
    open,
    high,
    low,
    close,
  }));
}

/**
 * Fetch market chart data (prices, volumes) over time.
 */
export async function getCoinMarketChart(
  id: string,
  currency = "usd",
  days: number | "max" = 7
): Promise<{ prices: [number, number][]; total_volumes: [number, number][] }> {
  const interval =
    days === "max" || days > 90 ? "daily" : undefined;

  return cgFetch(`/coins/${id}/market_chart`, {
    vs_currency: currency,
    days,
    ...(interval ? { interval } : {}),
  });
}

/**
 * Fetch global crypto market data.
 */
export async function getGlobalMarket(): Promise<GlobalMarketData> {
  return cgFetch<GlobalMarketData>("/global");
}

/**
 * Fetch trending coins (top 7 by search volume).
 */
export async function getTrendingCoins(): Promise<{ coins: TrendingCoin[] }> {
  return cgFetch<{ coins: TrendingCoin[] }>("/search/trending");
}

/**
 * Search for coins by query string.
 */
export async function searchCoins(query: string): Promise<{
  coins: { id: string; name: string; symbol: string; thumb: string; market_cap_rank: number }[];
}> {
  return cgFetch("/search", { query });
}

/**
 * Fetch simple prices for multiple coins.
 */
export async function getSimplePrices(
  ids: string[],
  currencies = ["usd"],
  includeChange = true
): Promise<Record<string, Record<string, number>>> {
  return cgFetch("/simple/price", {
    ids: ids.join(","),
    vs_currencies: currencies.join(","),
    include_24hr_change: includeChange,
    include_last_updated_at: true,
  });
}
