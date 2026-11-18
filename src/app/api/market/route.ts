// ============================================================
// CoinScope — GET /api/market
// Returns global market statistics
// ============================================================

import { NextResponse } from "next/server";
import { getGlobalMarket } from "@/lib/api/coingecko";
import { withCache, CacheKeys } from "@/lib/cache/redis";
import { CACHE_TTL } from "@/config/constants";
import type { ApiResponse, GlobalMarketData } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { data, cached } = await withCache<GlobalMarketData>(
      CacheKeys.marketGlobal(),
      CACHE_TTL.MARKET_GLOBAL,
      getGlobalMarket
    );

    return NextResponse.json(
      { data, error: null, cached, timestamp: Date.now() } satisfies ApiResponse<GlobalMarketData>,
      {
        headers: {
          "Cache-Control": `public, s-maxage=${CACHE_TTL.MARKET_GLOBAL}, stale-while-revalidate=10`,
          "X-Cache": cached ? "HIT" : "MISS",
        },
      }
    );
  } catch (err) {
    console.error("[/api/market] Error:", err);
    return NextResponse.json(
      { data: null, error: err instanceof Error ? err.message : "Failed to fetch market data" } satisfies ApiResponse<null>,
      { status: 500 }
    );
  }
}
