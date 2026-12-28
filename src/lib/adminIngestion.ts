export type AdminSection = "feeds" | "routes" | "credentials" | "audit";

export interface LiveWorker {
  enabled: boolean;
  connected: boolean;
  last_tick_at_ms?: number | null;
  last_publish_at_ms?: number | null;
  received: number;
  queued?: number;
  published: number;
  dropped: number;
  publish_failures?: number;
  publish_timeouts?: number;
  reconnects: number;
  queue_depth: number;
  queue_capacity?: number;
  last_disconnect_reason: string | null;
}

export interface FeedItem {
  feed_id: string;
  display_name: string;
  enabled: boolean;
  respect_market_hours: boolean;
  config_json?: Record<string, unknown>;
  version: number;
  reload_nonce?: number;
  route_count: number;
  updated_by?: string | null;
  updated_at: string;
  live: LiveWorker | null;
}

export interface StatusResponse {
  feeds: FeedItem[];
  nats_sync_configured: boolean;
  idx_subscription_upload_configured: boolean;
  gateway_status: string | null;
}

export interface RouteItem {
  public_symbol: string;
  primary_feed_id: string;
  provider_symbol: string;
  asset_type: string;
  enabled: boolean;
  updated_at: string;
}

export interface AuditItem {
  id: number;
  actor: string;
  action: string;
  target: string;
  diff_summary: Record<string, unknown>;
  created_at: string;
}

export const ALLOWED_FEEDS = [
  "idx_realtime",
  "global_quotes",
  "crypto_feed",
  "finnhub",
  "ctrader",
  "options_feed",
] as const;

export const ALLOWED_ASSETS = [
  "stock",
  "index",
  "rates",
  "commodity",
  "forex",
  "crypto",
] as const;

export const MAX_SUBSCRIPTION_BYTES = 65_536;

export function validatePublicSymbol(raw: string): string | null {
  const trimmed = raw.trim().toUpperCase();
  if (!trimmed || trimmed.length > 32) return null;
  return /^[A-Z0-9_]+$/.test(trimmed) ? trimmed : null;
}

export function validateProviderSymbol(raw: string): string | null {
  const trimmed = raw.trim().toUpperCase();
  if (!trimmed || trimmed.length > 32) return null;
  return /^[A-Z0-9_.\-^=:]+$/.test(trimmed) ? trimmed : null;
}

export function validateSubscriptionCsvClient(raw: string): {
  ok: boolean;
  byteCount: number;
  decodedBytes: number;
  error: string | null;
} {
  const byteCount = new TextEncoder().encode(raw).length;
  if (byteCount > MAX_SUBSCRIPTION_BYTES) {
    return {
      ok: false,
      byteCount,
      decodedBytes: 0,
      error: `Payload exceeds ${MAX_SUBSCRIPTION_BYTES.toLocaleString()} bytes.`,
    };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      ok: false,
      byteCount,
      decodedBytes: 0,
      error: "Paste or load a comma-separated byte payload first.",
    };
  }
  const parts = trimmed.split(",");
  let decodedBytes = 0;
  for (const part of parts) {
    const p = part.trim();
    if (!p || p.length > 3 || !/^\d+$/.test(p)) {
      return {
        ok: false,
        byteCount,
        decodedBytes,
        error: "Every comma-separated token must be a decimal byte between 0 and 255.",
      };
    }
    const val = Number(p);
    if (!Number.isInteger(val) || val < 0 || val > 255) {
      return {
        ok: false,
        byteCount,
        decodedBytes,
        error: `Byte value ${p} is outside 0 to 255.`,
      };
    }
    decodedBytes += 1;
  }
  return { ok: true, byteCount, decodedBytes, error: null };
}

export function computeTelemetryTotals(feeds: FeedItem[]): {
  totalFeeds: number;
  enabledFeeds: number;
  liveFeeds: number;
  totalReceived: number;
  totalPublished: number;
  totalDropped: number;
  totalQueueDepth: number;
} {
  let enabledFeeds = 0;
  let liveFeeds = 0;
  let totalReceived = 0;
  let totalPublished = 0;
  let totalDropped = 0;
  let totalQueueDepth = 0;

  for (const feed of feeds) {
    if (feed.enabled) enabledFeeds += 1;
    if (feed.enabled && feed.live?.connected) liveFeeds += 1;
    if (feed.live) {
      totalReceived += Math.max(0, Number(feed.live.received) || 0);
      totalPublished += Math.max(0, Number(feed.live.published) || 0);
      totalDropped += Math.max(0, Number(feed.live.dropped) || 0);
      totalQueueDepth += Math.max(0, Number(feed.live.queue_depth) || 0);
    }
  }

  return {
    totalFeeds: feeds.length,
    enabledFeeds,
    liveFeeds,
    totalReceived,
    totalPublished,
    totalDropped,
    totalQueueDepth,
  };
}

export function getFeedStatusMeta(feed: FeedItem): {
  variant: "ok" | "warn" | "err" | "neutral";
  label: string;
  detail: string;
} {
  if (!feed.enabled) {
    return {
      variant: "neutral",
      label: "Disabled",
      detail: "Stopped by control plane policy.",
    };
  }
  const live = feed.live;
  if (!live) {
    return {
      variant: "warn",
      label: "Enabled",
      detail: "Awaiting live worker telemetry from gateway.",
    };
  }
  const reason = live.last_disconnect_reason;
  if (reason === "market_closed") {
    return {
      variant: "warn",
      label: "Market Closed",
      detail: "Paused cleanly outside active exchange hours.",
    };
  }
  if (reason === "auth_rejected" || reason === "access_rejected") {
    return {
      variant: "err",
      label: "Auth Rejected",
      detail: "Upstream rejected credentials or subscription.",
    };
  }
  if (live.connected) {
    return {
      variant: "ok",
      label: "Live",
      detail: "Streaming frames into the gateway pipeline.",
    };
  }
  return {
    variant: "warn",
    label: "Reconnecting",
    detail: reason ? `Last state: ${reason}` : "Establishing upstream session.",
  };
}

export function formatAuditTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);
}
