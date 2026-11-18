// ============================================================
// CoinScope — Home Page (Market Overview)
// Server Component — renders initial coin list
// ============================================================

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Crypto Market Overview",
  description:
    "Track real-time cryptocurrency prices, market caps, trading volumes, and 24h changes for thousands of coins.",
};

// Will be populated in Sprint 2 with full market table
export default function HomePage() {
  return (
    <main className="min-h-screen bg-background">
      {/* Global Market Bar */}
      <div className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-2">
          <p className="text-xs text-muted-foreground">
            🚀 CoinScope — Market Overview loading...
          </p>
        </div>
      </div>

      {/* Hero */}
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-5xl font-bold tracking-tight">
          <span className="gradient-text">CoinScope</span>
        </h1>
        <p className="mt-4 text-xl text-muted-foreground max-w-2xl mx-auto">
          Real-time crypto market intelligence. Track prices, analyze trends,
          and manage your portfolio — all in one place.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <div className="h-2 w-2 rounded-full bg-price-up animate-pulse" />
          <span className="text-sm text-muted-foreground">Sprint 1 Complete — Building UI next</span>
        </div>
      </div>

      {/* Sprint Status */}
      <div className="container mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mx-auto">
          {[
            { label: "Next.js 16", status: "✅" },
            { label: "TypeScript", status: "✅" },
            { label: "Tailwind v4", status: "✅" },
            { label: "Supabase", status: "✅" },
            { label: "Redis Cache", status: "✅" },
            { label: "API Routes", status: "✅" },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-3 rounded-xl border border-border bg-card p-4"
            >
              <span className="text-lg">{item.status}</span>
              <span className="text-sm font-medium">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
