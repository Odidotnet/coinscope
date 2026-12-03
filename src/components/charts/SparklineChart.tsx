"use client";

// ============================================================
// CoinScope — 7d Sparkline Chart (Lightweight SVG)
// ============================================================

import React, { useId, useMemo } from "react";

interface SparklineChartProps {
  prices?: number[];
  isPositive?: boolean;
  width?: number;
  height?: number;
  className?: string;
}

export function SparklineChart({
  prices,
  isPositive,
  width = 120,
  height = 36,
  className,
}: SparklineChartProps) {
  const gradientId = useId();

  const { linePath, areaPath, up } = useMemo(() => {
    if (!prices || prices.length < 2) {
      return { linePath: "", areaPath: "", up: true };
    }

    // Downsample to at most 42 points for crisp rendering in dense tables
    const maxPoints = 42;
    const step = Math.max(1, Math.floor(prices.length / maxPoints));
    const sampled: number[] = [];
    for (let i = 0; i < prices.length; i += step) {
      sampled.push(prices[i]);
    }
    if (sampled[sampled.length - 1] !== prices[prices.length - 1]) {
      sampled.push(prices[prices.length - 1]);
    }

    const min = Math.min(...sampled);
    const max = Math.max(...sampled);
    const range = max - min || 1;
    const padY = 3;
    const innerH = height - padY * 2;

    const coords = sampled.map((val, idx) => {
      const x = (idx / (sampled.length - 1)) * width;
      const y = padY + innerH - ((val - min) / range) * innerH;
      return [x, y] as const;
    });

    const line = coords
      .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`)
      .join(" ");

    const area = `${line} L${width},${height} L0,${height} Z`;
    const trendUp =
      isPositive !== undefined
        ? isPositive
        : sampled[sampled.length - 1] >= sampled[0];

    return { linePath: line, areaPath: area, up: trendUp };
  }, [prices, isPositive, width, height]);

  if (!linePath) {
    return (
      <div
        className={className}
        style={{ width, height }}
        aria-label="No chart data"
      >
        <div className="h-full w-full flex items-center justify-center text-[10px] text-muted-foreground">
          —
        </div>
      </div>
    );
  }

  const strokeColor = up ? "hsl(var(--price-up))" : "hsl(var(--price-down))";

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      role="img"
      aria-label={up ? "7-day upward price trend" : "7-day downward price trend"}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={strokeColor} stopOpacity="0.28" />
          <stop offset="100%" stopColor={strokeColor} stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradientId})`} />
      <path
        d={linePath}
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
