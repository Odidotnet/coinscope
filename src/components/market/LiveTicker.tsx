"use client";

// ============================================================
// CoinScope — Live Binance WebSocket Ticker Strip
// ============================================================

import Link from "next/link";
import { Radio } from "lucide-react";
import type { LiveTickerEntry, WsConnectionStatus } from "@/hooks/useLivePrices";
import { formatCurrency, formatPercentage } from "@/lib/utils/formatters";
import { cn } from "@/lib/utils/cn";

const TICKER_COIN_META: Record<string, { id: string; name: string }> = {
  btc: { id: "bitcoin", name: "Bitcoin" },
  eth: { id: "ethereum", name: "Ethereum" },
  bnb: { id: "binancecoin", name: "BNB" },
  xrp: { id: "ripple", name: "XRP" },
  sol: { id: "solana", name: "Solana" },
  ada: { id: "cardano", name: "Cardano" },
  doge: { id: "dogecoin", name: "Dogecoin" },
  dot: { id: "polkadot", name: "Polkadot" },
  matic: { id: "matic-network", name: "Polygon" },
  ltc: { id: "litecoin", name: "Litecoin" },
};

interface LiveTickerProps {
  prices: Record<string, LiveTickerEntry>;
  status: WsConnectionStatus;
}

export function LiveTicker({ prices, status }: LiveTickerProps) {
  const entries = Object.keys(TICKER_COIN_META)
    .map((sym) => ({
      sym,
      meta: TICKER_COIN_META[sym],
      tick: prices[sym],
    }))
    .filter((item) => item.tick !== undefined);

  if (entries.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Live market prices"
      className="border-b border-border bg-secondary/25"
    >
      <div className="container mx-auto flex items-center gap-3 px-4 py-2 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground shrink-0 pr-2 border-r border-border">
          <Radio
            className={cn(
              "h-3.5 w-3.5",
              status === "live" ? "text-price-up animate-pulse" : "text-muted-foreground"
            )}
          />
          <span>Live USD</span>
        </div>

        <div className="flex items-center gap-4">
          {entries.map(({ sym, meta, tick }) => {
            const isUp = tick.changePercent24h >= 0;
            return (
              <Link
                key={sym}
                href={`/coin/${meta.id}`}
                className="flex items-center gap-2 rounded-lg px-2 py-1 text-xs transition-colors hover:bg-accent shrink-0"
              >
                <span className="font-semibold uppercase text-foreground">
                  {sym}
                </span>
                <span
                  className={cn(
                    "font-mono tabular-nums font-medium transition-colors",
                    tick.direction === "up" && "text-price-up",
                    tick.direction === "down" && "text-price-down"
                  )}
                >
                  {formatCurrency(tick.price, "usd")}
                </span>
                <span
                  className={cn(
                    "font-mono text-[11px] tabular-nums",
                    isUp ? "price-up" : "price-down"
                  )}
                >
                  {formatPercentage(tick.changePercent24h)}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
