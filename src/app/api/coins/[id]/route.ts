// ============================================================
// CoinScope — GET /api/coins/[id]
// Returns detailed data for a single coin with caching
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { getCoinDetail } from "@/lib/api/coingecko";
import { withCache, CacheKeys } from "@/lib/cache/redis";
import { CACHE_TTL } from "@/config/constants";
import type { ApiResponse, CoinDetail } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    if (!id || typeof id !== "string") {
      return NextResponse.json(
        { data: null, error: "Invalid coin ID" } satisfies ApiResponse<null>,
        { status: 400 }
      );
    }

    const { data, cached } = await withCache<CoinDetail>(
      CacheKeys.coinDetail(id),
      CACHE_TTL.COIN_DETAIL,
      () => getCoinDetail(id)
    );

    const response: ApiResponse<CoinDetail> = {
      data,
      error: null,
      cached,
      timestamp: Date.now(),
    };

    return NextResponse.json(response, {
      headers: {
        "Cache-Control": `public, s-maxage=${CACHE_TTL.COIN_DETAIL}, stale-while-revalidate=10`,
        "X-Cache": cached ? "HIT" : "MISS",
      },
    });
  } catch (err) {
    console.error("[/api/coins/[id]] Error:", err);

    // Return 404 for unknown coins
    const message = err instanceof Error ? err.message : "Unknown error";
    const is404 = message.includes("404") || message.includes("not found");

    return NextResponse.json(
      { data: null, error: is404 ? "Coin not found" : message } satisfies ApiResponse<null>,
      { status: is404 ? 404 : 500 }
    );
  }
}
