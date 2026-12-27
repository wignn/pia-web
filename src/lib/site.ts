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

export type SdkLanguageId = "typescript" | "python" | "rust";
export type SdkPresetId = "quote" | "candles" | "ticket";

export interface SdkPresetSnippet {
  id: SdkPresetId;
  label: string;
  endpoint: string;
  filename: string;
  code: string;
}

export interface SdkExample {
  id: SdkLanguageId;
  label: string;
  packageName: string;
  install: string;
  presets: SdkPresetSnippet[];
}

export const SDK_EXAMPLES: SdkExample[] = [
  {
    id: "typescript",
    label: "TypeScript",
    packageName: "@piaa/sdk",
    install: "npm install @piaa/sdk",
    presets: [
      {
        id: "quote",
        label: "Latest quote",
        endpoint: "GET /api/v1/market/price",
        filename: "quote.ts",
        code: `import { PiaClient } from "@piaa/sdk";

const client = new PiaClient({
  apiKey: process.env.PIA_API_KEY!,
  baseUrl: "${API_BASE_URL}",
});

const snapshot = await client.market.getPrice("BTCUSDT");
console.log(snapshot);`,
      },
      {
        id: "candles",
        label: "OHLCV candles",
        endpoint: "GET /api/v1/market/ohlcv",
        filename: "candles.ts",
        code: `import { PiaClient } from "@piaa/sdk";

const client = new PiaClient({
  apiKey: process.env.PIA_API_KEY!,
  baseUrl: "${API_BASE_URL}",
});

const candles = await client.market.getOhlcv("XAUUSD", {
  interval: "1h",
  limit: 24,
});

console.log({ bars: candles.length, latest: candles.at(-1) });`,
      },
      {
        id: "ticket",
        label: "WS ticket",
        endpoint: "POST /api/v1/ws/ticket",
        filename: "stream.ts",
        code: `const res = await fetch("${API_BASE_URL}/api/v1/ws/ticket", {
  method: "POST",
  headers: { Authorization: \`Bearer \${process.env.PIA_API_KEY}\` },
});

const { ticket } = await res.json();
// Single-use ticket valid for 30s
const socket = new WebSocket("${WS_BASE_URL}/api/v1/ws?ticket=" + ticket);`,
      },
    ],
  },
  {
    id: "python",
    label: "Python",
    packageName: "piaa-sdk",
    install: "pip install piaa-sdk",
    presets: [
      {
        id: "quote",
        label: "Latest quote",
        endpoint: "GET /api/v1/market/price",
        filename: "quote.py",
        code: `import os
from piaa_sdk import PiaClient

client = PiaClient(
    api_key=os.environ["PIA_API_KEY"],
    base_url="${API_BASE_URL}",
)

snapshot = client.market.get_price("BTCUSDT")
print(snapshot)`,
      },
      {
        id: "candles",
        label: "OHLCV candles",
        endpoint: "GET /api/v1/market/ohlcv",
        filename: "candles.py",
        code: `import os
from piaa_sdk import PiaClient

client = PiaClient(
    api_key=os.environ["PIA_API_KEY"],
    base_url="${API_BASE_URL}",
)

candles = client.market.get_ohlcv("XAUUSD", interval="1h", limit=24)
print({"bars": len(candles), "latest": candles[-1]})`,
      },
      {
        id: "ticket",
        label: "WS ticket",
        endpoint: "POST /api/v1/ws/ticket",
        filename: "stream.py",
        code: `import os
import requests

res = requests.post(
    "${API_BASE_URL}/api/v1/ws/ticket",
    headers={"Authorization": f"Bearer {os.environ['PIA_API_KEY']}"},
    timeout=10,
)
ticket = res.json()["ticket"]
ws_url = f"${WS_BASE_URL}/api/v1/ws?ticket={ticket}"`,
      },
    ],
  },
  {
    id: "rust",
    label: "Rust",
    packageName: "pia-sdk",
    install: "cargo add pia-sdk tokio --features tokio/full",
    presets: [
      {
        id: "quote",
        label: "Latest quote",
        endpoint: "GET /api/v1/market/price",
        filename: "quote.rs",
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
      {
        id: "candles",
        label: "OHLCV candles",
        endpoint: "GET /api/v1/market/ohlcv",
        filename: "candles.rs",
        code: `use pia_sdk::PiaClient;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let api_key = std::env::var("PIA_API_KEY")?;
    let client = PiaClient::builder()
        .api_key(api_key)
        .base_url("${API_BASE_URL}")
        .build()?;

    let bars = client.market().ohlcv("XAUUSD", "1h", 24).await?;
    println!("bars={}", bars.len());
    Ok(())
}`,
      },
      {
        id: "ticket",
        label: "WS ticket",
        endpoint: "POST /api/v1/ws/ticket",
        filename: "stream.rs",
        code: `// Mint a single-use 30s ticket over REST before WebSocket upgrade
let res = http
    .post("${API_BASE_URL}/api/v1/ws/ticket")
    .bearer_auth(std::env::var("PIA_API_KEY")?)
    .send()
    .await?
    .json::<serde_json::Value>()
    .await?;

let ws_url = format!("${WS_BASE_URL}/api/v1/ws?ticket={}", res["ticket"]);`,
      },
    ],
  },
];

export interface StudioScene {
  id: "snapshot" | "candles" | "ws-ticket" | "scopes";
  label: string;
  method: "GET" | "POST";
  path: string;
  summary: string;
  code: string;
  scopes: string;
}

export const STUDIO_SCENES: StudioScene[] = [
  {
    id: "snapshot",
    label: "Market Snapshot",
    method: "GET",
    path: "/api/v1/market/price?symbol=BTCUSDT",
    summary: "Normalized multi-asset quote response with quota headers.",
    scopes: "market:read",
    code: `curl -sS "${API_BASE_URL}/api/v1/market/price?symbol=BTCUSDT" \\
  -H "Authorization: Bearer $PIA_API_KEY"

HTTP/1.1 200 OK
Content-Type: application/json
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 59

{
  "symbol": "BTCUSDT",
  "source": "pia-market-data",
  "price": "<live quote>",
  "updated_at": "<RFC3339 timestamp>"
}`,
  },
  {
    id: "candles",
    label: "OHLCV History",
    method: "GET",
    path: "/api/v1/market/ohlcv?symbol=XAUUSD&interval=1h&limit=24",
    summary: "Historical candle series indexed by interval and UTC timestamp.",
    scopes: "market:read",
    code: `curl -sS "${API_BASE_URL}/api/v1/market/ohlcv?symbol=XAUUSD&interval=1h&limit=24" \\
  -H "Authorization: Bearer $PIA_API_KEY"

{
  "symbol": "XAUUSD",
  "interval": "1h",
  "candles": [
    {
      "ts": "<UTC timestamp>",
      "open": "<number>",
      "high": "<number>",
      "low": "<number>",
      "close": "<number>",
      "volume": "<number>"
    }
  ]
}`,
  },
  {
    id: "ws-ticket",
    label: "WebSocket Ticket",
    method: "POST",
    path: "/api/v1/ws/ticket",
    summary: "Issue a 30-second single-use ticket so API keys never enter query URLs.",
    scopes: "realtime:ws",
    code: `curl -sS -X POST "${API_BASE_URL}/api/v1/ws/ticket" \\
  -H "Authorization: Bearer $PIA_API_KEY"

{
  "ticket": "<single-use opaque token>",
  "expires_in_secs": 30
}

# Connect using the issued ticket
${WS_BASE_URL}/api/v1/ws?ticket=<token>`,
  },
  {
    id: "scopes",
    label: "Scoped Key Policy",
    method: "POST",
    path: "/api/v1/keys",
    summary: "Create least-privilege keys with up to 10 active credentials per workspace.",
    scopes: "control-plane session",
    code: `POST /api/v1/keys
Content-Type: application/json

{
  "label": "Production quotes worker",
  "permissions": [
    "market:read",
    "realtime:ws",
    "news:read",
    "macro:read",
    "social:read"
  ]
}

// Raw api_key is returned once and hashed server-side.
// Optional PATCH /api/v1/keys/{id} sets max_ws_connections (1..1000).`,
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

export const PLATFORM_ITEMS = [
  {
    icon: "key",
    title: "Scoped API keys",
    body: "Five customer scopes and up to 10 revocable keys per account.",
  },
  {
    icon: "ticket",
    title: "Single-use stream tickets",
    body: "30-second tickets keep long-lived keys out of browser URLs.",
  },
  {
    icon: "gauge",
    title: "Rate-limit headers",
    body: "Limit and remaining counts returned with every REST response.",
  },
  {
    icon: "candle",
    title: "Historical OHLCV",
    body: "Normalized candle series for charts, research, and backtests.",
  },
  {
    icon: "calendar",
    title: "Macro and calendar",
    body: "Macro indicators and economic calendar events in one schema.",
  },
  {
    icon: "news",
    title: "Curated market news",
    body: "News articles served beside quotes under the same API key.",
  },
  {
    icon: "code",
    title: "Official SDKs",
    body: "TypeScript, Python, and Rust clients share one typed contract.",
  },
  {
    icon: "spec",
    title: "OpenAPI 3.1 spec",
    body: "77 routes across 11 domains in a machine-readable document.",
  },
] as const;

export const PIA_STATS = [
  {
    label: "verified",
    value: "77",
    suffix: "",
    description: "REST endpoints documented in OpenAPI 3.1",
  },
  {
    label: "organized into",
    value: "11",
    suffix: "",
    description: "market, macro, news, and streaming domains",
  },
  {
    label: "ticket lifetime",
    value: "30",
    suffix: "s",
    description: "single-use WebSocket upgrade window",
  },
  {
    label: "official",
    value: "3",
    suffix: "",
    description: "SDK runtimes: TypeScript, Python, and Rust",
  },
];

export const PIA_FAQS = [
  {
    question: "Why do WebSocket streams use single-use tickets instead of API keys?",
    answer:
      "Passing a long-lived API key in a WebSocket URL risks leaking it into browser history, proxy logs, and monitoring traces. PIA mints an opaque ticket over an authenticated POST request to /api/v1/ws/ticket that expires in 30 seconds and can be redeemed once.",
  },
  {
    question: "How many API keys can I create, and which scopes are available?",
    answer:
      "Each workspace can hold up to 10 active personal API keys. Keys accept five explicit customer scopes: market:read, realtime:ws, news:read, macro:read, and social:read. Each key can also override its concurrent WebSocket cap between 1 and 1,000 connections.",
  },
  {
    question: "How do plan upgrades work after requesting Starter or Pro?",
    answer:
      "Submitting a plan change in the Developer Console creates a pending request inside the PIA control plane. No automated card charge occurs inside the Console; an Orpia Labs administrator reviews and activates the new quota limits.",
  },
  {
    question: "How does authentication work when pia.orpia.my.id is hosted separately from pia-engine?",
    answer:
      "Browser calls stay same-origin at /api/v1/*. The standalone Next.js runtime proxy forwards requests to CONTROL_PLANE_URL, strips upstream cookie Domain attributes, and keeps the wi_jwt session cookie strictly first-party.",
  },
  {
    question: "Which client SDKs and resources are published for developers?",
    answer:
      "Official libraries cover TypeScript (@piaa/sdk), Python (piaa-sdk), and Rust (pia-sdk). Complete endpoint schemas, WebSocket message formats, and guides are published at docs.orpia.my.id and /openapi.json.",
  },
];
