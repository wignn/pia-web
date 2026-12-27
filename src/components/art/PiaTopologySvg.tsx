"use client";

interface PiaTopologySvgProps {
  paused: boolean;
  activeId: "snapshot" | "candles" | "ws-ticket" | "scopes";
}

const INGRESS_NODES = [
  { id: "market", label: "Market Feeds", sub: "Multi-asset ticks", y: 34 },
  { id: "ohlcv", label: "OHLCV Store", sub: "Historical candles", y: 92 },
  { id: "macro", label: "Macro & News", sub: "Calendar & articles", y: 150 },
  { id: "social", label: "Social Flow", sub: "Tracked commentary", y: 208 },
];

const EGRESS_NODES = [
  { id: "snapshot", label: "REST API", sub: "77 routes / 11 domains", y: 34 },
  { id: "ws-ticket", label: "WebSocket", sub: "Single-use 30s ticket", y: 92 },
  { id: "candles", label: "Official SDKs", sub: "TypeScript, Python, Rust", y: 150 },
  { id: "scopes", label: "Control Plane", sub: "10 scoped keys / user", y: 208 },
];

export function PiaTopologySvg({ paused, activeId }: PiaTopologySvgProps) {
  return (
    <div className="topology-wrap">
      <svg
        className={`topology-svg ${paused ? "topology-paused" : ""}`.trim()}
        viewBox="0 0 1120 264"
        width={1120}
        height={264}
        role="img"
        aria-label="PIA Engine ingestion, routing core, and delivery architecture"
      >
        <title>
          PIA Engine pipeline routing market feeds, OHLCV storage, macro news,
          and social flow through NATS JetStream, api-gateway, and
          realtime-gateway to REST, WebSocket, SDK, and control-plane clients.
        </title>

        <defs>
          <radialGradient id="pia-core-glow" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="var(--brand)" stopOpacity="0.22" />
            <stop offset="65%" stopColor="var(--brand)" stopOpacity="0.04" />
            <stop offset="100%" stopColor="var(--brand)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="pia-conduit-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--border-strong)" stopOpacity="0.9" />
            <stop offset="50%" stopColor="var(--brand)" stopOpacity="0.9" />
            <stop offset="100%" stopColor="var(--border-strong)" stopOpacity="0.9" />
          </linearGradient>
        </defs>

        {/* Subtle ambient field around central core only */}
        <ellipse cx="560" cy="132" rx="220" ry="118" fill="url(#pia-core-glow)" />

        {/* Calibrated horizontal guide hairlines */}
        <line x1="230" y1="132" x2="405" y2="132" stroke="var(--border-hairline)" strokeDasharray="3 5" strokeWidth="1" />
        <line x1="715" y1="132" x2="890" y2="132" stroke="var(--border-hairline)" strokeDasharray="3 5" strokeWidth="1" />

        {/* Ingress bezier conduits */}
        {INGRESS_NODES.map((node, idx) => {
          const cy = node.y + 18;
          const d = `M 236 ${cy} C 316 ${cy}, 332 132, 412 132`;
          return (
            <g key={node.id}>
              <path
                d={d}
                fill="none"
                stroke="var(--border-strong)"
                strokeWidth="1.25"
              />
              <path
                d={d}
                fill="none"
                stroke="var(--brand)"
                strokeWidth="1.5"
                className="topology-pulse"
                style={{ animationDelay: `${idx * 0.55}s` }}
              />
              <circle cx="236" cy={cy} r="3" fill="var(--surface-elevated)" stroke="var(--border-control)" strokeWidth="1.2" />
            </g>
          );
        })}

        {/* Egress bezier conduits */}
        {EGRESS_NODES.map((node, idx) => {
          const cy = node.y + 18;
          const d = `M 708 132 C 788 132, 804 ${cy}, 884 ${cy}`;
          const isActive = node.id === activeId;
          return (
            <g key={node.id}>
              <path
                d={d}
                fill="none"
                stroke={isActive ? "var(--brand)" : "var(--border-strong)"}
                strokeWidth={isActive ? "1.6" : "1.25"}
              />
              <path
                d={d}
                fill="none"
                stroke="var(--brand)"
                strokeWidth="1.6"
                className="topology-pulse"
                style={{ animationDelay: `${idx * 0.45 + 0.25}s` }}
              />
              <circle
                cx="884"
                cy={cy}
                r="3"
                fill={isActive ? "var(--brand)" : "var(--surface-elevated)"}
                stroke={isActive ? "var(--brand)" : "var(--border-control)"}
                strokeWidth="1.2"
              />
            </g>
          );
        })}

        {/* Left ingress plates */}
        {INGRESS_NODES.map((node) => (
          <g key={node.id} transform={`translate(24, ${node.y})`}>
            <rect
              width="212"
              height="38"
              rx="6"
              fill="var(--surface-elevated)"
              stroke="var(--border-strong)"
              strokeWidth="1"
            />
            <rect
              x="12"
              y="13"
              width="4"
              height="12"
              rx="1.5"
              fill="var(--border-control)"
            />
            <text
              x="26"
              y="17"
              fill="var(--ink)"
              fontSize="12"
              fontWeight="600"
              style={{ fontFamily: "var(--font-sans), sans-serif" }}
            >
              {node.label}
            </text>
            <text
              x="26"
              y="30"
              fill="var(--ink-muted)"
              fontSize="10.2"
              style={{ fontFamily: "var(--font-mono), monospace" }}
            >
              {node.sub}
            </text>
          </g>
        ))}

        {/* Central Chamfered PIA Engine Core (Orpia OL geometry) */}
        <g transform="translate(412, 42)">
          <polygon
            points="16,0 280,0 296,16 296,164 280,180 16,180 0,164 0,16"
            fill="var(--surface)"
            stroke="var(--border-strong)"
            strokeWidth="1.2"
          />
          <polygon
            points="22,8 274,8 288,22 288,158 274,172 22,172 8,158 8,22"
            fill="none"
            stroke="var(--border-hairline)"
            strokeWidth="1"
          />

          {/* Top luminous hairline */}
          <line x1="56" y1="0.5" x2="240" y2="0.5" stroke="url(#pia-conduit-grad)" strokeWidth="1.5" />

          {/* Concentric Orpia emblem mark */}
          <g transform="translate(124, 24)">
            <circle cx="24" cy="24" r="20" fill="none" stroke="var(--brand)" strokeWidth="1.5" strokeOpacity="0.85" />
            <path
              d="M 18 14 L 22 14 L 24 16 L 24 28 L 32 28 L 32 32 L 30 34 L 18 34 Z"
              fill="var(--ink)"
            />
          </g>

          <text
            x="148"
            y="88"
            textAnchor="middle"
            fill="var(--ink)"
            fontSize="14.5"
            fontWeight="600"
            style={{ fontFamily: "var(--font-sans), sans-serif" }}
          >
            PIA Engine Core
          </text>
          <text
            x="148"
            y="106"
            textAnchor="middle"
            fill="var(--brand-text)"
            fontSize="10.8"
            style={{ fontFamily: "var(--font-mono), monospace" }}
          >
            NATS JetStream Bus
          </text>

          {/* Two gateway module pills inside core */}
          <g transform="translate(26, 122)">
            <rect width="116" height="32" rx="4" fill="var(--code-bg)" stroke="var(--border-hairline)" strokeWidth="1" />
            <text
              x="58"
              y="20"
              textAnchor="middle"
              fill="var(--ink-secondary)"
              fontSize="10.5"
              style={{ fontFamily: "var(--font-mono), monospace" }}
            >
              api-gateway
            </text>
          </g>
          <g transform="translate(154, 122)">
            <rect width="116" height="32" rx="4" fill="var(--code-bg)" stroke="var(--border-hairline)" strokeWidth="1" />
            <text
              x="58"
              y="20"
              textAnchor="middle"
              fill="var(--ink-secondary)"
              fontSize="10.5"
              style={{ fontFamily: "var(--font-mono), monospace" }}
            >
              realtime-gw
            </text>
          </g>

          {/* Side pin terminals */}
          <circle cx="0" cy="90" r="4" fill="var(--brand)" />
          <circle cx="296" cy="90" r="4" fill="var(--brand)" />
        </g>

        {/* Right egress plates */}
        {EGRESS_NODES.map((node) => {
          const isActive = node.id === activeId;
          return (
            <g key={node.id} transform={`translate(884, ${node.y})`}>
              <rect
                width="212"
                height="38"
                rx="6"
                fill="var(--surface-elevated)"
                stroke={isActive ? "var(--brand)" : "var(--border-strong)"}
                strokeWidth={isActive ? "1.4" : "1"}
              />
              <rect
                x="12"
                y="13"
                width="4"
                height="12"
                rx="1.5"
                fill={isActive ? "var(--brand)" : "var(--border-control)"}
              />
              <text
                x="26"
                y="17"
                fill="var(--ink)"
                fontSize="12"
                fontWeight="600"
                style={{ fontFamily: "var(--font-sans), sans-serif" }}
              >
                {node.label}
              </text>
              <text
                x="26"
                y="30"
                fill={isActive ? "var(--brand-text)" : "var(--ink-muted)"}
                fontSize="10.2"
                style={{ fontFamily: "var(--font-mono), monospace" }}
              >
                {node.sub}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
