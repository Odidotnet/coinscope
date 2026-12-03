"use client";

// ============================================================
// CoinScope — Interactive Price & Volume Chart
// ============================================================

import React, { useId, useMemo, useRef, useState } from "react";
import { useCoinChart } from "@/hooks/useCoinDetail";
import { useSettingsStore } from "@/store/useSettingsStore";
import { formatCurrency, formatPercentage } from "@/lib/utils/formatters";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils/cn";

const TIME_RANGES = [
  { label: "24H", days: "1" },
  { label: "7D", days: "7" },
  { label: "1M", days: "30" },
  { label: "3M", days: "90" },
  { label: "1Y", days: "365" },
  { label: "MAX", days: "max" },
] as const;

interface PriceChartProps {
  coinId: string;
}

export function PriceChart({ coinId }: PriceChartProps) {
  const [days, setDays] = useState<string>("7");
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const gradientId = useId();

  const currency = useSettingsStore((s) => s.currency);
  const { data, isLoading, isError, refetch } = useCoinChart(coinId, days);

  const width = 800;
  const height = 340;
  const padTop = 20;
  const padBottom = 28;
  const chartH = height - padTop - padBottom;

  const chartModel = useMemo(() => {
    const rawPrices = data?.prices ?? [];
    const rawVolumes = data?.total_volumes ?? [];
    if (rawPrices.length < 2) return null;

    // Downsample evenly up to 160 points for smooth interaction
    const maxPts = 160;
    const step = Math.max(1, Math.floor(rawPrices.length / maxPts));
    const points: { ts: number; price: number; volume: number }[] = [];

    for (let i = 0; i < rawPrices.length; i += step) {
      const [ts, price] = rawPrices[i];
      const vol = rawVolumes[i]?.[1] ?? 0;
      points.push({ ts, price, volume: vol });
    }
    const lastIdx = rawPrices.length - 1;
    if (points[points.length - 1]?.ts !== rawPrices[lastIdx][0]) {
      points.push({
        ts: rawPrices[lastIdx][0],
        price: rawPrices[lastIdx][1],
        volume: rawVolumes[lastIdx]?.[1] ?? 0,
      });
    }

    const pricesArr = points.map((p) => p.price);
    const volumesArr = points.map((p) => p.volume);
    const minPrice = Math.min(...pricesArr);
    const maxPrice = Math.max(...pricesArr);
    const priceRange = maxPrice - minPrice || maxPrice * 0.01 || 1;
    const maxVol = Math.max(...volumesArr, 1);

    const coords = points.map((p, i) => {
      const x = (i / (points.length - 1)) * width;
      const y = padTop + chartH - ((p.price - minPrice) / priceRange) * chartH;
      const volH = (p.volume / maxVol) * 44;
      return { ...p, x, y, volH };
    });

    const linePath = coords
      .map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`)
      .join(" ");
    const areaPath = `${linePath} L${width},${padTop + chartH} L0,${padTop + chartH} Z`;

    const first = points[0].price;
    const last = points[points.length - 1].price;
    const pctChange = first > 0 ? ((last - first) / first) * 100 : 0;

    return {
      coords,
      linePath,
      areaPath,
      minPrice,
      maxPrice,
      pctChange,
      isUp: last >= first,
    };
  }, [data, chartH]);

  const activePoint =
    chartModel && hoverIdx !== null
      ? chartModel.coords[hoverIdx] ?? null
      : null;

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!chartModel || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const relX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const idx = Math.round(relX * (chartModel.coords.length - 1));
    setHoverIdx(idx);
  };

  const formatTimestamp = (ts: number) => {
    const d = new Date(ts);
    if (days === "1") {
      return d.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      });
    }
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: days === "365" || days === "max" ? "2-digit" : undefined,
    });
  };

  const strokeColor =
    chartModel?.isUp ?? true
      ? "hsl(var(--price-up))"
      : "hsl(var(--price-down))";

  return (
    <div className="space-y-4">
      {/* Header Row: Hover readout + Range Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-h-[42px]">
          {activePoint ? (
            <div>
              <div className="flex items-baseline gap-2.5">
                <span className="text-xl font-bold tabular-nums">
                  {formatCurrency(activePoint.price, currency)}
                </span>
                <span className="text-xs text-muted-foreground">
                  {new Date(activePoint.ts).toLocaleString("en-US", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              <p className="text-xs text-muted-foreground tabular-nums">
                Vol: {formatCurrency(activePoint.volume, currency, true)}
              </p>
            </div>
          ) : chartModel ? (
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {TIME_RANGES.find((r) => r.days === days)?.label} Change
                </span>
                <span
                  className={cn(
                    "text-sm font-semibold tabular-nums",
                    chartModel.isUp ? "price-up" : "price-down"
                  )}
                >
                  {formatPercentage(chartModel.pctChange)}
                </span>
              </div>
              <p className="text-xs text-muted-foreground tabular-nums">
                Range: {formatCurrency(chartModel.minPrice, currency)} –{" "}
                {formatCurrency(chartModel.maxPrice, currency)}
              </p>
            </div>
          ) : null}
        </div>

        {/* Time Range Selector */}
        <div className="inline-flex items-center rounded-lg border border-border bg-secondary/40 p-1">
          {TIME_RANGES.map((range) => (
            <button
              key={range.days}
              type="button"
              onClick={() => setDays(range.days)}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                days === range.days
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chart Canvas */}
      {isLoading && !chartModel ? (
        <Skeleton className="h-[340px] w-full rounded-xl" />
      ) : isError || !chartModel ? (
        <div className="flex h-[340px] flex-col items-center justify-center rounded-xl border border-dashed border-border text-sm text-muted-foreground gap-3">
          <p>Unable to load historical chart data.</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-accent"
          >
            Retry
          </button>
        </div>
      ) : (
        <div className="relative select-none">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-[300px] sm:h-[340px] overflow-visible touch-none cursor-crosshair"
            onPointerMove={handlePointerMove}
            onPointerLeave={() => setHoverIdx(null)}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={strokeColor} stopOpacity="0.25" />
                <stop offset="100%" stopColor={strokeColor} stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Horizontal Grid Lines */}
            {[0.2, 0.5, 0.8].map((ratio) => {
              const y = padTop + chartH * ratio;
              const priceAtY =
                chartModel.maxPrice -
                (chartModel.maxPrice - chartModel.minPrice) * ratio;
              return (
                <g key={ratio}>
                  <line
                    x1={0}
                    y1={y}
                    x2={width}
                    y2={y}
                    stroke="hsl(var(--border))"
                    strokeDasharray="3 4"
                    strokeWidth="1"
                  />
                  <text
                    x={4}
                    y={y - 5}
                    fill="hsl(var(--muted-foreground))"
                    fontSize="10"
                    className="font-mono"
                  >
                    {formatCurrency(priceAtY, currency)}
                  </text>
                </g>
              );
            })}

            {/* Volume Bars */}
            {chartModel.coords.map((c, idx) => (
              <rect
                key={idx}
                x={Math.max(0, c.x - 1.5)}
                y={padTop + chartH - c.volH}
                width={3}
                height={c.volH}
                fill="hsl(var(--muted-foreground))"
                opacity={hoverIdx === idx ? 0.45 : 0.14}
                rx={1}
              />
            ))}

            {/* Area & Price Line */}
            <path d={chartModel.areaPath} fill={`url(#${gradientId})`} />
            <path
              d={chartModel.linePath}
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* X-axis labels */}
            {[0, 0.25, 0.5, 0.75, 1].map((t) => {
              const idx = Math.min(
                chartModel.coords.length - 1,
                Math.round(t * (chartModel.coords.length - 1))
              );
              const pt = chartModel.coords[idx];
              if (!pt) return null;
              return (
                <text
                  key={t}
                  x={pt.x}
                  y={height - 6}
                  textAnchor={t === 0 ? "start" : t === 1 ? "end" : "middle"}
                  fill="hsl(var(--muted-foreground))"
                  fontSize="10"
                  className="font-mono"
                >
                  {formatTimestamp(pt.ts)}
                </text>
              );
            })}

            {/* Hover Crosshair */}
            {activePoint && (
              <g>
                <line
                  x1={activePoint.x}
                  y1={padTop}
                  x2={activePoint.x}
                  y2={padTop + chartH}
                  stroke="hsl(var(--muted-foreground))"
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />
                <circle
                  cx={activePoint.x}
                  cy={activePoint.y}
                  r={5}
                  fill={strokeColor}
                  stroke="hsl(var(--background))"
                  strokeWidth="2"
                />
              </g>
            )}
          </svg>
        </div>
      )}
    </div>
  );
}
