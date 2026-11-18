// ============================================================
// CoinScope — GET /api/search?q=bitcoin
// Search for coins by query string
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { searchCoins } from "@/lib/api/coingecko";
import { withCache, CacheKeys } from "@/lib/cache/redis";
import { CACHE_TTL } from "@/config/constants";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";

    if (!query || query.length < 1) {
      return NextResponse.json({ data: { coins: [] }, error: null });
    }

    if (query.length > 100) {
      return NextResponse.json({ data: null, error: "Query too long" }, { status: 400 });
    }

    const { data, cached } = await withCache(
      CacheKeys.search(query),
      CACHE_TTL.SEARCH,
      () => searchCoins(query)
    );

    return NextResponse.json(
      { data, error: null, cached },
      {
        headers: {
          "Cache-Control": `public, s-maxage=${CACHE_TTL.SEARCH}`,
          "X-Cache": cached ? "HIT" : "MISS",
        },
      }
    );
  } catch (err) {
    console.error("[/api/search] Error:", err);
    return NextResponse.json(
      { data: null, error: err instanceof Error ? err.message : "Search failed" },
      { status: 500 }
    );
  }
}
