"use client";

// ============================================================
// CoinScope — TradingView Advanced Chart Widget
// Zero-API-cost embedded interactive chart
// ============================================================

import React, { useEffect, useRef } from "react";
import { useTheme } from "next-themes";

interface TradingViewWidgetProps {
  symbol: string; // e.g. "btc"
  height?: number;
}

export function TradingViewWidget({
  symbol,
  height = 580,
}: TradingViewWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme !== "light";

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    el.innerHTML = "";

    const widgetContainer = document.createElement("div");
    widgetContainer.className = "tradingview-widget-container__widget";
    widgetContainer.style.height = `${height}px`;
    widgetContainer.style.width = "100%";

    const script = document.createElement("script");
    script.src =
      "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.type = "text/javascript";
    script.async = true;

    const cleanSym = symbol.toUpperCase().replace(/[^A-Z0-9]/g, "");
    const tvSymbol =
      cleanSym === "USDT" || cleanSym === "USDC"
        ? `COINBASE:${cleanSym}USD`
        : `BINANCE:${cleanSym}USDT`;

    script.innerHTML = JSON.stringify({
      autosize: false,
      width: "100%",
      height,
      symbol: tvSymbol,
      interval: "60",
      timezone: "Etc/UTC",
      theme: isDark ? "dark" : "light",
      style: "1",
      locale: "en",
      allow_symbol_change: true,
      calendar: false,
      hide_top_toolbar: false,
      save_image: false,
      support_host: "https://www.tradingview.com",
    });

    el.appendChild(widgetContainer);
    el.appendChild(script);

    return () => {
      el.innerHTML = "";
    };
  }, [symbol, isDark, height]);

  return (
    <div
      ref={containerRef}
      className="tradingview-widget-container w-full overflow-hidden rounded-xl border border-border"
      style={{ height }}
    />
  );
}
