import { type NextRequest, NextResponse } from "next/server";
import {
  buildUpstreamUrl,
  resolveControlPlaneUpstream,
  rewriteSetCookieForProxy,
} from "@/lib/proxy";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const FORWARDED_REQUEST_HEADERS = [
  "accept",
  "content-type",
  "cookie",
  "authorization",
  "user-agent",
  "x-forwarded-for",
];

const FORWARDED_RESPONSE_HEADERS = [
  "content-type",
  "cache-control",
  "location",
  "retry-after",
];

function collectSetCookies(headers: Headers): string[] {
  const maybeGetSetCookie = (
    headers as Headers & { getSetCookie?: () => string[] }
  ).getSetCookie;
  if (typeof maybeGetSetCookie === "function") {
    const cookies = maybeGetSetCookie.call(headers);
    if (Array.isArray(cookies) && cookies.length > 0) {
      return cookies;
    }
  }
  const single = headers.get("set-cookie");
  return single ? [single] : [];
}

async function proxyRequest(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
): Promise<NextResponse> {
  const { path } = await context.params;
  const upstreamBase = resolveControlPlaneUpstream();

  let targetUrl: URL;
  try {
    targetUrl = buildUpstreamUrl(upstreamBase, path, request.nextUrl.search);
  } catch {
    return NextResponse.json(
      { error: "Invalid API proxy path." },
      { status: 400 },
    );
  }

  const upstreamHeaders = new Headers();
  for (const name of FORWARDED_REQUEST_HEADERS) {
    const value = request.headers.get(name);
    if (value) {
      upstreamHeaders.set(name, value);
    }
  }

  const method = request.method.toUpperCase();
  const hasBody = method !== "GET" && method !== "HEAD";
  const body = hasBody ? await request.arrayBuffer() : undefined;

  let upstreamRes: Response;
  try {
    upstreamRes = await fetch(targetUrl, {
      method,
      headers: upstreamHeaders,
      body: hasBody && body && body.byteLength > 0 ? body : undefined,
      redirect: "manual",
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to reach the PIA control plane upstream." },
      { status: 502 },
    );
  }

  const responseHeaders = new Headers();
  for (const name of FORWARDED_RESPONSE_HEADERS) {
    const value = upstreamRes.headers.get(name);
    if (value) {
      responseHeaders.set(name, value);
    }
  }

  upstreamRes.headers.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (lower.startsWith("x-ratelimit-") || lower.startsWith("ratelimit-")) {
      responseHeaders.set(key, value);
    }
  });

  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim()
    .toLowerCase();
  const isHttps =
    forwardedProto === "https" || request.nextUrl.protocol === "https:";

  for (const rawCookie of collectSetCookies(upstreamRes.headers)) {
    const rewritten = rewriteSetCookieForProxy(rawCookie, isHttps);
    if (rewritten) {
      responseHeaders.append("set-cookie", rewritten);
    }
  }

  const responseBody =
    upstreamRes.status === 204 || upstreamRes.status === 304
      ? null
      : await upstreamRes.arrayBuffer();

  return new NextResponse(responseBody, {
    status: upstreamRes.status,
    headers: responseHeaders,
  });
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PUT = proxyRequest;
export const PATCH = proxyRequest;
export const DELETE = proxyRequest;
export const OPTIONS = proxyRequest;
