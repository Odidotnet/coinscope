// ============================================================
// CoinScope — Redis Cache Layer
// ============================================================
// Uses Upstash Redis REST API (serverless-compatible).
// Falls back gracefully when Redis is not configured.
// ============================================================

const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL?.trim();
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

const isConfigured = Boolean(
  REDIS_URL &&
    REDIS_URL.startsWith("http") &&
    REDIS_TOKEN &&
    !REDIS_TOKEN.startsWith("your_")
);

// In-memory fallback cache (survives Next.js dev hot-reloads via globalThis)
interface MemoryEntry {
  value: unknown;
  expiresAt: number;
}
const globalForCache = globalThis as unknown as {
  __coinscopeMemCache?: Map<string, MemoryEntry>;
  __coinscopeStaleCache?: Map<string, unknown>;
  __coinscopeInFlight?: Map<string, Promise<unknown>>;
};
const memCache =
  globalForCache.__coinscopeMemCache ??
  (globalForCache.__coinscopeMemCache = new Map<string, MemoryEntry>());
const staleCache =
  globalForCache.__coinscopeStaleCache ??
  (globalForCache.__coinscopeStaleCache = new Map<string, unknown>());
const inFlight =
  globalForCache.__coinscopeInFlight ??
  (globalForCache.__coinscopeInFlight = new Map<string, Promise<unknown>>());

if (!isConfigured && process.env.NODE_ENV === "production") {
  console.warn("[Cache] Redis not configured — using in-memory fallback cache.");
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
  if (!isConfigured) {
    const entry = memCache.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      memCache.delete(key);
      return null;
    }
    return entry.value as T;
  }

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
  if (!isConfigured) {
    memCache.set(key, {
      value,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
    return;
  }
  await redisCommand(["SET", key, JSON.stringify(value), "EX", ttlSeconds]);
}

/**
 * Delete a cache key.
 */
export async function cacheDel(key: string): Promise<void> {
  if (!isConfigured) {
    memCache.delete(key);
    return;
  }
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
  // 1. Try fresh cache first
  const cached = await cacheGet<T>(key);
  if (cached !== null) {
    return { data: cached, cached: true };
  }

  // 2. Deduplicate concurrent in-flight requests for the same key
  const existingFlight = inFlight.get(key) as Promise<T> | undefined;
  if (existingFlight) {
    const data = await existingFlight;
    return { data, cached: true };
  }

  // 3. Fetch fresh data with stale-if-error fallback
  const flight = (async () => {
    try {
      const data = await fetcher();
      staleCache.set(key, data);
      cacheSet(key, data, ttlSeconds).catch((err) =>
        console.error("[Cache] Failed to cache:", key, err)
      );
      return data;
    } catch (err) {
      if (staleCache.has(key)) {
        console.warn("[Cache] Serving stale data after fetch error:", key);
        return staleCache.get(key) as T;
      }
      throw err;
    } finally {
      inFlight.delete(key);
    }
  })();

  inFlight.set(key, flight);
  const data = await flight;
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
