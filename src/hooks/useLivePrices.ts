"use client";

// ============================================================
// CoinScope — useLivePrices Hook (Binance WebSocket)
// Streams real-time 24h mini-ticker prices for top USDT pairs
// ============================================================

import { useEffect, useRef, useState } from "react";
import { DEFAULT_WS_PAIRS } from "@/config/constants";

export type WsConnectionStatus = "connecting" | "live" | "disconnected";

export interface LiveTickerEntry {
  /** Base symbol in lowercase, e.g. "btc" */
  baseSymbol: string;
  /** Pair symbol in uppercase, e.g. "BTCUSDT" */
  pair: string;
  price: number;
  openPrice: number;
  changePercent24h: number;
  high24h: number;
  low24h: number;
  quoteVolume: number;
  direction: "up" | "down" | "neutral";
  updatedAt: number;
}

interface BinanceMiniTickerPayload {
  stream: string;
  data: {
    e: string; // "24hrMiniTicker"
    s: string; // Symbol e.g. "BTCUSDT"
    c: string; // Close price
    o: string; // Open price
    h: string; // High price
    l: string; // Low price
    v: string; // Total traded base asset volume
    q: string; // Total traded quote asset volume
  };
}

export function useLivePrices(pairs: string[] = DEFAULT_WS_PAIRS, enabled = true) {
  const [prices, setPrices] = useState<Record<string, LiveTickerEntry>>({});
  const [status, setStatus] = useState<WsConnectionStatus>(
    enabled ? "connecting" : "disconnected"
  );

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const attemptRef = useRef(0);
  const pairsKey = pairs.join(",");

  useEffect(() => {
    if (!enabled || pairs.length === 0) {
      return;
    }

    let isUnmounted = false;

    const connect = () => {
      if (isUnmounted) return;

      const streams = pairs.map((p) => `${p.toLowerCase()}@miniTicker`).join("/");
      const url = `wss://stream.binance.com:9443/stream?streams=${streams}`;

      try {
        const ws = new WebSocket(url);
        wsRef.current = ws;

        ws.onopen = () => {
          if (isUnmounted) return;
          attemptRef.current = 0;
          setStatus("live");
        };

        ws.onmessage = (event) => {
          if (isUnmounted) return;
          try {
            const payload = JSON.parse(event.data) as BinanceMiniTickerPayload;
            const d = payload?.data;
            if (!d || !d.s) return;

            const pair = d.s.toUpperCase();
            const baseSymbol = pair.replace(/USDT$/, "").toLowerCase();
            const nextPrice = Number(d.c);
            const openPrice = Number(d.o);
            if (!Number.isFinite(nextPrice)) return;

            const changePercent24h =
              openPrice > 0 ? ((nextPrice - openPrice) / openPrice) * 100 : 0;

            setPrices((prev) => {
              const existing = prev[baseSymbol];
              let direction: "up" | "down" | "neutral" = "neutral";
              if (existing) {
                if (nextPrice > existing.price) direction = "up";
                else if (nextPrice < existing.price) direction = "down";
                else direction = existing.direction;
              }

              return {
                ...prev,
                [baseSymbol]: {
                  baseSymbol,
                  pair,
                  price: nextPrice,
                  openPrice,
                  changePercent24h,
                  high24h: Number(d.h),
                  low24h: Number(d.l),
                  quoteVolume: Number(d.q),
                  direction,
                  updatedAt: Date.now(),
                },
              };
            });
          } catch {
            // Ignore malformed socket frames
          }
        };

        ws.onerror = () => {
          // Let onclose handle reconnection
        };

        ws.onclose = () => {
          if (isUnmounted) return;
          setStatus("disconnected");
          const delay = Math.min(30_000, 1500 * Math.pow(2, attemptRef.current));
          attemptRef.current += 1;
          reconnectTimerRef.current = setTimeout(() => {
            if (!isUnmounted) {
              setStatus("connecting");
              connect();
            }
          }, delay);
        };
      } catch {
        setStatus("disconnected");
      }
    };

    connect();

    return () => {
      isUnmounted = true;
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [pairsKey, enabled]); // eslint-disable-line react-hooks/exhaustive-deps

  const effectiveStatus: WsConnectionStatus =
    !enabled || pairs.length === 0 ? "disconnected" : status;

  return { prices, status: effectiveStatus };
}
