// ============================================================
// CoinScope — GET /api/trending
// Returns trending coins from CoinGecko
// ============================================================

import { NextResponse } from "next/server";
import { getTrendingCoins } from "@/lib/api/coingecko";
import { withCache, CacheKeys } from "@/lib/cache/redis";
import { CACHE_TTL } from "@/config/constants";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { data, cached } = await withCache(
      CacheKeys.trending(),
      CACHE_TTL.TRENDING,
      getTrendingCoins
    );

    return NextResponse.json(
      { data, error: null, cached, timestamp: Date.now() },
      {
        headers: {
          "Cache-Control": `public, s-maxage=${CACHE_TTL.TRENDING}, stale-while-revalidate=30`,
          "X-Cache": cached ? "HIT" : "MISS",
        },
      }
    );
  } catch (err) {
    console.error("[/api/trending] Error:", err);
    return NextResponse.json(
      { data: null, error: err instanceof Error ? err.message : "Failed to fetch trending" },
      { status: 500 }
    );
  }
}
