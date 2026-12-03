// ============================================================
// CoinScope — GET /api/coins/[id]/chart
// Returns historical price & volume chart data with caching
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { getCoinMarketChart } from "@/lib/api/coingecko";
import { withCache, CacheKeys } from "@/lib/cache/redis";
import { CACHE_TTL } from "@/config/constants";
import type { ApiResponse, MarketChartData } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RouteParams {
  params: Promise<{ id: string }>;
}

const VALID_DAYS = new Set(["1", "7", "14", "30", "90", "365", "max"]);

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    if (!id || typeof id !== "string") {
      return NextResponse.json(
        { data: null, error: "Invalid coin ID" } satisfies ApiResponse<null>,
        { status: 400 }
      );
    }

    const { searchParams } = request.nextUrl;
    const currency = (searchParams.get("currency") ?? "usd").toLowerCase();
    const rawDays = searchParams.get("days") ?? "7";
    const safeDays = VALID_DAYS.has(rawDays) ? rawDays : "7";
    const daysParam: number | "max" = safeDays === "max" ? "max" : Number(safeDays);

    const { data, cached } = await withCache<MarketChartData>(
      CacheKeys.coinHistory(id, safeDays, currency),
      CACHE_TTL.HISTORY,
      () => getCoinMarketChart(id, currency, daysParam)
    );

    const response: ApiResponse<MarketChartData> = {
      data,
      error: null,
      cached,
      timestamp: Date.now(),
    };

    return NextResponse.json(response, {
      headers: {
        "Cache-Control": `public, s-maxage=${CACHE_TTL.HISTORY}, stale-while-revalidate=30`,
        "X-Cache": cached ? "HIT" : "MISS",
      },
    });
  } catch (err) {
    console.error("[/api/coins/[id]/chart] Error:", err);
    return NextResponse.json(
      {
        data: null,
        error: err instanceof Error ? err.message : "Failed to fetch chart data",
      } satisfies ApiResponse<null>,
      { status: 500 }
    );
  }
}
