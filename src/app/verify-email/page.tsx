"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { verifyEmail } from "@/lib/controlPlane";

function VerifyEmailInner() {
  const searchParams = useSearchParams();
  const ranRef = useRef(false);

  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [message, setMessage] = useState("Verifying your email address...");

  useEffect(() => {
    if (ranRef.current) return;
    ranRef.current = true;

    const token = searchParams.get("token")?.trim() || "";
    if (!token) {
      setStatus("error");
      setMessage("Missing verification token. Open the full link from your email.");
      return;
    }

    verifyEmail(token)
      .then((res) => {
        setStatus("ok");
        setMessage(
          res.message || "Your email address has been verified successfully.",
        );
      })
      .catch((err) => {
        setStatus("error");
        setMessage(
          err instanceof Error
            ? err.message
            : "This verification link is invalid or has expired.",
        );
      });
  }, [searchParams]);

  return (
    <div className="container centered-page">
      <div className="centered-card">
        <p className="eyebrow">Email Verification</p>
        <h1 className="panel-title" style={{ fontSize: 28 }}>
          {status === "loading"
            ? "Confirming email"
            : status === "ok"
              ? "Email verified"
              : "Verification failed"}
        </h1>
        <p className="panel-desc" style={{ fontSize: 15 }}>
          {message}
        </p>
        {status !== "loading" && (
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

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="container centered-page">
          <div className="centered-card">
            <p className="eyebrow">Email Verification</p>
            <h1 className="panel-title" style={{ fontSize: 28 }}>
              Confirming email
            </h1>
            <p className="panel-desc" style={{ fontSize: 15 }}>
              Verifying your email address...
            </p>
          </div>
        </div>
      }
    >
      <VerifyEmailInner />
    </Suspense>
  );
}
