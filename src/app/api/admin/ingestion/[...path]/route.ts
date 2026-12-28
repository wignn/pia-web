import { type NextRequest, NextResponse } from "next/server";
import { buildUpstreamUrl, resolveControlPlaneUpstream } from "@/lib/proxy";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const ADMIN_COOKIE_NAME = "pia_admin_session";

async function forwardAdminRequest(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
): Promise<NextResponse> {
  const adminKey = request.cookies.get(ADMIN_COOKIE_NAME)?.value?.trim();
  if (!adminKey) {
    return NextResponse.json(
      { error: "Admin session required." },
      { status: 401 },
    );
  }

  const { path } = await context.params;
  let targetUrl: URL;
  try {
    targetUrl = buildUpstreamUrl(
      resolveControlPlaneUpstream(),
      ["admin", "ingestion", ...path],
      request.nextUrl.search,
    );
  } catch {
    return NextResponse.json({ error: "Invalid ingestion path." }, { status: 400 });
  }

  const method = request.method.toUpperCase();
  const hasBody = method !== "GET" && method !== "HEAD";
  const body = hasBody ? await request.arrayBuffer() : undefined;

  let upstream: Response;
  try {
    upstream = await fetch(targetUrl, {
      method,
      headers: {
        "X-API-Key": adminKey,
        Accept: "application/json",
        ...(hasBody ? { "Content-Type": "application/json" } : {}),
      },
      body: hasBody && body && body.byteLength > 0 ? body : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to reach the control plane ingestion API." },
      { status: 502 },
    );
  }

  const text = await upstream.text();
  return new NextResponse(text, {
    status: upstream.status,
    headers: {
      "Content-Type": upstream.headers.get("content-type") || "application/json",
      "Cache-Control": "no-store",
    },
  });
}

export const GET = forwardAdminRequest;
export const POST = forwardAdminRequest;
export const PATCH = forwardAdminRequest;
export const PUT = forwardAdminRequest;
export const DELETE = forwardAdminRequest;
