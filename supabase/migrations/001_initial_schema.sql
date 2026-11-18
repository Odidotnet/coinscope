-- ============================================================
-- CoinScope — Supabase Database Migration 001
-- Creates all core tables with indexes and RLS policies
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── coins ───────────────────────────────────────────────────
-- Master coin list synced from CoinGecko.
-- Public read, service-role write.

CREATE TABLE IF NOT EXISTS coins (
    id                              TEXT PRIMARY KEY,
    symbol                          TEXT NOT NULL,
    name                            TEXT NOT NULL,
    image_url                       TEXT,
    current_price                   DECIMAL(24, 8),
    market_cap                      BIGINT,
    market_cap_rank                 INTEGER,
    fully_diluted_valuation         BIGINT,
    total_volume                    BIGINT,
    high_24h                        DECIMAL(24, 8),
    low_24h                         DECIMAL(24, 8),
    price_change_24h                DECIMAL(24, 8),
    price_change_percentage_24h     DECIMAL(12, 4),
    price_change_percentage_7d      DECIMAL(12, 4),
    price_change_percentage_30d     DECIMAL(12, 4),
    circulating_supply              DECIMAL(24, 2),
    total_supply                    DECIMAL(24, 2),
    max_supply                      DECIMAL(24, 2),
    ath                             DECIMAL(24, 8),
    ath_change_percentage           DECIMAL(12, 4),
    ath_date                        TIMESTAMPTZ,
    atl                             DECIMAL(24, 8),
    atl_change_percentage           DECIMAL(12, 4),
    atl_date                        TIMESTAMPTZ,
    sparkline_7d                    JSONB,
    categories                      TEXT[],
    last_updated                    TIMESTAMPTZ DEFAULT NOW(),
    created_at                      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_coins_market_cap_rank ON coins(market_cap_rank);
CREATE INDEX IF NOT EXISTS idx_coins_symbol ON coins(symbol);
CREATE INDEX IF NOT EXISTS idx_coins_name_search ON coins USING gin(to_tsvector('english', name));

-- ── coin_history ────────────────────────────────────────────
-- OHLCV candlestick data per coin.

CREATE TABLE IF NOT EXISTS coin_history (
    id          BIGSERIAL PRIMARY KEY,
    coin_id     TEXT NOT NULL REFERENCES coins(id) ON DELETE CASCADE,
    timestamp   TIMESTAMPTZ NOT NULL,
    open        DECIMAL(24, 8),
    high        DECIMAL(24, 8),
    low         DECIMAL(24, 8),
    close       DECIMAL(24, 8),
    volume      DECIMAL(24, 2),
    UNIQUE(coin_id, timestamp)
);

CREATE INDEX IF NOT EXISTS idx_coin_history_lookup ON coin_history(coin_id, timestamp DESC);

-- ── profiles ────────────────────────────────────────────────
-- Extends Supabase auth.users. Created automatically on signup.

CREATE TABLE IF NOT EXISTS profiles (
    id                  UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    username            TEXT UNIQUE,
    display_name        TEXT,
    avatar_url          TEXT,
    preferred_currency  TEXT NOT NULL DEFAULT 'usd',
    created_at          TIMESTAMPTZ DEFAULT NOW(),
    updated_at          TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on new user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id)
    VALUES (NEW.id)
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ── portfolios ──────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS portfolios (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    name        TEXT NOT NULL DEFAULT 'Main Portfolio',
    created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_portfolios_user ON portfolios(user_id);

-- ── holdings ────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS holdings (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    portfolio_id    UUID NOT NULL REFERENCES portfolios(id) ON DELETE CASCADE,
    coin_id         TEXT NOT NULL REFERENCES coins(id),
    quantity        DECIMAL(24, 8) NOT NULL CHECK (quantity > 0),
    buy_price       DECIMAL(24, 8),
    buy_date        TIMESTAMPTZ,
    notes           TEXT,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_holdings_portfolio ON holdings(portfolio_id);
CREATE INDEX IF NOT EXISTS idx_holdings_coin ON holdings(coin_id);

-- ── watchlists ──────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS watchlists (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    coin_id     TEXT NOT NULL REFERENCES coins(id) ON DELETE CASCADE,
    added_at    TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, coin_id)
);

CREATE INDEX IF NOT EXISTS idx_watchlists_user ON watchlists(user_id);

-- ── alerts ──────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS alerts (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    coin_id             TEXT NOT NULL REFERENCES coins(id),
    condition           TEXT NOT NULL CHECK (condition IN ('above', 'below', 'percent_change_up', 'percent_change_down')),
    target_price        DECIMAL(24, 8),
    percent_threshold   DECIMAL(12, 4),
    currency            TEXT NOT NULL DEFAULT 'usd',
    is_active           BOOLEAN NOT NULL DEFAULT true,
    is_triggered        BOOLEAN NOT NULL DEFAULT false,
    triggered_at        TIMESTAMPTZ,
    created_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_alerts_active ON alerts(is_active, coin_id) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_alerts_user ON alerts(user_id);

-- ════════════════════════════════════════════════════════════
-- ROW LEVEL SECURITY
-- ════════════════════════════════════════════════════════════

-- coins — public read
ALTER TABLE coins ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read coins" ON coins FOR SELECT USING (true);

-- coin_history — public read
ALTER TABLE coin_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read coin history" ON coin_history FOR SELECT USING (true);

-- profiles — own row only
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own profile"   ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- portfolios — own rows only
ALTER TABLE portfolios ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own portfolios" ON portfolios
    FOR ALL USING (auth.uid() = user_id);

-- holdings — own portfolio
ALTER TABLE holdings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own holdings" ON holdings
    FOR ALL USING (
        portfolio_id IN (SELECT id FROM portfolios WHERE user_id = auth.uid())
    );

-- watchlists — own rows only
ALTER TABLE watchlists ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own watchlist" ON watchlists
    FOR ALL USING (auth.uid() = user_id);

-- alerts — own rows only
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own alerts" ON alerts
    FOR ALL USING (auth.uid() = user_id);
