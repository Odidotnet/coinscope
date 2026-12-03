"use client";

// ============================================================
// CoinScope — Trending Coins & Top Movers Strip
// ============================================================

import Link from "next/link";
import Image from "next/image";
import { Flame, TrendingDown, TrendingUp } from "lucide-react";
import { useTrending } from "@/hooks/useMarketSearch";
import type { Coin } from "@/lib/types";
import { useSettingsStore } from "@/store/useSettingsStore";
import { formatCurrency, formatPercentage } from "@/lib/utils/formatters";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils/cn";

interface TrendingStripProps {
  coins: Coin[];
  isLoadingCoins: boolean;
}

export function TrendingStrip({ coins, isLoadingCoins }: TrendingStripProps) {
  const { data: trending = [], isLoading: isLoadingTrending } = useTrending();
  const currency = useSettingsStore((s) => s.currency);

  // Derive top 3 gainers & losers from loaded market coins
  const sortedByChange = [...coins].filter(
    (c) => typeof c.price_change_percentage_24h === "number"
  );
  const topGainers = [...sortedByChange]
    .sort((a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h)
    .slice(0, 3);
  const topLosers = [...sortedByChange]
    .sort((a, b) => a.price_change_percentage_24h - b.price_change_percentage_24h)
    .slice(0, 3);

  return (
    <section id="trending" className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Card 1: Trending on CoinGecko */}
      <Card glass>
        <CardHeader className="pb-3 flex-row items-center justify-between space-y-0">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <Flame className="h-4 w-4 text-orange-400" />
            Trending Now
          </CardTitle>
          <Badge variant="neutral" className="text-[10px]">
            Top Search
          </Badge>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {isLoadingTrending ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between py-1">
                <div className="flex items-center gap-2.5">
                  <Skeleton className="h-6 w-6 rounded-full" />
                  <Skeleton className="h-4 w-24" />
                </div>
                <Skeleton className="h-4 w-14" />
              </div>
            ))
          ) : trending.length === 0 ? (
            <p className="text-xs text-muted-foreground py-3">
              Trending data unavailable
            </p>
          ) : (
            trending.slice(0, 3).map(({ item }) => {
              const change =
                item.data?.price_change_percentage_24h?.[currency] ??
                item.data?.price_change_percentage_24h?.usd;
              return (
                <Link
                  key={item.id}
                  href={`/coin/${item.id}`}
                  className="flex items-center justify-between rounded-lg px-2 py-1.5 -mx-2 transition-colors hover:bg-accent"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Image
                      src={item.small || item.thumb}
                      alt={item.name}
                      width={24}
                      height={24}
                      className="h-6 w-6 rounded-full shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{item.name}</p>
                      <p className="text-[11px] uppercase text-muted-foreground">
                        {item.symbol}
                        {item.market_cap_rank ? ` · #${item.market_cap_rank}` : ""}
                      </p>
                    </div>
                  </div>
                  {change != null && (
                    <Badge
                      variant={change >= 0 ? "up" : "down"}
                      className="tabular-nums shrink-0"
                    >
                      {formatPercentage(change)}
                    </Badge>
                  )}
                </Link>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Card 2: Top Gainers */}
      <Card glass>
        <CardHeader className="pb-3 flex-row items-center justify-between space-y-0">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <TrendingUp className="h-4 w-4 text-price-up" />
            Top Gainers
          </CardTitle>
          <Badge variant="up" className="text-[10px]">
            24h
          </Badge>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {isLoadingCoins && topGainers.length === 0 ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between py-1">
                <div className="flex items-center gap-2.5">
                  <Skeleton className="h-6 w-6 rounded-full" />
                  <Skeleton className="h-4 w-24" />
                </div>
                <Skeleton className="h-4 w-16" />
              </div>
            ))
          ) : (
            topGainers.map((coin) => (
              <Link
                key={coin.id}
                href={`/coin/${coin.id}`}
                className="flex items-center justify-between rounded-lg px-2 py-1.5 -mx-2 transition-colors hover:bg-accent"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Image
                    src={coin.image}
                    alt={coin.name}
                    width={24}
                    height={24}
                    className="h-6 w-6 rounded-full shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{coin.name}</p>
                    <p className="text-[11px] text-muted-foreground tabular-nums">
                      {formatCurrency(coin.current_price, currency)}
                    </p>
                  </div>
                </div>
                <Badge variant="up" className="tabular-nums shrink-0">
                  {formatPercentage(coin.price_change_percentage_24h)}
                </Badge>
              </Link>
            ))
          )}
        </CardContent>
      </Card>

      {/* Card 3: Top Losers */}
      <Card glass>
        <CardHeader className="pb-3 flex-row items-center justify-between space-y-0">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <TrendingDown className="h-4 w-4 text-price-down" />
            Top Losers
          </CardTitle>
          <Badge variant="down" className="text-[10px]">
            24h
          </Badge>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {isLoadingCoins && topLosers.length === 0 ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between py-1">
                <div className="flex items-center gap-2.5">
                  <Skeleton className="h-6 w-6 rounded-full" />
                  <Skeleton className="h-4 w-24" />
                </div>
                <Skeleton className="h-4 w-16" />
              </div>
            ))
          ) : (
            topLosers.map((coin) => (
              <Link
                key={coin.id}
                href={`/coin/${coin.id}`}
                className="flex items-center justify-between rounded-lg px-2 py-1.5 -mx-2 transition-colors hover:bg-accent"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Image
                    src={coin.image}
                    alt={coin.name}
                    width={24}
                    height={24}
                    className="h-6 w-6 rounded-full shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{coin.name}</p>
                    <p className="text-[11px] text-muted-foreground tabular-nums">
                      {formatCurrency(coin.current_price, currency)}
                    </p>
                  </div>
                </div>
                <Badge
                  variant={coin.price_change_percentage_24h >= 0 ? "up" : "down"}
                  className={cn("tabular-nums shrink-0")}
                >
                  {formatPercentage(coin.price_change_percentage_24h)}
                </Badge>
              </Link>
            ))
          )}
        </CardContent>
      </Card>
    </section>
  );
}
