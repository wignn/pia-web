"use client";

import { IconBrandGithub, IconBrandGoogle } from "@tabler/icons-react";
import { type FormEvent, useState } from "react";
import {
  MIN_PASSWORD_LENGTH,
  getOAuthUrl,
  login,
  register,
} from "@/lib/controlPlane";
import { DOCS_URL } from "@/lib/site";

interface AuthPanelProps {
  initialMode?: "login" | "register";
  connectionError?: string | null;
  onRetryConnection?: () => void;
  onAuthenticated: () => Promise<void>;
}

export function AuthPanel({
  initialMode = "login",
  connectionError = null,
  onRetryConnection,
  onAuthenticated,
}: AuthPanelProps) {
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<"google" | "github" | null>(
    null,
  );

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }
    if (mode === "register" && !name.trim()) {
      setError("Enter your full name or workspace owner name.");
      return;
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(
        `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
      );
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      if (mode === "login") {
        await login(trimmedEmail, password);
      } else {
        await register(trimmedEmail, name.trim(), password);
      }
      await onAuthenticated();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Authentication failed.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleOAuth(provider: "google" | "github") {
    setError(null);
    setOauthLoading(provider);
    try {
      const res = await getOAuthUrl(provider);
      if (res?.url) {
        window.location.href = res.url;
        return;
      }
      setError(
        res?.error ||
          `${provider === "google" ? "Google" : "GitHub"} sign-in is not configured on this control plane.`,
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `${provider === "google" ? "Google" : "GitHub"} sign-in is currently unavailable.`,
      );
    } finally {
      setOauthLoading(null);
    }
  }

  return (
    <div className="container console-shell">
      {connectionError && (
        <div
          className="banner banner-warn"
          role="status"
          style={{ marginBottom: 28 }}
        >
          <span>{connectionError}</span>
          {onRetryConnection && (
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={onRetryConnection}
            >
              Retry
            </button>
          )}
        </div>
      )}

      <div className="auth-grid">
        <div className="auth-intro">
          <p className="context-kicker">PIA Developer Console</p>
          <h1 className="auth-title">
            Manage credentials, quotas, and access tiers
          </h1>
          <p className="hero-lead">
            Sign in to your PIA Engine workspace to create scoped API keys,
            review daily consumption, and request higher plan allocations.
          </p>

          <ul className="auth-benefits">
            <li>
              Up to 10 active personal API keys with explicit customer scopes
              and optional WebSocket caps.
            </li>
            <li>
              Real-time daily request counters paired with 14, 30, and 90 day
              usage history.
            </li>
            <li>
              Transparent plan change requests reviewed directly by Orpia Labs
              administrators.
            </li>
          </ul>

          <div style={{ paddingTop: 8 }}>
            <a
              href={DOCS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-link"
            >
              Browse API reference before signing in
            </a>
          </div>
        </div>

        <div className="glass-card auth-card">
          <span className="luminous-rule" aria-hidden="true" />
          <div
            className="mode-switch"
            role="group"
            aria-label="Authentication mode"
          >
            <button
              type="button"
              className="mode-btn"
              aria-pressed={mode === "login"}
              onClick={() => {
                setMode("login");
                setError(null);
              }}
            >
              Sign in
            </button>
            <button
              type="button"
              className="mode-btn"
              aria-pressed={mode === "register"}
              onClick={() => {
                setMode("register");
                setError(null);
              }}
            >
              Create account
            </button>
          </div>

          {error && (
            <div className="banner banner-err" role="alert">
              <span>{error}</span>
            </div>
          )}

          <div className="oauth-grid">
            <button
              type="button"
              className="btn-secondary"
              disabled={oauthLoading !== null || submitting}
              onClick={() => handleOAuth("google")}
            >
              <IconBrandGoogle size={17} stroke={1.7} aria-hidden="true" />
              <span>
                {oauthLoading === "google" ? "Connecting..." : "Google"}
              </span>
            </button>
            <button
              type="button"
              className="btn-secondary"
              disabled={oauthLoading !== null || submitting}
              onClick={() => handleOAuth("github")}
            >
              <IconBrandGithub size={17} stroke={1.7} aria-hidden="true" />
              <span>
                {oauthLoading === "github" ? "Connecting..." : "GitHub"}
              </span>
            </button>
          </div>

          <div className="divider-label">or continue with email</div>

          <form onSubmit={handleSubmit} className="stack-sm" noValidate>
            {mode === "register" && (
              <div className="field">
                <label htmlFor="auth-name" className="field-label">
                  Name
                </label>
                <input
                  id="auth-name"
                  className="input"
                  type="text"
                  autoComplete="name"
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="field">
              <label htmlFor="auth-email" className="field-label">
                Email
              </label>
              <input
                id="auth-email"
                className="input"
                type="email"
                autoComplete="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="auth-password" className="field-label">
                Password
              </label>
              <input
                id="auth-password"
                className="input"
                type="password"
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                placeholder={`Minimum ${MIN_PASSWORD_LENGTH} characters`}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn-primary"
              style={{ marginTop: 6, width: "100%" }}
              disabled={submitting || oauthLoading !== null}
            >
              {submitting
                ? mode === "login"
                  ? "Signing in..."
                  : "Creating account..."
                : mode === "login"
                  ? "Sign in"
                  : "Create account"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
