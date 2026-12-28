"use client";

import { IconEye, IconEyeOff, IconKey, IconShieldLock } from "@tabler/icons-react";
import Link from "next/link";
import { type FormEvent, useState } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/Button";
import { Input, Label } from "@/components/ui/Input";
import styles from "./admin-dashboard.module.css";

interface AdminAuthGateProps {
  busy: boolean;
  error: string | null;
  onSignIn: (adminKey: string) => Promise<void>;
}

export function AdminAuthGate({ busy, error, onSignIn }: AdminAuthGateProps) {
  const [adminKey, setAdminKey] = useState("");
  const [showKey, setShowKey] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!adminKey.trim()) return;
    await onSignIn(adminKey);
  }

  return (
    <div className={styles.authPage}>
      <header className={styles.authTopbar}>
        <Link href="/" className={styles.brandMarkLink}>
          <span className={styles.brandBadge}>
            <img
              src="/brand/orpia-labs-mark-transparent-dark.svg"
              alt=""
              width={18}
              height={18}
              className="theme-light-only"
            />
            <img
              src="/brand/orpia-labs-mark-transparent-light.svg"
              alt=""
              width={18}
              height={18}
              className="theme-dark-only"
            />
          </span>
          <span className={styles.brandText}>
            <span className={styles.brandTitle}>PIA Admin</span>
            <span className={styles.brandSub}>Orpia Labs</span>
          </span>
        </Link>
        <ThemeToggle />
      </header>

      <div className={styles.authCenter}>
        <section className={styles.authCard} aria-labelledby="admin-signin-title">
          <div>
            <h1 id="admin-signin-title" className={styles.pageTitle}>
              Ingestion Control Plane
            </h1>
            <p className={styles.pageDesc}>
              Authenticate with the server administrator key to supervise feeds,
              manage symbol routing, and rotate credentials.
            </p>
          </div>

          <form className={styles.formStack} onSubmit={handleSubmit}>
            <div>
              <Label htmlFor="admin-key-input">Administrator API key</Label>
              <div className={styles.passwordWrap}>
                <Input
                  id="admin-key-input"
                  type={showKey ? "text" : "password"}
                  className={styles.passwordInput}
                  value={adminKey}
                  onChange={(e) => setAdminKey(e.target.value)}
                  autoComplete="current-password"
                  placeholder="Enter server ADMIN_API_KEY"
                  aria-invalid={Boolean(error)}
                  required
                />
                <button
                  type="button"
                  className={styles.passwordToggle}
                  onClick={() => setShowKey((prev) => !prev)}
                  aria-label={showKey ? "Hide API key" : "Show API key"}
                >
                  {showKey ? (
                    <IconEyeOff size={16} stroke={1.8} aria-hidden="true" />
                  ) : (
                    <IconEye size={16} stroke={1.8} aria-hidden="true" />
                  )}
                </button>
              </div>
              <p className={styles.fieldHint}>
                Verified against the control plane and stored strictly in an
                HttpOnly cookie on the server.
              </p>
            </div>

            {error && (
              <div role="alert" className={`${styles.banner} ${styles.bannerErr}`}>
                {error}
              </div>
            )}

            <Button type="submit" variant="primary" disabled={busy}>
              <IconKey size={16} stroke={1.8} aria-hidden="true" />
              {busy ? "Verifying key..." : "Open operations console"}
            </Button>
          </form>

          <div className={styles.banner}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <IconShieldLock size={15} stroke={1.8} aria-hidden="true" />
              Never stored in browser localStorage or URL history.
            </span>
          </div>

          <div className={styles.authFootLinks}>
            <Link href="/">Back to PIA</Link>
            <Link href="/console">Developer Console</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
