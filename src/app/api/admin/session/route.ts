import { type NextRequest, NextResponse } from "next/server";
import {
  buildUpstreamUrl,
  resolveControlPlaneUpstream,
} from "@/lib/proxy";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const ADMIN_COOKIE_NAME = "pia_admin_session";

function isHttpsRequest(request: NextRequest): boolean {
  const proto = request.headers.get("x-forwarded-proto");
  if (proto) {
    return proto.split(",")[0].trim().toLowerCase() === "https";
  }
  return request.nextUrl.protocol === "https:";
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value?.trim();
  return NextResponse.json({ authenticated: Boolean(token) });
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  let payload: { adminKey?: string };
  try {
    payload = (await request.json()) as { adminKey?: string };
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const adminKey = payload.adminKey?.trim() ?? "";
  if (adminKey.length < 8 || adminKey.length > 512) {
    return NextResponse.json(
      { error: "Enter a valid administrator API key." },
      { status: 400 },
    );
  }

  let verifyUrl: URL;
  try {
    verifyUrl = buildUpstreamUrl(
      resolveControlPlaneUpstream(),
      ["admin", "ingestion", "status"],
      "",
    );
  } catch {
    return NextResponse.json(
      { error: "Control plane URL is misconfigured." },
      { status: 500 },
    );
  }

  let upstream: Response;
  try {
    upstream = await fetch(verifyUrl, {
      method: "GET",
      headers: { "X-API-Key": adminKey, Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to reach the control plane." },
      { status: 502 },
    );
  }

  if (!upstream.ok) {
    return NextResponse.json(
      { error: "Administrator key was rejected by the control plane." },
      { status: upstream.status === 403 ? 403 : 401 },
    );
  }

  const response = NextResponse.json({ authenticated: true });
  response.cookies.set(ADMIN_COOKIE_NAME, adminKey, {
    httpOnly: true,
    sameSite: "strict",
    secure: isHttpsRequest(request),
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return response;
}

export async function DELETE(): Promise<NextResponse> {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
  return response;
}
