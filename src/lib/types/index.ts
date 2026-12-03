// ============================================================
// CoinScope — TypeScript Types
// ============================================================

import type { SupportedCurrency } from "@/config/constants";
export type { SupportedCurrency };

// --- Coin / Market Types ---

export interface Coin {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  fully_diluted_valuation: number | null;
  total_volume: number;
  high_24h: number;
  low_24h: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  price_change_percentage_1h_in_currency?: number;
  price_change_percentage_24h_in_currency?: number;
  price_change_percentage_7d_in_currency?: number;
  price_change_percentage_30d_in_currency?: number;
  market_cap_change_24h: number;
  market_cap_change_percentage_24h: number;
  circulating_supply: number;
  total_supply: number | null;
  max_supply: number | null;
  ath: number;
  ath_change_percentage: number;
  ath_date: string;
  atl: number;
  atl_change_percentage: number;
  atl_date: string;
  sparkline_in_7d?: { price: number[] };
  last_updated: string;
}

export interface CoinDetail {
  id: string;
  symbol: string;
  name: string;
  web_slug?: string;
  categories: string[];
  description: { en: string };
  links: {
    homepage: string[];
    whitepaper?: string;
    blockchain_site: string[];
    official_forum_url: string[];
    twitter_screen_name: string;
    telegram_channel_identifier: string;
    subreddit_url: string;
    repos_url: { github: string[]; bitbucket: string[] };
  };
  image: {
    thumb: string;
    small: string;
    large: string;
  };
  genesis_date: string | null;
  sentiment_votes_up_percentage: number;
  sentiment_votes_down_percentage: number;
  watchlist_portfolio_users: number;
  market_cap_rank: number | null;
  market_data: {
    current_price: Record<string, number>;
    ath: Record<string, number>;
    ath_change_percentage: Record<string, number>;
    ath_date: Record<string, string>;
    atl: Record<string, number>;
    atl_change_percentage: Record<string, number>;
    atl_date: Record<string, string>;
    market_cap: Record<string, number>;
    market_cap_rank: number | null;
    fully_diluted_valuation: Record<string, number>;
    total_volume: Record<string, number>;
    high_24h: Record<string, number>;
    low_24h: Record<string, number>;
    price_change_24h: number | null;
    price_change_percentage_24h: number | null;
    price_change_percentage_7d: number | null;
    price_change_percentage_30d: number | null;
    price_change_percentage_1y: number | null;
    price_change_percentage_1h_in_currency: Record<string, number>;
    price_change_percentage_24h_in_currency: Record<string, number>;
    price_change_percentage_7d_in_currency: Record<string, number>;
    price_change_percentage_30d_in_currency: Record<string, number>;
    price_change_percentage_1y_in_currency: Record<string, number>;
    total_supply: number | null;
    max_supply: number | null;
    circulating_supply: number | null;
    sparkline_7d?: { price: number[] };
    last_updated: string;
  };
  platforms: Record<string, string>;
  last_updated: string;
}

export interface SearchCoinResult {
  id: string;
  name: string;
  symbol: string;
  thumb: string;
  large?: string;
  market_cap_rank: number | null;
}

export interface MarketChartData {
  prices: [number, number][];
  total_volumes: [number, number][];
}

export interface GlobalMarketData {
  data: {
    active_cryptocurrencies: number;
    markets: number;
    total_market_cap: Record<string, number>;
    total_volume: Record<string, number>;
    market_cap_percentage: Record<string, number>;
    market_cap_change_percentage_24h_usd: number;
    updated_at: number;
  };
}

export interface TrendingCoin {
  item: {
    id: string;
    coin_id: number;
    name: string;
    symbol: string;
    market_cap_rank: number;
    thumb: string;
    small: string;
    large: string;
    slug: string;
    price_btc: number;
    score: number;
    data: {
      price: string;
      price_btc: string;
      price_change_percentage_24h: Record<string, number>;
      market_cap: string;
      market_cap_btc: string;
      total_volume: string;
      total_volume_btc: string;
      sparkline: string;
    };
  };
}

export interface OHLCVData {
  timestamp: number;
  open: number;
  high: number;
  close: number;
  low: number;
}

// --- API Response Types ---

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  cached?: boolean;
  timestamp?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  perPage: number;
  total?: number;
}

// --- Live Price Types ---

export interface LivePrice {
  symbol: string;       // e.g. "BTCUSDT"
  price: string;
  priceChange: string;
  priceChangePercent: string;
  volume: string;
  timestamp: number;
}

// --- Sort / Filter Types ---

export type SortField =
  | "market_cap_rank"
  | "current_price"
  | "price_change_percentage_24h"
  | "market_cap"
  | "total_volume";

export type SortDirection = "asc" | "desc";

export interface MarketFilters {
  category?: string;
  currency: string;
  page: number;
  perPage: number;
  sortField: SortField;
  sortDirection: SortDirection;
  search?: string;
}
