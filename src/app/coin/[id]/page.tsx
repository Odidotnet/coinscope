// ============================================================
// CoinScope — Coin Detail Page (/coin/[id])
// ============================================================

import type { Metadata } from "next";
import { CoinDetailView } from "@/components/market/CoinDetailView";

interface CoinPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: CoinPageProps): Promise<Metadata> {
  const { id } = await params;
  const displayName = id
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

  return {
    title: `${displayName} Price, Chart & Market Cap`,
    description: `Live ${displayName} price, historical charts, market cap, 24h trading volume, supply metrics, and TradingView analysis on CoinScope.`,
  };
}

export default async function CoinPage({ params }: CoinPageProps) {
  const { id } = await params;
  return <CoinDetailView coinId={id} />;
}
