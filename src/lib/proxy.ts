export const DEFAULT_CONTROL_PLANE_URL = "https://contorl.wign.dev";

function normalizeOriginUrl(raw: string | undefined): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return trimmed.replace(/\/+$/, "");
  } catch {
    return null;
  }
}

export function resolveControlPlaneUpstream(
  env: Record<string, string | undefined> = process.env,
): string {
  return (
    normalizeOriginUrl(env.CONTROL_PLANE_URL) ||
    normalizeOriginUrl(env.CONTROL_PLANE_INTERNAL_URL) ||
    DEFAULT_CONTROL_PLANE_URL
  );
}

export function buildUpstreamUrl(
  upstreamBase: string,
  pathSegments: string[],
  search: string,
): URL {
  if (!Array.isArray(pathSegments) || pathSegments.length === 0) {
    throw new Error("Invalid API path.");
  }

  const encodedSegments = pathSegments.map((segment) => {
    if (
      !segment ||
      segment === "." ||
      segment === ".." ||
      segment.includes("/") ||
      segment.includes("\\") ||
      segment.includes("\0")
    ) {
      throw new Error("Invalid path segment.");
    }
    return encodeURIComponent(segment);
  });

  const base = new URL(upstreamBase);
  const normalizedBasePath = base.pathname.replace(/\/+$/, "");
  const normalizedSearch = search
    ? search.startsWith("?")
      ? search
      : `?${search}`
    : "";
  const target = new URL(
    `${normalizedBasePath}/api/v1/${encodedSegments.join("/")}${normalizedSearch}`,
    base.origin,
  );

  if (target.origin !== base.origin) {
    throw new Error("Upstream origin mismatch.");
  }

  return target;
}

export function rewriteSetCookieForProxy(
  rawCookie: string,
  isHttps: boolean,
): string {
  const parts = rawCookie
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length === 0) return "";

  const nameValue = parts[0];
  const keptAttributes: string[] = [];
  let hasSecure = false;

  for (const attr of parts.slice(1)) {
    const lower = attr.toLowerCase();
    if (lower.startsWith("domain=")) {
      continue;
    }
    if (lower === "secure") {
      if (isHttps) {
        hasSecure = true;
        keptAttributes.push("Secure");
      }
      continue;
    }
    keptAttributes.push(attr);
  }

  if (isHttps && !hasSecure) {
    keptAttributes.push("Secure");
  }

  return [nameValue, ...keptAttributes].join("; ");
}
