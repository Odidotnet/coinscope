// ============================================================
// CoinScope — App Configuration Constants
// ============================================================

export const APP_CONFIG = {
  name: "CoinScope",
  description: "Real-time crypto market intelligence platform",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  defaultCurrency: "usd",
  defaultPerPage: 50,
  maxPerPage: 250,
} as const;

// Supported fiat currencies
export const SUPPORTED_CURRENCIES = [
  { code: "usd", symbol: "$", name: "US Dollar" },
  { code: "eur", symbol: "€", name: "Euro" },
  { code: "gbp", symbol: "£", name: "British Pound" },
  { code: "jpy", symbol: "¥", name: "Japanese Yen" },
  { code: "btc", symbol: "₿", name: "Bitcoin" },
  { code: "eth", symbol: "Ξ", name: "Ethereum" },
] as const;

export type SupportedCurrency = (typeof SUPPORTED_CURRENCIES)[number]["code"];

// Cache TTLs (in seconds)
export const CACHE_TTL = {
  COINS_LIST: 60,         // 1 min — paginated market list
  COIN_DETAIL: 30,        // 30s — single coin detail
  MARKET_GLOBAL: 60,      // 1 min — global market stats
  TRENDING: 300,          // 5 min — trending coins
  SEARCH: 60,             // 1 min — search results
  HISTORY: 300,           // 5 min — OHLCV history
  LIVE_PRICE: 5,          // 5s — live WebSocket prices
} as const;

// CoinGecko API rate limits (free tier: ~10-30 req/min)
export const RATE_LIMITS = {
  COINGECKO_FREE: { requests: 10, windowMs: 60_000 },
  COINGECKO_PRO: { requests: 500, windowMs: 60_000 },
  COINMARKETCAP: { requests: 30, windowMs: 60_000 },
  BINANCE_REST: { requests: 1200, windowMs: 60_000 },
} as const;

// Market cap categories
export const MARKET_CAP_CATEGORIES = [
  { label: "All", value: "" },
  { label: "Layer 1", value: "layer-1" },
  { label: "DeFi", value: "decentralized-finance-defi" },
  { label: "NFT", value: "non-fungible-tokens-nft" },
  { label: "Metaverse", value: "metaverse" },
  { label: "Stablecoins", value: "stablecoins" },
  { label: "GameFi", value: "play-to-earn" },
] as const;

// Binance WebSocket pairs to stream by default (top 10)
export const DEFAULT_WS_PAIRS = [
  "btcusdt", "ethusdt", "bnbusdt", "xrpusdt", "solusdt",
  "adausdt", "dogeusdt", "dotusdt", "maticusdt", "ltcusdt",
];

// Chart time ranges
export const CHART_RANGES = [
  { label: "1H", value: "1", interval: "m1" },
  { label: "24H", value: "1", interval: "h1" },
  { label: "7D", value: "7", interval: "h4" },
  { label: "1M", value: "30", interval: "d1" },
  { label: "3M", value: "90", interval: "d1" },
  { label: "1Y", value: "365", interval: "w1" },
] as const;
