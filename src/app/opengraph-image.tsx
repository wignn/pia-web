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
          background: "#101010",
          color: "#DFDFDF",
          borderTop: "4px solid #614FB3",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 21,
            letterSpacing: "0.02em",
            color: "#B59CF4",
          }}
        >
          <span>
            {PRODUCT_NAME} by {ORG_NAME}
          </span>
          <span style={{ color: "#9C9C9C" }}>{SITE_DOMAIN}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 64, lineHeight: 1.06, fontWeight: 600 }}>
            Market data infrastructure, engineered as a precision instrument.
          </div>
          <div style={{ fontSize: 26, color: "#9C9C9C", maxWidth: 920 }}>
            Scoped API keys, daily quota telemetry, multi-asset REST snapshots,
            and ticket-authenticated WebSocket streams.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: 28,
            fontSize: 20,
            color: "#9C9C9C",
            borderTop: "1px solid #292929",
            paddingTop: 24,
          }}
        >
          <span>/console</span>
          <span>api.orpia.my.id</span>
          <span>docs.orpia.my.id</span>
        </div>
      </div>
    ),
    size,
  );
}
