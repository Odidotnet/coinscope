"use client";

// ============================================================
// CoinScope — Market Coin Table
// Sortable, filterable, paginated coin table with live prices
// ============================================================

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Filter,
  RefreshCw,
} from "lucide-react";
import { MARKET_CAP_CATEGORIES } from "@/config/constants";
import type { Coin, SortDirection, SortField } from "@/lib/types";
import type { LiveTickerEntry } from "@/hooks/useLivePrices";
import { useSettingsStore } from "@/store/useSettingsStore";
import {
  formatCurrency,
  formatMarketCap,
  formatPercentage,
} from "@/lib/utils/formatters";
import { SparklineChart } from "@/components/charts/SparklineChart";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SkeletonRow } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils/cn";

interface CoinTableProps {
  coins: Coin[];
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  errorMessage?: string;
  onRetry: () => void;
  livePrices: Record<string, LiveTickerEntry>;
}

const PER_PAGE_OPTIONS = [25, 50, 100] as const;

export function CoinTable({
  coins,
  isLoading,
  isFetching,
  isError,
  errorMessage,
  onRetry,
  livePrices,
}: CoinTableProps) {
  const currency = useSettingsStore((s) => s.currency);
  const filters = useSettingsStore((s) => s.filters);
  const setFilters = useSettingsStore((s) => s.setFilters);

  const [quickFilter, setQuickFilter] = useState("");

  const handleSort = (field: SortField) => {
    if (filters.sortField === field) {
      setFilters({
        sortDirection: filters.sortDirection === "asc" ? "desc" : "asc",
      });
    } else {
      setFilters({
        sortField: field,
        sortDirection: field === "market_cap_rank" ? "asc" : "desc",
      });
    }
  };

  const displayedCoins = useMemo(() => {
    const q = quickFilter.trim().toLowerCase();
    const filtered = q
      ? coins.filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.symbol.toLowerCase().includes(q)
        )
      : coins;

    const dir: SortDirection = filters.sortDirection;
    const field: SortField = filters.sortField;

    return [...filtered].sort((a, b) => {
      const valA = a[field] ?? 0;
      const valB = b[field] ?? 0;
      return dir === "asc" ? valA - valB : valB - valA;
    });
  }, [coins, quickFilter, filters.sortField, filters.sortDirection]);

  const renderSortIcon = (field: SortField) => {
    if (filters.sortField !== field) {
      return <ArrowUpDown className="h-3 w-3 opacity-40" />;
    }
    return filters.sortDirection === "asc" ? (
      <ArrowUp className="h-3 w-3 text-primary" />
    ) : (
      <ArrowDown className="h-3 w-3 text-primary" />
    );
  };

  return (
    <section className="space-y-4">
      {/* Filter & Controls Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
          {MARKET_CAP_CATEGORIES.map((cat) => {
            const active = (filters.category ?? "") === cat.value;
            return (
              <button
                key={cat.label}
                type="button"
                onClick={() =>
                  setFilters({
                    category: cat.value || undefined,
                    page: 1,
                  })
                }
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap border",
                  active
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-border bg-card text-muted-foreground hover:text-foreground hover:bg-accent"
                )}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Quick Table Filter & Refresh */}
        <div className="flex items-center gap-2">
          <Input
            type="text"
            value={quickFilter}
            onChange={(e) => setQuickFilter(e.target.value)}
            placeholder="Filter table..."
            aria-label="Filter current coin table"
            startIcon={<Filter className="h-3.5 w-3.5" />}
            className="h-8 w-44 sm:w-52 text-xs bg-card"
          />

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRetry}
            disabled={isFetching}
            className="gap-1.5"
            aria-label="Refresh coin prices"
          >
            <RefreshCw
              className={cn("h-3.5 w-3.5", isFetching && "animate-spin")}
            />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
        </div>
      </div>

      {/* Data Table Card */}
      <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
        {isError ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center gap-3">
            <p className="text-sm font-medium text-foreground">
              Failed to load market data
            </p>
            <p className="text-xs text-muted-foreground max-w-md">
              {errorMessage ||
                "CoinGecko API rate limit may have been reached. Please try again in a moment."}
            </p>
            <Button type="button" size="sm" onClick={onRetry}>
              Retry Request
            </Button>
          </div>
        ) : isLoading && coins.length === 0 ? (
          <div>
            {Array.from({ length: 10 }).map((_, idx) => (
              <SkeletonRow key={idx} cols={7} />
            ))}
          </div>
        ) : displayedCoins.length === 0 ? (
          <div className="py-16 text-center text-sm text-muted-foreground">
            No cryptocurrencies match your current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-xs font-medium text-muted-foreground">
                  <th className="py-3 pl-4 pr-2 text-left w-12">
                    <button
                      type="button"
                      onClick={() => handleSort("market_cap_rank")}
                      className="inline-flex items-center gap-1 hover:text-foreground"
                    >
                      <span>#</span>
                      {renderSortIcon("market_cap_rank")}
                    </button>
                  </th>
                  <th className="py-3 px-3 text-left min-w-[180px]">Coin</th>
                  <th className="py-3 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleSort("current_price")}
                      className="inline-flex items-center justify-end gap-1 hover:text-foreground ml-auto"
                    >
                      <span>Price</span>
                      {renderSortIcon("current_price")}
                    </button>
                  </th>
                  <th className="py-3 px-3 text-right hidden sm:table-cell">
                    1h %
                  </th>
                  <th className="py-3 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleSort("price_change_percentage_24h")}
                      className="inline-flex items-center justify-end gap-1 hover:text-foreground ml-auto"
                    >
                      <span>24h %</span>
                      {renderSortIcon("price_change_percentage_24h")}
                    </button>
                  </th>
                  <th className="py-3 px-3 text-right hidden md:table-cell">
                    7d %
                  </th>
                  <th className="py-3 px-3 text-right hidden lg:table-cell">
                    <button
                      type="button"
                      onClick={() => handleSort("total_volume")}
                      className="inline-flex items-center justify-end gap-1 hover:text-foreground ml-auto"
                    >
                      <span>24h Volume</span>
                      {renderSortIcon("total_volume")}
                    </button>
                  </th>
                  <th className="py-3 px-3 text-right hidden md:table-cell">
                    <button
                      type="button"
                      onClick={() => handleSort("market_cap")}
                      className="inline-flex items-center justify-end gap-1 hover:text-foreground ml-auto"
                    >
                      <span>Market Cap</span>
                      {renderSortIcon("market_cap")}
                    </button>
                  </th>
                  <th className="py-3 pl-3 pr-4 text-right hidden xl:table-cell w-[140px]">
                    Last 7 Days
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border/70">
                {displayedCoins.map((coin) => {
                  const symLower = coin.symbol.toLowerCase();
                  const live = currency === "usd" ? livePrices[symLower] : undefined;
                  const price = live ? live.price : coin.current_price;
                  const change1h = coin.price_change_percentage_1h_in_currency;
                  const change24h = live
                    ? live.changePercent24h
                    : coin.price_change_percentage_24h;
                  const change7d = coin.price_change_percentage_7d_in_currency;

                  return (
                    <tr
                      key={coin.id}
                      className="group transition-colors hover:bg-accent/50"
                    >
                      {/* Rank */}
                      <td className="py-3.5 pl-4 pr-2 text-xs font-mono text-muted-foreground tabular-nums">
                        {coin.market_cap_rank ?? "—"}
                      </td>

                      {/* Coin Name & Symbol */}
                      <td className="py-3.5 px-3">
                        <Link
                          href={`/coin/${coin.id}`}
                          className="flex items-center gap-3"
                        >
                          <Image
                            src={coin.image}
                            alt={coin.name}
                            width={28}
                            height={28}
                            className="h-7 w-7 rounded-full shrink-0"
                          />
                          <div className="min-w-0">
                            <span className="font-semibold text-foreground group-hover:text-primary transition-colors block truncate">
                              {coin.name}
                            </span>
                            <span className="text-xs uppercase text-muted-foreground font-mono">
                              {coin.symbol}
                            </span>
                          </div>
                        </Link>
                      </td>

                      {/* Price */}
                      <td className="py-3.5 px-3 text-right font-mono font-medium tabular-nums">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {live && (
                            <span
                              title="Live Binance WebSocket price"
                              className={cn(
                                "h-1.5 w-1.5 rounded-full",
                                live.direction === "up"
                                  ? "bg-price-up"
                                  : live.direction === "down"
                                  ? "bg-price-down"
                                  : "bg-primary/70"
                              )}
                            />
                          )}
                          <span>{formatCurrency(price, currency)}</span>
                        </div>
                      </td>

                      {/* 1h % */}
                      <td
                        className={cn(
                          "py-3.5 px-3 text-right font-mono text-xs tabular-nums hidden sm:table-cell",
                          change1h == null
                            ? "text-muted-foreground"
                            : change1h >= 0
                            ? "price-up"
                            : "price-down"
                        )}
                      >
                        {formatPercentage(change1h)}
                      </td>

                      {/* 24h % */}
                      <td
                        className={cn(
                          "py-3.5 px-3 text-right font-mono text-xs font-medium tabular-nums",
                          change24h == null
                            ? "text-muted-foreground"
                            : change24h >= 0
                            ? "price-up"
                            : "price-down"
                        )}
                      >
                        {formatPercentage(change24h)}
                      </td>

                      {/* 7d % */}
                      <td
                        className={cn(
                          "py-3.5 px-3 text-right font-mono text-xs tabular-nums hidden md:table-cell",
                          change7d == null
                            ? "text-muted-foreground"
                            : change7d >= 0
                            ? "price-up"
                            : "price-down"
                        )}
                      >
                        {formatPercentage(change7d)}
                      </td>

                      {/* 24h Volume */}
                      <td className="py-3.5 px-3 text-right font-mono text-xs text-muted-foreground tabular-nums hidden lg:table-cell">
                        {formatMarketCap(coin.total_volume, currency)}
                      </td>

                      {/* Market Cap */}
                      <td className="py-3.5 px-3 text-right font-mono text-xs font-medium tabular-nums hidden md:table-cell">
                        {formatMarketCap(coin.market_cap, currency)}
                      </td>

                      {/* 7d Sparkline */}
                      <td className="py-2 pl-3 pr-4 hidden xl:table-cell">
                        <div className="flex justify-end">
                          <Link href={`/coin/${coin.id}`} aria-label={`View ${coin.name} chart`}>
                            <SparklineChart
                              prices={coin.sparkline_in_7d?.price}
                              isPositive={
                                change7d != null ? change7d >= 0 : undefined
                              }
                            />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <span>Rows per page:</span>
          <div className="inline-flex rounded-lg border border-border bg-card p-0.5">
            {PER_PAGE_OPTIONS.map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => setFilters({ perPage: count, page: 1 })}
                className={cn(
                  "rounded-md px-2.5 py-1 font-mono transition-colors",
                  filters.perPage === count
                    ? "bg-primary text-primary-foreground font-semibold"
                    : "hover:text-foreground"
                )}
              >
                {count}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={filters.page <= 1 || isFetching}
            onClick={() => setFilters({ page: Math.max(1, filters.page - 1) })}
            className="gap-1"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev
          </Button>
          <span className="px-2 font-mono font-medium text-foreground">
            Page {filters.page}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isFetching || (coins.length > 0 && coins.length < filters.perPage)}
            onClick={() => setFilters({ page: filters.page + 1 })}
            className="gap-1"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </section>
  );
}
