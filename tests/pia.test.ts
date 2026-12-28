import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  AVAILABLE_SCOPES,
  FALLBACK_PLANS,
  computeUsagePercent,
  formatCompactNumber,
  formatIdrPrice,
  formatShortDate,
  validateKeyLabel,
  validatePasswordChange,
  validateWsOverride,
} from "../src/lib/controlPlane";
import {
  computeTelemetryTotals,
  getFeedStatusMeta,
  validateProviderSymbol,
  validatePublicSymbol,
  validateSubscriptionCsvClient,
} from "../src/lib/adminIngestion";
import {
  DEFAULT_CONTROL_PLANE_URL,
  buildUpstreamUrl,
  resolveControlPlaneUpstream,
  rewriteSetCookieForProxy,
} from "../src/lib/proxy";

const ROOT = resolve(import.meta.dir, "..");

function parseCssVars(css: string, selector: string): Record<string, string> {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = css.match(new RegExp(`${escaped}\\s*\\{([^}]+)\\}`));
  if (!match) throw new Error(`Selector ${selector} not found in globals.css`);
  const vars: Record<string, string> = {};
  for (const line of match[1].split("\n")) {
    const varMatch = line.match(/(--[a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{6})\s*;/);
    if (varMatch) {
      vars[varMatch[1]] = varMatch[2].toUpperCase();
    }
  }
  return vars;
}

function relativeLuminance(hex: string): number {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const toLinear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function collectFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      files.push(...collectFiles(full));
    } else if (/\.(ts|tsx|css|md)$/.test(entry)) {
      files.push(full);
    }
  }
  return files;
}

describe("controlPlane contract", () => {
  test("defines the exact 5 customer API scopes", () => {
    expect(AVAILABLE_SCOPES.map((s) => s.id)).toEqual([
      "market:read",
      "realtime:ws",
      "news:read",
      "macro:read",
      "social:read",
    ]);
  });

  test("defines all 4 seeded plan tiers matching PostgreSQL seeds", () => {
    expect(FALLBACK_PLANS.map((p) => p.id)).toEqual([
      "free",
      "starter",
      "pro",
      "enterprise",
    ]);
    expect(FALLBACK_PLANS[1].price_idr).toBe(149000);
    expect(FALLBACK_PLANS[2].price_idr).toBe(499000);
  });

  test("formats IDR plan prices accurately", () => {
    expect(formatIdrPrice({ id: "free", price_idr: 0 })).toBe("Free");
    expect(formatIdrPrice({ id: "starter", price_idr: 149000 })).toBe(
      "Rp 149.000 / mo",
    );
    expect(formatIdrPrice({ id: "pro", price_idr: 499000 })).toBe(
      "Rp 499.000 / mo",
    );
    expect(formatIdrPrice({ id: "enterprise", price_idr: 0 })).toBe("Custom");
  });

  test("formats numbers, usage percentages, and dates safely", () => {
    expect(formatCompactNumber(50000)).toBe("50,000");
    expect(formatCompactNumber(-5)).toBe("0");
    expect(computeUsagePercent(0, 100)).toBe(0);
    expect(computeUsagePercent(25, 100)).toBe(25);
    expect(computeUsagePercent(150, 100)).toBe(100);
    expect(computeUsagePercent(10, 0)).toBe(0);
    expect(formatShortDate(null)).toBe("Never");
    expect(formatShortDate("2026-12-27T00:00:00Z")).toBe("Dec 27, 2026");
  });

  test("validates key labels, WebSocket overrides, and password changes", () => {
    expect(validateKeyLabel("   ")).not.toBeNull();
    expect(validateKeyLabel("x".repeat(81))).not.toBeNull();
    expect(validateKeyLabel("prod-worker")).toBeNull();

    expect(validateWsOverride("")).toEqual({ value: null, error: null });
    expect(validateWsOverride("12")).toEqual({ value: 12, error: null });
    expect(validateWsOverride("0").error).not.toBeNull();
    expect(validateWsOverride("1001").error).not.toBeNull();
    expect(validateWsOverride("abc").error).not.toBeNull();

    expect(validatePasswordChange("12345", "12345")).not.toBeNull();
    expect(validatePasswordChange("abcdef", "abcdeg")).not.toBeNull();
    expect(validatePasswordChange("abcdef", "abcdef")).toBeNull();
  });
});

describe("runtime control-plane proxy", () => {
  test("resolves upstream origin with live default and alias fallback", () => {
    expect(resolveControlPlaneUpstream({})).toBe(DEFAULT_CONTROL_PLANE_URL);
    expect(
      resolveControlPlaneUpstream({
        CONTROL_PLANE_URL: "https://auth.orpia.my.id///",
        CONTROL_PLANE_INTERNAL_URL: "https://legacy.example.com",
      }),
    ).toBe("https://auth.orpia.my.id");
    expect(
      resolveControlPlaneUpstream({
        CONTROL_PLANE_INTERNAL_URL: "http://127.0.0.1:8081/",
      }),
    ).toBe("http://127.0.0.1:8081");
    expect(
      resolveControlPlaneUpstream({
        CONTROL_PLANE_URL: "ftp://invalid.example.com",
      }),
    ).toBe(DEFAULT_CONTROL_PLANE_URL);
  });

  test("builds safe upstream URLs and rejects traversal segments", () => {
    const url = buildUpstreamUrl(
      "https://contorl.wign.dev",
      ["usage", "history"],
      "?days=30",
    );
    expect(url.toString()).toBe(
      "https://contorl.wign.dev/api/v1/usage/history?days=30",
    );

    expect(() => buildUpstreamUrl("https://contorl.wign.dev", [], "")).toThrow();
    expect(() =>
      buildUpstreamUrl("https://contorl.wign.dev", ["..", "secret"], ""),
    ).toThrow();
    expect(() =>
      buildUpstreamUrl("https://contorl.wign.dev", ["a/b"], ""),
    ).toThrow();
    expect(() =>
      buildUpstreamUrl("https://contorl.wign.dev", ["a\\b"], ""),
    ).toThrow();
  });

  test("rewrites Set-Cookie for first-party standalone proxy sessions", () => {
    const httpsCookie = rewriteSetCookieForProxy(
      "wi_jwt=abc123; Domain=contorl.wign.dev; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800",
      true,
    );
    expect(httpsCookie).toContain("wi_jwt=abc123");
    expect(httpsCookie).not.toContain("Domain=");
    expect(httpsCookie).toContain("HttpOnly");
    expect(httpsCookie).toContain("SameSite=Lax");
    expect(httpsCookie).toContain("Path=/");
    expect(httpsCookie).toContain("Secure");

    const httpCookie = rewriteSetCookieForProxy(
      "wi_jwt=abc123; Domain=contorl.wign.dev; Secure; HttpOnly; SameSite=Lax; Path=/",
      false,
    );
    expect(httpCookie).not.toContain("Domain=");
    expect(httpCookie).not.toContain("Secure");
    expect(httpCookie).toContain("HttpOnly");
  });
});

describe("design system and copy quality", () => {
  const css = readFileSync(join(ROOT, "src/app/globals.css"), "utf8");

  test("meets WCAG AA contrast ratios in dark default and light toggle themes", () => {
    for (const selector of [":root", '[data-theme="light"]']) {
      const vars = parseCssVars(css, selector);
      expect(contrastRatio(vars["--ink"], vars["--bg"])).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(vars["--ink"], vars["--surface"])).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(vars["--ink-secondary"], vars["--surface-elevated"]),
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(vars["--ink-muted"], vars["--surface-elevated"]),
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(vars["--ink-muted"], vars["--bg"]),
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(vars["--cta-ink"], vars["--cta-bg"]),
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(vars["--brand-text"], vars["--surface"]),
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(vars["--brand-text"], vars["--surface-elevated"]),
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(vars["--border-control"], vars["--surface-elevated"]),
      ).toBeGreaterThanOrEqual(3.0);
      expect(
        contrastRatio(vars["--chart-bar"], vars["--surface"]),
      ).toBeGreaterThanOrEqual(3.0);
      expect(
        contrastRatio(vars["--chart-bar-muted"], vars["--surface"]),
      ).toBeGreaterThanOrEqual(3.0);
      expect(
        contrastRatio(vars["--status-ok-ink"], vars["--status-ok-bg"]),
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(vars["--status-warn-ink"], vars["--status-warn-bg"]),
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(vars["--status-err-ink"], vars["--status-err-bg"]),
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  test("uses backdrop-filter on at most one element", () => {
    const matches = css.match(/backdrop-filter\s*:/g) || [];
    expect(matches.length).toBeLessThanOrEqual(1);
  });

  test("contains zero em dashes or spaced double hyphens across src, README, design, and anti-slop", () => {
    const targets = [
      ...collectFiles(join(ROOT, "src")),
      ...collectFiles(join(ROOT, "anti-slop")),
      join(ROOT, "README.md"),
      join(ROOT, "design.md"),
    ];
    const offending: string[] = [];
    for (const file of targets) {
      const text = readFileSync(file, "utf8");
      if (text.includes("\u2014") || text.includes(" -- ")) {
        offending.push(file);
      }
    }
    expect(offending).toEqual([]);
  });
});

describe("adminIngestion helpers", () => {
  test("validates public and provider symbols matching backend rules", () => {
    expect(validatePublicSymbol("bbca")).toBe("BBCA");
    expect(validatePublicSymbol("IDX_L2")).toBe("IDX_L2");
    expect(validatePublicSymbol("DX-Y.NYB")).toBeNull();
    expect(validatePublicSymbol("")).toBeNull();

    expect(validateProviderSymbol("dx-y.nyb")).toBe("DX-Y.NYB");
    expect(validateProviderSymbol("^GSPC")).toBe("^GSPC");
    expect(validateProviderSymbol("EURUSD=X")).toBe("EURUSD=X");
    expect(validateProviderSymbol("../etc")).toBeNull();
  });

  test("validates subscription CSV byte payloads cleanly", () => {
    expect(validateSubscriptionCsvClient("10, 7, 255, 0").ok).toBe(true);
    expect(validateSubscriptionCsvClient("10, 7, 255, 0").decodedBytes).toBe(4);
    expect(validateSubscriptionCsvClient("").ok).toBe(false);
    expect(validateSubscriptionCsvClient("10,256,7").ok).toBe(false);
    expect(validateSubscriptionCsvClient("10,abc").ok).toBe(false);
  });

  test("computes telemetry totals and feed status metadata", () => {
    const feeds = [
      {
        feed_id: "crypto_feed",
        display_name: "Crypto",
        enabled: true,
        respect_market_hours: false,
        version: 1,
        route_count: 8,
        updated_at: "2026-12-28T05:00:00Z",
        live: {
          enabled: true,
          connected: true,
          received: 100,
          published: 95,
          dropped: 2,
          reconnects: 0,
          queue_depth: 5,
          last_disconnect_reason: null,
        },
      },
      {
        feed_id: "idx_realtime",
        display_name: "IDX Realtime",
        enabled: true,
        respect_market_hours: true,
        version: 2,
        route_count: 26,
        updated_at: "2026-12-28T05:00:00Z",
        live: {
          enabled: true,
          connected: false,
          received: 0,
          published: 0,
          dropped: 0,
          reconnects: 0,
          queue_depth: 0,
          last_disconnect_reason: "market_closed",
        },
      },
      {
        feed_id: "global_quotes",
        display_name: "Global Quotes",
        enabled: false,
        respect_market_hours: true,
        version: 1,
        route_count: 50,
        updated_at: "2026-12-28T05:00:00Z",
        live: null,
      },
    ];

    expect(computeTelemetryTotals(feeds)).toEqual({
      totalFeeds: 3,
      enabledFeeds: 2,
      liveFeeds: 1,
      totalReceived: 100,
      totalPublished: 95,
      totalDropped: 2,
      totalQueueDepth: 5,
    });
    expect(getFeedStatusMeta(feeds[0]).label).toBe("Live");
    expect(getFeedStatusMeta(feeds[1]).label).toBe("Market Closed");
    expect(getFeedStatusMeta(feeds[2]).label).toBe("Disabled");
  });
});
