// ============================================================
// CoinScope — GET /api/coins
// Returns paginated coin list with caching
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { getCoinsMarkets } from "@/lib/api/coingecko";
import { withCache, CacheKeys } from "@/lib/cache/redis";
import { CACHE_TTL } from "@/config/constants";
import type { ApiResponse, Coin } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const currency = searchParams.get("currency") ?? "usd";
    const page = Math.max(1, Number(searchParams.get("page") ?? "1"));
    const perPage = Math.min(250, Math.max(1, Number(searchParams.get("per_page") ?? "50")));
    const category = searchParams.get("category") ?? undefined;
    const sparkline = searchParams.get("sparkline") !== "false";

    const BATCH_SIZE = 100;
    const alignsToBatch = BATCH_SIZE % perPage === 0;

    let coinsSlice: Coin[];
    let cached: boolean;

    if (alignsToBatch) {
      const globalOffset = (page - 1) * perPage;
      const batchPage = Math.floor(globalOffset / BATCH_SIZE) + 1;
      const offsetInBatch = globalOffset % BATCH_SIZE;

      const cacheKey = CacheKeys.coinsList(batchPage, BATCH_SIZE, currency, category);
      const result = await withCache<Coin[]>(
        cacheKey,
        CACHE_TTL.COINS_LIST,
        () =>
          getCoinsMarkets({
            currency,
            page: batchPage,
            perPage: BATCH_SIZE,
            category,
            sparkline,
          })
      );

      coinsSlice = result.data.slice(offsetInBatch, offsetInBatch + perPage);
      cached = result.cached;
    } else {
      const cacheKey = CacheKeys.coinsList(page, perPage, currency, category);
      const result = await withCache<Coin[]>(
        cacheKey,
        CACHE_TTL.COINS_LIST,
        () => getCoinsMarkets({ currency, page, perPage, category, sparkline })
      );
      coinsSlice = result.data;
      cached = result.cached;
    }

    const response: ApiResponse<Coin[]> = {
      data: coinsSlice,
      error: null,
      cached,
      timestamp: Date.now(),
    };

    return NextResponse.json(response, {
      headers: {
        "Cache-Control": `public, s-maxage=${CACHE_TTL.COINS_LIST}, stale-while-revalidate=10`,
        "X-Cache": cached ? "HIT" : "MISS",
      },
    });
  } catch (err) {
    console.error("[/api/coins] Error:", err);
    const response: ApiResponse<null> = {
      data: null,
      error: err instanceof Error ? err.message : "Failed to fetch coins",
    };
    return NextResponse.json(response, { status: 500 });
  }
}
