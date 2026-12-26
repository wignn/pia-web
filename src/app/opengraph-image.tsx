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
          background: "#FAF8F4",
          color: "#181614",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 22,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            color: "#845222",
          }}
        >
          <span>
            {PRODUCT_NAME} by {ORG_NAME}
          </span>
          <span>{SITE_DOMAIN}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 66, lineHeight: 1.07, fontWeight: 500 }}>
            Market data infrastructure built for disciplined teams
          </div>
          <div style={{ fontSize: 28, color: "#433E38", maxWidth: 920 }}>
            Scoped API keys, daily quota telemetry, multi-asset REST snapshots,
            and ticket-authenticated WebSocket streams.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: 28,
            fontSize: 20,
            color: "#5B544C",
            borderTop: "1px solid #E3DDD2",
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
