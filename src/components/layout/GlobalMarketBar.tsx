"use client";

// ============================================================
// CoinScope — Global Market Stats Bar
// Top ticker bar displaying aggregate market metrics
// ============================================================

import { Activity, Coins, Globe, TrendingDown, TrendingUp } from "lucide-react";
import { useMarketGlobal } from "@/hooks/useMarketGlobal";
import { useSettingsStore } from "@/store/useSettingsStore";
import { formatCurrency, formatPercentage } from "@/lib/utils/formatters";
import { Skeleton } from "@/components/ui/skeleton";
import type { WsConnectionStatus } from "@/hooks/useLivePrices";
import { cn } from "@/lib/utils/cn";

interface GlobalMarketBarProps {
  wsStatus?: WsConnectionStatus;
}

export function GlobalMarketBar({ wsStatus }: GlobalMarketBarProps) {
  const { data, isLoading, isError } = useMarketGlobal();
  const currency = useSettingsStore((s) => s.currency);

  const market = data?.data;
  const totalCap = market?.total_market_cap?.[currency] ?? market?.total_market_cap?.usd;
  const totalVol = market?.total_volume?.[currency] ?? market?.total_volume?.usd;
  const capChange = market?.market_cap_change_percentage_24h_usd;
  const btcDom = market?.market_cap_percentage?.btc;
  const ethDom = market?.market_cap_percentage?.eth;

  return (
    <div className="border-b border-border bg-card/60 backdrop-blur-sm">
      <div className="container mx-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 px-4 py-2 text-xs text-muted-foreground">
        {isLoading ? (
          <div className="flex items-center gap-5 overflow-hidden">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-3.5 w-36" />
            <Skeleton className="h-3.5 w-32" />
            <Skeleton className="h-3.5 w-28 hidden sm:block" />
          </div>
        ) : isError || !market ? (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Globe className="h-3.5 w-3.5" />
            <span>Global market stats temporarily unavailable</span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <div className="flex items-center gap-1.5">
              <Coins className="h-3.5 w-3.5 text-primary" />
              <span>Coins:</span>
              <span className="font-medium text-foreground tabular-nums">
                {market.active_cryptocurrencies.toLocaleString()}
              </span>
            </div>

            <div className="hidden sm:flex items-center gap-1.5">
              <span>Exchanges:</span>
              <span className="font-medium text-foreground tabular-nums">
                {market.markets.toLocaleString()}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <span>Market Cap:</span>
              <span className="font-medium text-foreground tabular-nums">
                {formatCurrency(totalCap, currency, true)}
              </span>
              {capChange != null && (
                <span
                  className={cn(
                    "inline-flex items-center gap-0.5 font-medium tabular-nums",
                    capChange >= 0 ? "price-up" : "price-down"
                  )}
                >
                  {capChange >= 0 ? (
                    <TrendingUp className="h-3 w-3" />
                  ) : (
                    <TrendingDown className="h-3 w-3" />
                  )}
                  {formatPercentage(capChange)}
                </span>
              )}
            </div>

            <div className="hidden md:flex items-center gap-1.5">
              <span>24h Vol:</span>
              <span className="font-medium text-foreground tabular-nums">
                {formatCurrency(totalVol, currency, true)}
              </span>
            </div>

            {btcDom != null && (
              <div className="hidden lg:flex items-center gap-2">
                <span>Dominance:</span>
                <span className="font-medium text-foreground tabular-nums">
                  BTC {btcDom.toFixed(1)}%
                </span>
                {ethDom != null && (
                  <span className="font-medium text-foreground tabular-nums">
                    · ETH {ethDom.toFixed(1)}%
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        {/* Live WebSocket Status Pill */}
        {wsStatus && (
          <div className="flex items-center gap-1.5 shrink-0">
            <span
              className={cn(
                "h-2 w-2 rounded-full",
                wsStatus === "live" && "bg-price-up animate-pulse",
                wsStatus === "connecting" && "bg-amber-400 animate-pulse",
                wsStatus === "disconnected" && "bg-muted-foreground/50"
              )}
            />
            <Activity className="h-3 w-3 hidden sm:inline" />
            <span className="font-medium">
              {wsStatus === "live"
                ? "Live Stream"
                : wsStatus === "connecting"
                ? "Connecting..."
                : "REST Polling"}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
