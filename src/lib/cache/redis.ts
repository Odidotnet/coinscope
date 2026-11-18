// ============================================================
// CoinScope — Redis Cache Layer
// ============================================================
// Uses Upstash Redis REST API (serverless-compatible).
// Falls back gracefully when Redis is not configured.
// ============================================================

const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;

const isConfigured = Boolean(REDIS_URL && REDIS_TOKEN);

if (!isConfigured && process.env.NODE_ENV === "production") {
  console.warn("[Cache] Redis not configured — caching is disabled.");
}

// ── Low-level REST client ───────────────────────────────────

async function redisCommand<T>(command: unknown[]): Promise<T | null> {
  if (!isConfigured) return null;

  try {
    const res = await fetch(`${REDIS_URL}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${REDIS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(command),
    });

    if (!res.ok) {
      console.error(`[Cache] Redis error: ${res.status}`);
      return null;
    }

    const json = await res.json() as { result: T };
    return json.result;
  } catch (err) {
    console.error("[Cache] Redis request failed:", err);
    return null;
  }
}

// ── Public Cache API ────────────────────────────────────────

/**
 * Get a cached value by key.
 * Returns null if not found or Redis unavailable.
 */
export async function cacheGet<T>(key: string): Promise<T | null> {
  const result = await redisCommand<string>(["GET", key]);
  if (!result) return null;
  try {
    return JSON.parse(result) as T;
  } catch {
    return null;
  }
}

/**
 * Set a value in cache with a TTL (seconds).
 */
export async function cacheSet(
  key: string,
  value: unknown,
  ttlSeconds: number
): Promise<void> {
  await redisCommand(["SET", key, JSON.stringify(value), "EX", ttlSeconds]);
}

/**
 * Delete a cache key.
 */
export async function cacheDel(key: string): Promise<void> {
  await redisCommand(["DEL", key]);
}

/**
 * Cache-aside helper: returns cached value or fetches fresh,
 * stores result in cache, and returns it.
 */
export async function withCache<T>(
  key: string,
  ttlSeconds: number,
  fetcher: () => Promise<T>
): Promise<{ data: T; cached: boolean }> {
  // Try cache first
  const cached = await cacheGet<T>(key);
  if (cached !== null) {
    return { data: cached, cached: true };
  }

  // Fetch fresh data
  const data = await fetcher();

  // Store in cache (don't await — fire and forget)
  cacheSet(key, data, ttlSeconds).catch((err) =>
    console.error("[Cache] Failed to cache:", key, err)
  );

  return { data, cached: false };
}

// ── Cache Key Builders ──────────────────────────────────────

export const CacheKeys = {
  coinsList: (page: number, perPage: number, currency: string, category?: string) =>
    `coins:list:${currency}:${page}:${perPage}${category ? `:${category}` : ""}`,

  coinDetail: (id: string) =>
    `coins:detail:${id}`,

  marketGlobal: () =>
    `market:global`,

  trending: () =>
    `trending:coins`,

  search: (query: string) =>
    `search:${query.toLowerCase().trim()}`,

  coinHistory: (id: string, days: number | string, currency: string) =>
    `history:${id}:${currency}:${days}`,

  coinOHLC: (id: string, days: number | string, currency: string) =>
    `ohlc:${id}:${currency}:${days}`,

  livePrice: (symbol: string) =>
    `prices:live:${symbol.toLowerCase()}`,
} as const;
