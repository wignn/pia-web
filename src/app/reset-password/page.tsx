"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { type FormEvent, Suspense, useState } from "react";
import {
  MIN_PASSWORD_LENGTH,
  resetPassword,
  validatePasswordChange,
} from "@/lib/controlPlane";

function ResetPasswordInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token")?.trim() || "";

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneMessage, setDoneMessage] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const validationErr = validatePasswordChange(newPassword, confirmPassword);
    if (validationErr) {
      setError(validationErr);
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const res = await resetPassword(token, newPassword);
      setDoneMessage(
        res.message ||
          "Password reset successfully. Please sign in with your new password.",
      );
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "This password reset link is invalid or has expired.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (!token) {
    return (
      <div className="container centered-page">
        <div className="centered-card">
          <p className="eyebrow">Password Reset</p>
          <h1 className="panel-title" style={{ fontSize: 28 }}>
            Invalid reset link
          </h1>
          <p className="panel-desc" style={{ fontSize: 15 }}>
            Missing reset token. Request a new password reset link from the
            sign-in screen.
          </p>
          <div style={{ paddingTop: 8 }}>
            <Link href="/console" className="btn-primary">
              Return to Console
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container centered-page">
      <div className="centered-card" style={{ textAlign: "left" }}>
        <p className="eyebrow">Password Reset</p>
        <h1 className="panel-title" style={{ fontSize: 28 }}>
          Choose a new password
        </h1>
        <p className="panel-desc" style={{ fontSize: 15 }}>
          Updating your password signs out all existing sessions.
        </p>

        {error && (
          <div className="banner banner-err" role="alert">
            <span>{error}</span>
          </div>
        )}

        {doneMessage ? (
          <div className="stack-sm" style={{ paddingTop: 8 }}>
            <div className="banner banner-ok" role="status">
              <span>{doneMessage}</span>
            </div>
            <Link href="/console" className="btn-primary" style={{ width: "100%" }}>
              Sign in to Console
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="stack-sm" noValidate>
            <div className="field">
              <label htmlFor="reset-new-password" className="field-label">
                New password
              </label>
              <input
                id="reset-new-password"
                className="input"
                type="password"
                autoComplete="new-password"
                placeholder={`Minimum ${MIN_PASSWORD_LENGTH} characters`}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="reset-confirm-password" className="field-label">
                Confirm new password
              </label>
              <input
                id="reset-confirm-password"
                className="input"
                type="password"
                autoComplete="new-password"
                placeholder="Repeat new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn-primary"
              style={{ marginTop: 6, width: "100%" }}
              disabled={submitting}
            >
              {submitting ? "Updating password..." : "Update password"}
            </button>

            <Link
              href="/console"
              className="btn-secondary"
              style={{ width: "100%" }}
            >
              Back to sign in
            </Link>
          </form>
        )}
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="container centered-page">
          <div className="centered-card">
            <p className="eyebrow">Password Reset</p>
            <h1 className="panel-title" style={{ fontSize: 28 }}>
              Loading form
            </h1>
            <p className="panel-desc" style={{ fontSize: 15 }}>
              Preparing password reset...
            </p>
          </div>
        </div>
      }
    >
      <ResetPasswordInner />
    </Suspense>
  );
}
