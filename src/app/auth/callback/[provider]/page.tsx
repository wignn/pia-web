"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { completeOAuthCallback } from "@/lib/controlPlane";

function OAuthCallbackInner() {
  const params = useParams<{ provider: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const ranRef = useRef(false);

  const [status, setStatus] = useState<"loading" | "error">("loading");
  const [message, setMessage] = useState("Completing sign-in...");

  useEffect(() => {
    if (ranRef.current) return;
    ranRef.current = true;

    const rawProvider = String(params?.provider || "").toLowerCase();
    if (rawProvider !== "google" && rawProvider !== "github") {
      setStatus("error");
      setMessage("Unsupported OAuth provider.");
      return;
    }

    const oauthError = searchParams.get("error");
    if (oauthError) {
      setStatus("error");
      setMessage(`Sign-in was cancelled or denied (${oauthError}).`);
      return;
    }

    const code = searchParams.get("code");
    const state = searchParams.get("state");
    if (!code || !state) {
      setStatus("error");
      setMessage("Missing OAuth authorization code or state parameter.");
      return;
    }

    completeOAuthCallback(rawProvider, code, state)
      .then((res) => {
        if (res?.error) {
          setStatus("error");
          setMessage(res.error);
          return;
        }
        router.replace("/console");
      })
      .catch((err) => {
        setStatus("error");
        setMessage(
          err instanceof Error
            ? err.message
            : "Could not complete OAuth sign-in.",
        );
      });
  }, [params, router, searchParams]);

  return (
    <div className="container centered-page">
      <div className="centered-card">
        <p className="eyebrow">OAuth Sign-In</p>
        <h1 className="panel-title" style={{ fontSize: 28 }}>
          {status === "loading" ? "Verifying session" : "Sign-in incomplete"}
        </h1>
        <p className="panel-desc" style={{ fontSize: 15 }}>
          {message}
        </p>
        {status === "error" && (
          <div style={{ paddingTop: 8 }}>
            <Link href="/console" className="btn-primary">
              Return to Console
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function OAuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="container centered-page">
          <div className="centered-card">
            <p className="eyebrow">OAuth Sign-In</p>
            <h1 className="panel-title" style={{ fontSize: 28 }}>
              Verifying session
            </h1>
            <p className="panel-desc" style={{ fontSize: 15 }}>
              Completing sign-in...
            </p>
          </div>
        </div>
      }
    >
      <OAuthCallbackInner />
    </Suspense>
  );
}
