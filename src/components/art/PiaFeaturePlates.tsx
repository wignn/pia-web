export function ScopedVaultSvg() {
  const scopes = [
    { name: "market:read", w: 120 },
    { name: "realtime:ws", w: 108 },
    { name: "news:read", w: 94 },
    { name: "macro:read", w: 86 },
    { name: "social:read", w: 78 },
  ];
  return (
    <svg
      viewBox="0 0 360 156"
      width={360}
      height={156}
      className="feature-plate-svg"
      aria-hidden="true"
    >
      <rect x="1" y="1" width="358" height="154" rx="8" fill="var(--code-bg)" stroke="var(--border-hairline)" />
      {/* Concentric chamfered vault */}
      <g transform="translate(24, 24)">
        <polygon points="14,0 94,0 108,14 108,94 94,108 14,108 0,94 0,14" fill="var(--surface)" stroke="var(--border-strong)" strokeWidth="1.2" />
        <polygon points="22,12 86,12 96,22 96,86 86,96 22,96 12,86 12,22" fill="none" stroke="var(--border-hairline)" strokeDasharray="3 3" />
        <circle cx="54" cy="46" r="14" fill="none" stroke="var(--brand)" strokeWidth="2" />
        <rect x="51" y="59" width="6" height="18" rx="2" fill="var(--brand)" />
        <rect x="54" y="69" width="9" height="4" rx="1" fill="var(--brand)" />
        <text x="54" y="90" textAnchor="middle" fill="var(--ink-muted)" fontSize="8.8" style={{ fontFamily: "var(--font-mono), monospace" }}>
          MAX 10 KEYS
        </text>
      </g>
      {/* Scope privilege bars */}
      {scopes.map((scope, i) => {
        const y = 24 + i * 23;
        return (
          <g key={scope.name} transform={`translate(156, ${y})`}>
            <rect width="176" height="17" rx="3" fill="var(--surface)" stroke="var(--border-hairline)" />
            <rect x="1" y="1" width={scope.w} height="15" rx="2" fill="var(--surface-elevated)" />
            <circle cx="9" cy="8.5" r="2.2" fill={i < 2 ? "var(--brand)" : "var(--border-control)"} />
            <text x="18" y="11.5" fill="var(--ink-secondary)" fontSize="9.3" style={{ fontFamily: "var(--font-mono), monospace" }}>
              {scope.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function TicketHandshakeSvg() {
  return (
    <svg
      viewBox="0 0 360 156"
      width={360}
      height={156}
      className="feature-plate-svg"
      aria-hidden="true"
    >
      <rect x="1" y="1" width="358" height="154" rx="8" fill="var(--code-bg)" stroke="var(--border-hairline)" />
      {/* Dashed trust boundary */}
      <line x1="180" y1="18" x2="180" y2="138" stroke="var(--border-strong)" strokeDasharray="4 4" strokeWidth="1.2" />
      <text x="180" y="16" textAnchor="middle" fill="var(--ink-muted)" fontSize="8.2" style={{ fontFamily: "var(--font-mono), monospace" }}>
        BOUNDARY
      </text>

      {/* Server box */}
      <g transform="translate(22, 42)">
        <rect width="112" height="72" rx="6" fill="var(--surface)" stroke="var(--border-strong)" />
        <text x="56" y="28" textAnchor="middle" fill="var(--ink)" fontSize="11" fontWeight="600" style={{ fontFamily: "var(--font-sans), sans-serif" }}>
          Backend
        </text>
        <text x="56" y="45" textAnchor="middle" fill="var(--ink-muted)" fontSize="8.8" style={{ fontFamily: "var(--font-mono), monospace" }}>
          PIA_API_KEY
        </text>
        <rect x="24" y="54" width="64" height="6" rx="2" fill="var(--surface-elevated)" />
      </g>

      {/* Client box */}
      <g transform="translate(226, 42)">
        <rect width="112" height="72" rx="6" fill="var(--surface)" stroke="var(--brand)" strokeWidth="1.2" />
        <text x="56" y="28" textAnchor="middle" fill="var(--ink)" fontSize="11" fontWeight="600" style={{ fontFamily: "var(--font-sans), sans-serif" }}>
          Browser / App
        </text>
        <text x="56" y="45" textAnchor="middle" fill="var(--brand-text)" fontSize="8.8" style={{ fontFamily: "var(--font-mono), monospace" }}>
          ?ticket=once
        </text>
        <rect x="24" y="54" width="64" height="6" rx="2" fill="var(--brand)" fillOpacity="0.28" />
      </g>

      {/* Forward ticket arc */}
      <path d="M 134 64 C 158 34, 202 34, 226 64" fill="none" stroke="var(--brand)" strokeWidth="1.6" />
      <polygon points="221,60 227,65 220,66" fill="var(--brand)" />
      <rect x="148" y="34" width="64" height="16" rx="8" fill="var(--surface-elevated)" stroke="var(--brand)" strokeWidth="0.9" />
      <text x="180" y="45" textAnchor="middle" fill="var(--brand-text)" fontSize="8.5" style={{ fontFamily: "var(--font-mono), monospace" }}>
        TTL 30s
      </text>

      {/* Return WSS line */}
      <path d="M 226 94 C 202 122, 158 122, 134 94" fill="none" stroke="var(--border-control)" strokeWidth="1.2" strokeDasharray="3 3" />
      <text x="180" y="128" textAnchor="middle" fill="var(--ink-muted)" fontSize="8.5" style={{ fontFamily: "var(--font-mono), monospace" }}>
        Key stays server-side
      </text>
    </svg>
  );
}

export function QuotaTelemetrySvg() {
  const heights = [28, 42, 34, 58, 48, 76, 62, 84, 54, 69, 91, 44, 64, 52];
  return (
    <svg
      viewBox="0 0 360 156"
      width={360}
      height={156}
      className="feature-plate-svg"
      aria-hidden="true"
    >
      <rect x="1" y="1" width="358" height="154" rx="8" fill="var(--code-bg)" stroke="var(--border-hairline)" />
      {/* Grid */}
      {[36, 68, 100, 128].map((y) => (
        <line key={y} x1="24" y1={y} x2="336" y2={y} stroke="var(--border-hairline)" strokeWidth="1" />
      ))}
      {/* Threshold line */}
      <line x1="24" y1="52" x2="336" y2="52" stroke="var(--brand)" strokeDasharray="5 4" strokeWidth="1.2" />
      <text x="334" y="47" textAnchor="end" fill="var(--brand-text)" fontSize="8.5" style={{ fontFamily: "var(--font-mono), monospace" }}>
        X-RateLimit-Remaining
      </text>
      {/* Bars */}
      {heights.map((h, i) => {
        const x = 30 + i * 21.5;
        const y = 128 - h * 0.85;
        return (
          <rect
            key={i}
            x={x}
            y={y}
            width="13"
            height={h * 0.85}
            rx="2"
            fill={h >= 76 ? "var(--brand)" : "var(--border-control)"}
            fillOpacity={h >= 76 ? 0.92 : 0.72}
          />
        );
      })}
      <text x="26" y="144" fill="var(--ink-muted)" fontSize="8.5" style={{ fontFamily: "var(--font-mono), monospace" }}>
        14d / 30d / 90d UTC
      </text>
      <text x="334" y="144" textAnchor="end" fill="var(--ink-muted)" fontSize="8.5" style={{ fontFamily: "var(--font-mono), monospace" }}>
        RFC Quota Headers
      </text>
    </svg>
  );
}
