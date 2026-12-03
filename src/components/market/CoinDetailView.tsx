"use client";

// ============================================================
// CoinScope — Coin Detail View
// Full coin intelligence: live price, charts, converter, stats
// ============================================================

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowLeftRight,
  BarChart3,
  CandlestickChart,
  ChevronRight,
  ExternalLink,
  Globe,
  RefreshCw,
} from "lucide-react";
import { useCoinDetail } from "@/hooks/useCoinDetail";
import { useLivePrices } from "@/hooks/useLivePrices";
import { useSettingsStore } from "@/store/useSettingsStore";
import {
  formatCurrency,
  formatDate,
  formatMarketCap,
  formatNumber,
  formatPercentage,
} from "@/lib/utils/formatters";
import { GlobalMarketBar } from "@/components/layout/GlobalMarketBar";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { PriceChart } from "@/components/charts/PriceChart";
import { TradingViewWidget } from "@/components/charts/TradingViewWidget";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils/cn";

interface CoinDetailViewProps {
  coinId: string;
}

/** Strip HTML tags from CoinGecko description safely without dangerouslySetInnerHTML */
function stripHtml(html: string): string {
  return html
    .replace(/<a[^>]*>(.*?)<\/a>/gi, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

export function CoinDetailView({ coinId }: CoinDetailViewProps) {
  const currency = useSettingsStore((s) => s.currency);
  const { data: coin, isLoading, isError, error, refetch } = useCoinDetail(coinId);

  const [chartTab, setChartTab] = useState<"price" | "tradingview">("price");
  const [coinAmount, setCoinAmount] = useState<string>("1");

  const coinSymbol = coin?.symbol?.toLowerCase() ?? "";
  const wsPairs = useMemo(() => {
    if (!coinSymbol) return [];
    if (coinSymbol === "usdt" || coinSymbol === "usdc" || coinSymbol === "dai") {
      return [];
    }
    return [`${coinSymbol}usdt`];
  }, [coinSymbol]);

  const { prices: livePrices, status: wsStatus } = useLivePrices(
    wsPairs,
    wsPairs.length > 0
  );

  const md = coin?.market_data;
  const baseSymbol = coin?.symbol?.toLowerCase() ?? "";
  const liveTick = currency === "usd" ? livePrices[baseSymbol] : undefined;

  const currentPrice =
    liveTick?.price ?? md?.current_price?.[currency] ?? md?.current_price?.usd ?? 0;
  const change24h =
    liveTick?.changePercent24h ??
    md?.price_change_percentage_24h_in_currency?.[currency] ??
    md?.price_change_percentage_24h ??
    0;

  const high24h = md?.high_24h?.[currency] ?? md?.high_24h?.usd;
  const low24h = md?.low_24h?.[currency] ?? md?.low_24h?.usd;
  const marketCap = md?.market_cap?.[currency] ?? md?.market_cap?.usd;
  const fdv =
    md?.fully_diluted_valuation?.[currency] ?? md?.fully_diluted_valuation?.usd;
  const volume24h = md?.total_volume?.[currency] ?? md?.total_volume?.usd;
  const ath = md?.ath?.[currency] ?? md?.ath?.usd;
  const athChange =
    md?.ath_change_percentage?.[currency] ?? md?.ath_change_percentage?.usd;
  const athDate = md?.ath_date?.[currency] ?? md?.ath_date?.usd;
  const atl = md?.atl?.[currency] ?? md?.atl?.usd;
  const atlChange =
    md?.atl_change_percentage?.[currency] ?? md?.atl_change_percentage?.usd;
  const atlDate = md?.atl_date?.[currency] ?? md?.atl_date?.usd;

  // 24h range position percentage
  const rangePct =
    high24h != null && low24h != null && high24h > low24h
      ? Math.min(100, Math.max(0, ((currentPrice - low24h) / (high24h - low24h)) * 100))
      : null;

  // Supply progress percentage
  const supplyPct =
    md?.circulating_supply != null && md?.max_supply != null && md.max_supply > 0
      ? Math.min(100, (md.circulating_supply / md.max_supply) * 100)
      : null;

  const numericAmount = Number(coinAmount);
  const convertedValue =
    Number.isFinite(numericAmount) && numericAmount >= 0
      ? numericAmount * currentPrice
      : 0;

  const rawDescription = coin?.description?.en ?? "";
  const cleanDescription = useMemo(
    () => (rawDescription ? stripHtml(rawDescription) : ""),
    [rawDescription]
  );

  const perfItems = [
    {
      label: "1h",
      value:
        md?.price_change_percentage_1h_in_currency?.[currency] ??
        md?.price_change_percentage_1h_in_currency?.usd,
    },
    {
      label: "24h",
      value:
        md?.price_change_percentage_24h_in_currency?.[currency] ??
        md?.price_change_percentage_24h,
    },
    {
      label: "7d",
      value:
        md?.price_change_percentage_7d_in_currency?.[currency] ??
        md?.price_change_percentage_7d,
    },
    {
      label: "30d",
      value:
        md?.price_change_percentage_30d_in_currency?.[currency] ??
        md?.price_change_percentage_30d,
    },
    {
      label: "1y",
      value:
        md?.price_change_percentage_1y_in_currency?.[currency] ??
        md?.price_change_percentage_1y,
    },
  ];

  const links = [
    ...(coin?.links?.homepage?.filter(Boolean).slice(0, 1) ?? []).map((url) => ({
      label: "Official Website",
      url,
    })),
    ...(coin?.links?.blockchain_site?.filter(Boolean).slice(0, 2) ?? []).map(
      (url, i) => ({
        label: i === 0 ? "Block Explorer" : "Explorer #2",
        url,
      })
    ),
    ...(coin?.links?.repos_url?.github?.filter(Boolean).slice(0, 1) ?? []).map(
      (url) => ({
        label: "GitHub",
        url,
      })
    ),
    ...(coin?.links?.twitter_screen_name
      ? [
          {
            label: "X (Twitter)",
            url: `https://x.com/${coin.links.twitter_screen_name}`,
          },
        ]
      : []),
    ...(coin?.links?.subreddit_url
      ? [{ label: "Reddit", url: coin.links.subreddit_url }]
      : []),
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <GlobalMarketBar wsStatus={wsPairs.length > 0 ? wsStatus : undefined} />
      <Header />

      <main className="flex-1 container mx-auto px-4 py-6 space-y-6">
        {/* Breadcrumb */}
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Markets
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-foreground font-medium capitalize">
              {coin?.name ?? coinId}
            </span>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => refetch()}
            className="gap-1.5 text-xs"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <Skeleton className="h-12 w-12 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-7 w-48" />
                <Skeleton className="h-5 w-32" />
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Skeleton className="lg:col-span-2 h-[440px] rounded-xl" />
              <Skeleton className="h-[440px] rounded-xl" />
            </div>
          </div>
        ) : isError || !coin || !md ? (
          <Card className="p-12 text-center space-y-4">
            <h1 className="text-xl font-bold">Unable to load coin details</h1>
            <p className="text-sm text-muted-foreground">
              {error instanceof Error
                ? error.message
                : "This coin may not exist or the API rate limit was reached."}
            </p>
            <div className="flex justify-center gap-3">
              <Button type="button" onClick={() => refetch()}>
                Try Again
              </Button>
              <Button asChild variant="outline">
                <Link href="/">Back to Markets</Link>
              </Button>
            </div>
          </Card>
        ) : (
          <>
            {/* Top Coin Identity & Price Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 rounded-xl border border-border bg-card p-5 shadow-sm">
              <div className="flex items-center gap-4">
                <Image
                  src={coin.image?.large || coin.image?.small || coin.image?.thumb}
                  alt={coin.name}
                  width={52}
                  height={52}
                  className="h-12 w-12 rounded-full shrink-0"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                      {coin.name}
                    </h1>
                    <span className="text-sm font-mono uppercase text-muted-foreground">
                      {coin.symbol}
                    </span>
                    {coin.market_cap_rank && (
                      <Badge variant="rank">Rank #{coin.market_cap_rank}</Badge>
                    )}
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {coin.categories
                      ?.filter(Boolean)
                      .slice(0, 4)
                      .map((cat) => (
                        <Badge
                          key={cat}
                          variant="neutral"
                          className="text-[11px] font-normal"
                        >
                          {cat}
                        </Badge>
                      ))}
                  </div>
                </div>
              </div>

              <div className="md:text-right space-y-2">
                <div className="flex md:justify-end items-baseline gap-3">
                  <span
                    className={cn(
                      "text-3xl sm:text-4xl font-bold font-mono tabular-nums transition-colors",
                      liveTick?.direction === "up" && "text-price-up",
                      liveTick?.direction === "down" && "text-price-down"
                    )}
                  >
                    {formatCurrency(currentPrice, currency)}
                  </span>
                  <Badge
                    variant={change24h >= 0 ? "up" : "down"}
                    className="text-sm px-2.5 py-1 tabular-nums"
                  >
                    {formatPercentage(change24h)} (24h)
                  </Badge>
                </div>

                {/* 24h Low / High Range Bar */}
                {rangePct !== null && low24h != null && high24h != null && (
                  <div className="w-full md:w-72 md:ml-auto space-y-1">
                    <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-price-down via-amber-400 to-price-up"
                        style={{ width: `${rangePct}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] font-mono text-muted-foreground tabular-nums">
                      <span>Low: {formatCurrency(low24h, currency)}</span>
                      <span>24h Range</span>
                      <span>High: {formatCurrency(high24h, currency)}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Main Grid: Charts (2 cols) + Stats & Converter (1 col) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left 2 Columns: Charts + Performance + Description */}
              <div className="lg:col-span-2 space-y-6">
                <Card>
                  <CardHeader className="pb-3 flex-row flex-wrap items-center justify-between gap-3 space-y-0">
                    <CardTitle className="text-base font-semibold">
                      {coin.name} ({coin.symbol.toUpperCase()}) Chart
                    </CardTitle>

                    <div className="inline-flex rounded-lg border border-border bg-secondary/40 p-1">
                      <button
                        type="button"
                        onClick={() => setChartTab("price")}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors",
                          chartTab === "price"
                            ? "bg-background text-foreground shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        <BarChart3 className="h-3.5 w-3.5" />
                        Price History
                      </button>
                      <button
                        type="button"
                        onClick={() => setChartTab("tradingview")}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors",
                          chartTab === "tradingview"
                            ? "bg-background text-foreground shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        <CandlestickChart className="h-3.5 w-3.5" />
                        TradingView
                      </button>
                    </div>
                  </CardHeader>

                  <CardContent>
                    {chartTab === "price" ? (
                      <PriceChart coinId={coin.id} />
                    ) : (
                      <TradingViewWidget symbol={coin.symbol} height={440} />
                    )}
                  </CardContent>
                </Card>

                {/* Multi-Timeframe Performance */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Price Performance</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                      {perfItems.map((item) => (
                        <div
                          key={item.label}
                          className="rounded-lg border border-border bg-secondary/30 p-3 text-center"
                        >
                          <p className="text-xs text-muted-foreground uppercase">
                            {item.label}
                          </p>
                          <p
                            className={cn(
                              "mt-1 text-sm font-semibold font-mono tabular-nums",
                              item.value == null
                                ? "text-muted-foreground"
                                : item.value >= 0
                                ? "price-up"
                                : "price-down"
                            )}
                          >
                            {formatPercentage(item.value)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* About Section */}
                {cleanDescription && (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">
                        About {coin.name}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-line">
                        {cleanDescription.length > 1400
                          ? `${cleanDescription.slice(0, 1400)}...`
                          : cleanDescription}
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Right Column: Converter, Market Stats, ATH/ATL, Links */}
              <div className="space-y-6">
                {/* Quick Currency Converter */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <ArrowLeftRight className="h-4 w-4 text-primary" />
                      {coin.symbol.toUpperCase()} Converter
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="coin-converter-input"
                        className="text-xs text-muted-foreground uppercase font-mono"
                      >
                        {coin.symbol}
                      </label>
                      <Input
                        id="coin-converter-input"
                        type="number"
                        min="0"
                        step="any"
                        value={coinAmount}
                        onChange={(e) => setCoinAmount(e.target.value)}
                        className="font-mono"
                      />
                    </div>
                    <div className="rounded-lg border border-border bg-secondary/40 px-3 py-2.5 flex items-center justify-between">
                      <span className="text-xs uppercase font-mono text-muted-foreground">
                        {currency}
                      </span>
                      <span className="text-base font-bold font-mono tabular-nums">
                        {formatCurrency(convertedValue, currency)}
                      </span>
                    </div>
                  </CardContent>
                </Card>

                {/* Key Market Metrics */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Market Statistics</CardTitle>
                  </CardHeader>
                  <CardContent className="divide-y divide-border/70 text-sm">
                    <div className="flex items-center justify-between py-2.5">
                      <span className="text-muted-foreground">Market Cap</span>
                      <span className="font-mono font-medium tabular-nums">
                        {formatMarketCap(marketCap, currency)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2.5">
                      <span className="text-muted-foreground">
                        Fully Diluted Valuation
                      </span>
                      <span className="font-mono font-medium tabular-nums">
                        {formatMarketCap(fdv, currency)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2.5">
                      <span className="text-muted-foreground">
                        24h Trading Volume
                      </span>
                      <span className="font-mono font-medium tabular-nums">
                        {formatMarketCap(volume24h, currency)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2.5">
                      <span className="text-muted-foreground">
                        Volume / Market Cap
                      </span>
                      <span className="font-mono font-medium tabular-nums">
                        {marketCap && volume24h
                          ? `${((volume24h / marketCap) * 100).toFixed(2)}%`
                          : "—"}
                      </span>
                    </div>
                    <div className="py-2.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">
                          Circulating Supply
                        </span>
                        <span className="font-mono font-medium tabular-nums">
                          {formatNumber(md.circulating_supply)}{" "}
                          <span className="uppercase text-xs text-muted-foreground">
                            {coin.symbol}
                          </span>
                        </span>
                      </div>
                      {supplyPct !== null && (
                        <div className="space-y-1">
                          <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden">
                            <div
                              className="h-full rounded-full bg-primary"
                              style={{ width: `${supplyPct}%` }}
                            />
                          </div>
                          <p className="text-[11px] text-right text-muted-foreground font-mono">
                            {supplyPct.toFixed(1)}% of max supply
                          </p>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between py-2.5">
                      <span className="text-muted-foreground">Total Supply</span>
                      <span className="font-mono font-medium tabular-nums">
                        {md.total_supply ? formatNumber(md.total_supply) : "∞"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2.5">
                      <span className="text-muted-foreground">Max Supply</span>
                      <span className="font-mono font-medium tabular-nums">
                        {md.max_supply ? formatNumber(md.max_supply) : "∞"}
                      </span>
                    </div>
                  </CardContent>
                </Card>

                {/* All-Time High & Low */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Historical Extremes</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 text-sm">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-muted-foreground">All-Time High</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(athDate)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono font-semibold tabular-nums">
                          {formatCurrency(ath, currency)}
                        </p>
                        <p
                          className={cn(
                            "text-xs font-mono tabular-nums",
                            (athChange ?? 0) >= 0 ? "price-up" : "price-down"
                          )}
                        >
                          {formatPercentage(athChange)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start justify-between gap-2 border-t border-border/70 pt-3">
                      <div>
                        <p className="text-muted-foreground">All-Time Low</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(atlDate)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono font-semibold tabular-nums">
                          {formatCurrency(atl, currency)}
                        </p>
                        <p
                          className={cn(
                            "text-xs font-mono tabular-nums",
                            (atlChange ?? 0) >= 0 ? "price-up" : "price-down"
                          )}
                        >
                          {formatPercentage(atlChange)}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Official Links */}
                {links.length > 0 && (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="flex items-center gap-2 text-base">
                        <Globe className="h-4 w-4 text-primary" />
                        Official Links
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-wrap gap-2">
                      {links.map((link) => (
                        <a
                          key={link.url}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-secondary/40 px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent"
                        >
                          <span>{link.label}</span>
                          <ExternalLink className="h-3 w-3 text-muted-foreground" />
                        </a>
                      ))}
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
