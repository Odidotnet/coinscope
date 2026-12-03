// ============================================================
// CoinScope — sitemap.xml Generator
// ============================================================

import type { MetadataRoute } from "next";
import { APP_CONFIG } from "@/config/constants";

const FEATURED_COIN_IDS = [
  "bitcoin",
  "ethereum",
  "tether",
  "binancecoin",
  "solana",
  "ripple",
  "usd-coin",
  "cardano",
  "dogecoin",
  "tron",
  "avalanche-2",
  "chainlink",
  "polkadot",
  "litecoin",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  return [
    {
      url: APP_CONFIG.url,
      lastModified: now,
      changeFrequency: "always",
      priority: 1,
    },
    ...FEATURED_COIN_IDS.map((id) => ({
      url: `${APP_CONFIG.url}/coin/${id}`,
      lastModified: now,
      changeFrequency: "hourly" as const,
      priority: 0.8,
    })),
  ];
}
