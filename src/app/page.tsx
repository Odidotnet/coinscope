// ============================================================
// CoinScope — Home Page (Market Overview)
// ============================================================

import type { Metadata } from "next";
import { MarketOverview } from "@/components/market/MarketOverview";

export const metadata: Metadata = {
  title: "Crypto Market Overview",
  description:
    "Track real-time cryptocurrency prices, market caps, trading volumes, 24h changes, and 7-day trends for thousands of coins.",
};

export default function HomePage() {
  return <MarketOverview />;
}
