// ============================================================
// CoinScope — Footer
// ============================================================

import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border bg-card/40 mt-12">
      <div className="container mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 px-4 py-8 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-foreground">CoinScope</span>
          <span>·</span>
          <span>Real-time Crypto Market Intelligence</span>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Link href="/" className="hover:text-foreground transition-colors">
            Markets
          </Link>
          <Link href="/coin/bitcoin" className="hover:text-foreground transition-colors">
            Bitcoin
          </Link>
          <Link href="/coin/ethereum" className="hover:text-foreground transition-colors">
            Ethereum
          </Link>
          <Link href="/coin/solana" className="hover:text-foreground transition-colors">
            Solana
          </Link>
        </div>

        <p className="text-center sm:text-right">
          Market data via CoinGecko &amp; Binance WebSocket. Not financial advice.
        </p>
      </div>
    </footer>
  );
}
