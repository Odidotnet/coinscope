"use client";

// ============================================================
// CoinScope — Market Overview Dashboard Shell
// Coordinates live WebSocket ticker, trending cards, & table
// ============================================================

import { useCoins } from "@/hooks/useCoins";
import { useLivePrices } from "@/hooks/useLivePrices";
import { useSettingsStore } from "@/store/useSettingsStore";
import { GlobalMarketBar } from "@/components/layout/GlobalMarketBar";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { LiveTicker } from "@/components/market/LiveTicker";
import { TrendingStrip } from "@/components/market/TrendingStrip";
import { CoinTable } from "@/components/market/CoinTable";

export function MarketOverview() {
  const filters = useSettingsStore((s) => s.filters);

  const {
    data: coins = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useCoins({
    page: filters.page,
    perPage: filters.perPage,
    category: filters.category,
    sparkline: true,
  });

  const { prices: livePrices, status: wsStatus } = useLivePrices();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <GlobalMarketBar wsStatus={wsStatus} />
      <Header />
      <LiveTicker prices={livePrices} status={wsStatus} />

      <main className="flex-1 container mx-auto px-4 py-6 space-y-8">
        {/* Page Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Cryptocurrency Prices by Market Cap
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Real-time prices, 24h market movers, and 7-day trends across top digital assets.
            </p>
          </div>
        </div>

        {/* Trending & Top Movers */}
        <TrendingStrip coins={coins} isLoadingCoins={isLoading} />

        {/* Full Market Table */}
        <CoinTable
          coins={coins}
          isLoading={isLoading}
          isFetching={isFetching}
          isError={isError}
          errorMessage={error instanceof Error ? error.message : undefined}
          onRetry={() => refetch()}
          livePrices={livePrices}
        />
      </main>

      <Footer />
    </div>
  );
}
