# CoinScope 🪙

> Real-time cryptocurrency market intelligence platform

## Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 16, React 19, TypeScript, Tailwind CSS v4 |
| **UI** | shadcn/ui (customized) |
| **State** | TanStack Query v5 + Zustand |
| **Backend** | Next.js API Routes, Node.js |
| **Database** | PostgreSQL via Supabase |
| **Cache** | Redis via Upstash |
| **APIs** | CoinGecko, CoinMarketCap, Binance WebSocket |

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env.local
# Fill in your API keys in .env.local
```

Required variables:
- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase anon key
- `SUPABASE_SERVICE_ROLE_KEY` — Supabase service role (server-only)
- `UPSTASH_REDIS_REST_URL` — Upstash Redis URL
- `UPSTASH_REDIS_REST_TOKEN` — Upstash Redis token
- `COINGECKO_API_KEY` — Optional (free tier works without it)

### 3. Run the database migration

Apply `supabase/migrations/001_initial_schema.sql` in your Supabase SQL editor.

### 4. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── app/                  # Next.js App Router
│   ├── api/              # REST API routes
│   ├── (dashboard)/      # Main app pages
│   └── (auth)/           # Auth pages
├── components/           # React components
│   ├── ui/               # shadcn/ui primitives
│   ├── layout/           # Header, Sidebar, Footer
│   ├── market/           # Market-specific components
│   └── providers/        # App providers
├── hooks/                # Custom React hooks
├── lib/
│   ├── api/              # External API clients
│   ├── cache/            # Redis caching layer
│   ├── db/               # Supabase client
│   ├── types/            # TypeScript types
│   └── utils/            # Helper functions
├── store/                # Zustand state stores
└── config/               # App constants
supabase/
└── migrations/           # SQL migrations
```

## Sprint Progress

- [x] **Sprint 1** — Foundation (project setup, DB schema, API layer, caching)
- [x] **Sprint 2** — Market Overview UI (coin table, charts, live prices)
- [x] **Sprint 3** — Polish (responsive, SEO, deploy)
- [ ] **Sprint 4** — Auth + Watchlist + Portfolio
- [ ] **Sprint 5** — Alerts + Analytics

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/coins` | Paginated coin market list |
| GET | `/api/coins/:id` | Single coin detail |
| GET | `/api/coins/:id/chart` | Historical price & volume chart data |
| GET | `/api/market` | Global market stats |
| GET | `/api/trending` | Trending coins |
| GET | `/api/search?q=` | Search coins |
