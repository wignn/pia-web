import { ImageResponse } from "next/og";
import { ORG_NAME, PRODUCT_NAME, SITE_DOMAIN } from "@/lib/site";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 84px",
          background: "#09090B",
          color: "#FAFAFA",
          borderTop: "4px solid #F0B46E",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 21,
            letterSpacing: "0.02em",
            color: "#F0B46E",
          }}
        >
          <span>
            {PRODUCT_NAME} by {ORG_NAME}
          </span>
          <span style={{ color: "#A1A1AA" }}>{SITE_DOMAIN}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 64, lineHeight: 1.05, fontWeight: 600 }}>
            Market data infrastructure built for production.
          </div>
          <div style={{ fontSize: 26, color: "#C4C4CC", maxWidth: 920 }}>
            Scoped API keys, daily quota telemetry, multi-asset REST snapshots,
            and ticket-authenticated WebSocket streams.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: 28,
            fontSize: 20,
            color: "#A1A1AA",
            borderTop: "1px solid #24242A",
            paddingTop: 24,
          }}
        >
          <span>77 REST routes</span>
          <span>11 domains</span>
          <span>30s WS tickets</span>
        </div>
      </div>
    ),
    size,
  );
}
