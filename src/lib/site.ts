export const ORG_NAME = "Orpia Labs";
export const PRODUCT_NAME = "PIA";
export const PRODUCT_FULL_NAME = "PIA Market Data Platform";
export const SITE_DOMAIN = "pia.orpia.my.id";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || `https://${SITE_DOMAIN}`
).replace(/\/+$/, "");

export const ORPIA_URL = (
  process.env.NEXT_PUBLIC_ORPIA_URL?.trim() || "https://orpia.my.id"
).replace(/\/+$/, "");

export const DOCS_URL = (
  process.env.NEXT_PUBLIC_DOCS_URL?.trim() || "https://docs.orpia.my.id"
).replace(/\/+$/, "");

export const ORCA_WEB_URL = (
  process.env.NEXT_PUBLIC_ORCA_WEB_URL?.trim() || "https://orca.orpia.my.id"
).replace(/\/+$/, "");

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL?.trim() || "https://api.orpia.my.id"
).replace(/\/+$/, "");

export const WS_BASE_URL = (
  process.env.NEXT_PUBLIC_WS_BASE_URL?.trim() || "wss://ws.orpia.my.id"
).replace(/\/+$/, "");

export const ORCA_RELEASES_URL =
  "https://github.com/orpia-labs/orca/releases/latest";
export const PIA_SDK_REPO_URL = "https://github.com/orpia-labs/pia-sdk";

export const SUPPORT_EMAIL = "support@orpia.my.id";
export const CONTACT_EMAIL = "hello@orpia.my.id";

export interface SdkExample {
  id: "typescript" | "python" | "rust";
  label: string;
  packageName: string;
  install: string;
  filename: string;
  code: string;
}

export const SDK_EXAMPLES: SdkExample[] = [
  {
    id: "typescript",
    label: "TypeScript",
    packageName: "@piaa/sdk",
    install: "npm install @piaa/sdk",
    filename: "quote.ts",
    code: `import { PiaClient } from "@piaa/sdk";

const client = new PiaClient({
  apiKey: process.env.PIA_API_KEY!,
  baseUrl: "${API_BASE_URL}",
});

const snapshot = await client.market.getPrice("BTCUSDT");
const candles = await client.market.getOhlcv("XAUUSD", {
  interval: "1h",
  limit: 24,
});

console.log({ snapshot, bars: candles.length });`,
  },
  {
    id: "python",
    label: "Python",
    packageName: "piaa-sdk",
    install: "pip install piaa-sdk",
    filename: "quote.py",
    code: `import os
from piaa_sdk import PiaClient

client = PiaClient(
    api_key=os.environ["PIA_API_KEY"],
    base_url="${API_BASE_URL}",
)

snapshot = client.market.get_price("BTCUSDT")
candles = client.market.get_ohlcv("XAUUSD", interval="1h", limit=24)

print({"snapshot": snapshot, "bars": len(candles)})`,
  },
  {
    id: "rust",
    label: "Rust",
    packageName: "pia-sdk",
    install: "cargo add pia-sdk tokio --features tokio/full",
    filename: "main.rs",
    code: `use pia_sdk::PiaClient;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let api_key = std::env::var("PIA_API_KEY")?;
    let client = PiaClient::builder()
        .api_key(api_key)
        .base_url("${API_BASE_URL}")
        .build()?;

    let snapshot = client.market().price("BTCUSDT").await?;
    println!("{snapshot:?}");
    Ok(())
}`,
  },
];

export const PLATFORM_SPECS = [
  { label: "REST base URL", value: API_BASE_URL, mono: true },
  { label: "WebSocket gateway", value: WS_BASE_URL, mono: true },
  { label: "API surface", value: "77 routes across 11 domains", mono: false },
  { label: "Stream auth", value: "Single-use 30s WS tickets", mono: false },
  { label: "Key governance", value: "Up to 10 scoped keys / user", mono: false },
  { label: "Official SDKs", value: "TypeScript, Python, Rust", mono: false },
];

export const PLATFORM_CAPABILITIES = [
  {
    title: "Multi-asset REST & historical OHLCV",
    body: "Query normalized quotes, OHLCV candle series, macro indicators, economic calendars, and curated news through a single typed REST surface.",
  },
  {
    title: "Ticket-authenticated streaming",
    body: "Mint short-lived, single-use tickets over REST before upgrading to WebSocket so long-lived API keys never appear in browser URLs or query strings.",
  },
  {
    title: "Scoped credentials & transparent quotas",
    body: "Restrict every key to explicit customer scopes, configure per-key WebSocket caps, and inspect live daily usage alongside RFC rate-limit headers.",
  },
];
