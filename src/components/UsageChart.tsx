"use client";

import {
  type UsageHistoryPoint,
  formatCompactNumber,
} from "@/lib/controlPlane";

interface UsageChartProps {
  points: UsageHistoryPoint[];
  days: number;
  heading?: string;
}

export function UsageChart({ points, days, heading }: UsageChartProps) {
  const ordered = [...points].sort((a, b) => a.day.localeCompare(b.day));
  const titleText = heading || `Daily API requests, last ${days} days (UTC)`;
  const totalRequests = ordered.reduce((sum, p) => sum + Math.max(0, p.count), 0);

  if (ordered.length === 0) {
    return (
      <div className="stack-sm">
        <div className="chart-header">
          <h3 className="chart-heading">{titleText}</h3>
          <span className="mono" style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>
            0 total
          </span>
        </div>
        <div className="empty-state">
          <p style={{ margin: 0 }}>
            No API request activity recorded in the last {days} days. Make a
            request using an active key to populate daily usage.
          </p>
        </div>
      </div>
    );
  }

  const maxCount = Math.max(1, ...ordered.map((p) => p.count));
  const width = 760;
  const height = 200;
  const padLeft = 48;
  const padRight = 14;
  const padTop = 18;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const slotW = plotW / ordered.length;
  const barW = Math.max(4, Math.min(28, slotW * 0.66));

  const firstDay = ordered[0]?.day || "";
  const lastDay = ordered[ordered.length - 1]?.day || "";
  const midCount = Math.round(maxCount / 2);

  return (
    <div className="stack-sm">
      <div className="chart-header">
        <h3 className="chart-heading">{titleText}</h3>
        <span className="mono" style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>
          {formatCompactNumber(totalRequests)} total
        </span>
      </div>
      <div className="chart-wrap">
        <svg
          className="chart-svg"
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={titleText}
        >
          <title>{titleText}</title>

          {[0, 0.5, 1].map((ratio) => {
            const y = padTop + plotH * (1 - ratio);
            const tickVal =
              ratio === 0 ? 0 : ratio === 0.5 ? midCount : maxCount;
            return (
              <g key={ratio}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="var(--border-hairline)"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill="var(--ink-muted)"
                  style={{ fontFamily: "var(--font-mono), monospace" }}
                >
                  {formatCompactNumber(tickVal)}
                </text>
              </g>
            );
          })}

          {ordered.map((point, index) => {
            const ratio = point.count / maxCount;
            const barH = point.count > 0 ? Math.max(3, ratio * plotH) : 2;
            const x = padLeft + index * slotW + (slotW - barW) / 2;
            const y = padTop + plotH - barH;
            return (
              <rect
                key={point.day}
                x={x}
                y={y}
                width={barW}
                height={barH}
                rx={3}
                fill={
                  point.count > 0 ? "var(--chart-bar)" : "var(--chart-bar-muted)"
                }
              >
                <title>
                  {point.day}: {formatCompactNumber(point.count)} requests
                </title>
              </rect>
            );
          })}

          <text
            x={padLeft}
            y={height - 10}
            textAnchor="start"
            fontSize="11"
            fill="var(--ink-muted)"
            style={{ fontFamily: "var(--font-mono), monospace" }}
          >
            {firstDay}
          </text>
          {lastDay !== firstDay && (
            <text
              x={width - padRight}
              y={height - 10}
              textAnchor="end"
              fontSize="11"
              fill="var(--ink-muted)"
              style={{ fontFamily: "var(--font-mono), monospace" }}
            >
              {lastDay}
            </text>
          )}
        </svg>
      </div>
    </div>
  );
}
