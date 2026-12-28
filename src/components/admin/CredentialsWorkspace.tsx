"use client";

import {
  IconAlertTriangle,
  IconCheck,
  IconFileText,
  IconLock,
  IconRefresh,
  IconShieldCheck,
  IconUpload,
} from "@tabler/icons-react";
import { clsx } from "clsx";
import { type DragEvent, type FormEvent, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Label, Textarea } from "@/components/ui/Input";
import {
  MAX_SUBSCRIPTION_BYTES,
  validateSubscriptionCsvClient,
} from "@/lib/adminIngestion";
import styles from "./admin-dashboard.module.css";

interface CredentialsWorkspaceProps {
  uploadConfigured: boolean;
  busy: boolean;
  onUpload: (payload: { content: string; filename: string }) => Promise<boolean>;
}

export function CredentialsWorkspace({
  uploadConfigured,
  busy,
  onUpload,
}: CredentialsWorkspaceProps) {
  const [content, setContent] = useState("");
  const [filename, setFilename] = useState("subscribe_upload.txt");
  const [dragging, setDragging] = useState(false);

  const check = content.length > 0 ? validateSubscriptionCsvClient(content) : null;

  async function readFile(file: File | undefined) {
    if (!file) return;
    setFilename(file.name);
    const text = await file.text();
    setContent(text);
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    void readFile(file);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const validation = validateSubscriptionCsvClient(content);
    if (!validation.ok) return;
    const ok = await onUpload({ content, filename });
    if (ok) {
      setContent("");
      setFilename("subscribe_upload.txt");
    }
  }

  return (
    <>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>IDX Credentials</h1>
          <p className={styles.pageDesc}>
            Rotate the IDX realtime subscription payload atomically. Files are
            validated structurally on the server and never echoed back to the UI.
          </p>
        </div>
        <Badge variant={uploadConfigured ? "ok" : "warn"}>
          {uploadConfigured ? (
            <IconShieldCheck size={13} stroke={1.9} aria-hidden="true" />
          ) : (
            <IconAlertTriangle size={13} stroke={1.9} aria-hidden="true" />
          )}
          {uploadConfigured ? "Upload directory ready" : "Not configured on server"}
        </Badge>
      </div>

      {!uploadConfigured && (
        <div role="status" className={`${styles.banner} ${styles.bannerWarn}`}>
          <span>
            Set IDX_SUBSCRIPTION_DIR on world-control-plane with a writable bind
            mount to enable direct rotation from this page.
          </span>
        </div>
      )}

      <div className={styles.splitGrid}>
        <form className={styles.panelCard} onSubmit={handleSubmit}>
          <label
            htmlFor="sub-file-picker"
            className={clsx(styles.dropzone, dragging && styles.dropzoneActive)}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
          >
            <IconFileText size={20} stroke={1.7} aria-hidden="true" />
            <span>
              Drop a local <strong>.txt</strong> subscription file here, or click
              to browse
            </span>
            <span className={styles.fieldHint}>Selected: {filename}</span>
            <input
              id="sub-file-picker"
              type="file"
              accept=".txt,text/plain"
              className="sr-only"
              onChange={(e) => void readFile(e.target.files?.[0])}
            />
          </label>

          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8,
                marginBottom: 6,
              }}
            >
              <Label htmlFor="sub-payload" style={{ marginBottom: 0 }}>
                Subscription CSV bytes
              </Label>
              <span className={styles.monoCell} style={{ color: "var(--ink-muted)" }}>
                {new TextEncoder().encode(content).length.toLocaleString()} /{" "}
                {MAX_SUBSCRIPTION_BYTES.toLocaleString()} bytes
              </span>
            </div>
            <Textarea
              id="sub-payload"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="10,7,..."
              aria-invalid={Boolean(check && !check.ok)}
              required
            />
            {check && !check.ok && (
              <p role="alert" className={styles.fieldError}>
                {check.error}
              </p>
            )}
            {check && check.ok && (
              <p className={styles.fieldHint} style={{ color: "var(--status-ok-ink)" }}>
                Client check passed ({check.decodedBytes.toLocaleString()} byte tokens).
                Server will verify Protobuf field structure.
              </p>
            )}
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            {content && (
              <Button
                variant="ghost"
                onClick={() => {
                  setContent("");
                  setFilename("subscribe_upload.txt");
                }}
              >
                Clear
              </Button>
            )}
            <Button
              type="submit"
              variant="primary"
              disabled={busy || !check?.ok}
            >
              <IconUpload size={15} stroke={1.8} aria-hidden="true" />
              {busy ? "Uploading..." : "Validate and upload"}
            </Button>
          </div>
        </form>

        <aside className={styles.panelCard} aria-label="Security guarantees">
          <h2 className={styles.feedTitle}>Rotation safeguards</h2>
          <ul className={styles.checkList}>
            <li>
              <IconCheck size={16} stroke={2} aria-hidden="true" />
              <span>
                Accepts only comma-separated decimal bytes under 64 KiB and checks
                required field framing before writing.
              </span>
            </li>
            <li>
              <IconLock size={16} stroke={1.9} aria-hidden="true" />
              <span>
                Written atomically via temp file rename with 0600 permissions so
                partial files are never read by the worker.
              </span>
            </li>
            <li>
              <IconShieldCheck size={16} stroke={1.9} aria-hidden="true" />
              <span>
                Raw payload contents are never logged, stored in Postgres audit
                diffs, or returned by the API.
              </span>
            </li>
            <li>
              <IconRefresh size={16} stroke={1.9} aria-hidden="true" />
              <span>
                Audit log records only saved filename, byte length, and reload
                nonce. The IDX worker reloads automatically within 30 seconds.
              </span>
            </li>
          </ul>
        </aside>
      </div>
    </>
  );
}
