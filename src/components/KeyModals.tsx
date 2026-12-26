"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { IconAlertTriangle, IconX } from "@tabler/icons-react";
import { type FormEvent, useEffect, useState } from "react";
import {
  AVAILABLE_SCOPES,
  type ApiKeyInfo,
  DEFAULT_KEY_SCOPES,
  MAX_KEY_LABEL_LENGTH,
  MAX_WS_CONNECTIONS,
  MIN_WS_CONNECTIONS,
  type PlanInfo,
  formatCompactNumber,
  formatIdrPrice,
  validateKeyLabel,
  validateWsOverride,
} from "@/lib/controlPlane";
import { CopyButton } from "./CopyButton";

interface CreateKeyModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (label: string, permissions: string[]) => Promise<void>;
}

export function CreateKeyModal({
  open,
  onOpenChange,
  onCreate,
}: CreateKeyModalProps) {
  const [label, setLabel] = useState("");
  const [scopes, setScopes] = useState<string[]>([...DEFAULT_KEY_SCOPES]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setLabel("");
      setScopes([...DEFAULT_KEY_SCOPES]);
      setError(null);
      setSubmitting(false);
    }
  }, [open]);

  function toggleScope(scopeId: string) {
    setScopes((prev) =>
      prev.includes(scopeId)
        ? prev.filter((item) => item !== scopeId)
        : [...prev, scopeId],
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const labelError = validateKeyLabel(label);
    if (labelError) {
      setError(labelError);
      return;
    }
    if (scopes.length === 0) {
      setError("Select at least one permission scope.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onCreate(label.trim(), scopes);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not create API key.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content className="dialog-content">
          <div className="dialog-head">
            <div>
              <Dialog.Title className="dialog-title">
                Create API key
              </Dialog.Title>
              <Dialog.Description className="dialog-desc">
                Assign a descriptive label and restrict access to only the
                scopes this credential requires.
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                className="dialog-close"
                aria-label="Close create key dialog"
              >
                <IconX size={16} stroke={1.8} aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>

          <form onSubmit={handleSubmit} className="stack-md">
            {error && (
              <div className="banner banner-err" role="alert">
                <span>{error}</span>
              </div>
            )}

            <div className="field">
              <label htmlFor="create-key-label" className="field-label">
                Key label
              </label>
              <input
                id="create-key-label"
                className="input"
                type="text"
                maxLength={MAX_KEY_LABEL_LENGTH}
                placeholder="e.g. Production quotes worker"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                required
              />
              <span className="field-hint">
                Maximum {MAX_KEY_LABEL_LENGTH} characters.
              </span>
            </div>

            <fieldset
              style={{ border: "none", padding: 0, margin: 0 }}
              className="stack-sm"
            >
              <legend className="field-label" style={{ marginBottom: 4 }}>
                Permission scopes
              </legend>
              <div className="scope-checkbox-list">
                {AVAILABLE_SCOPES.map((scope) => {
                  const checked = scopes.includes(scope.id);
                  return (
                    <label key={scope.id} className="scope-option">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleScope(scope.id)}
                      />
                      <span>
                        <span className="scope-option-title">
                          <span>{scope.label}</span>
                          <span className="scope-chip">{scope.id}</span>
                        </span>
                        <span className="scope-option-desc">
                          {scope.description}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="dialog-actions">
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={submitting}
                >
                  Cancel
                </button>
              </Dialog.Close>
              <button
                type="submit"
                className="btn-primary"
                disabled={submitting}
              >
                {submitting ? "Creating..." : "Create key"}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

interface RevealKeyModalProps {
  apiKey: string | null;
  label: string;
  onClose: () => void;
}

export function RevealKeyModal({
  apiKey,
  label,
  onClose,
}: RevealKeyModalProps) {
  return (
    <Dialog.Root
      open={Boolean(apiKey)}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content className="dialog-content">
          <div className="dialog-head">
            <div>
              <Dialog.Title className="dialog-title">
                Save your API key
              </Dialog.Title>
              <Dialog.Description className="dialog-desc">
                Credential created for <strong>{label}</strong>. Copy it now and
                store it securely in your secret manager.
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                className="dialog-close"
                aria-label="Close reveal key dialog"
              >
                <IconX size={16} stroke={1.8} aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>

          <div className="banner banner-warn" role="status">
            <span style={{ display: "inline-flex", gap: 8, alignItems: "flex-start" }}>
              <IconAlertTriangle
                size={17}
                stroke={1.8}
                aria-hidden="true"
                style={{ flexShrink: 0, marginTop: 2 }}
              />
              <span>
                For security reasons, this full API key is only shown once. After
                closing this window, it cannot be recovered.
              </span>
            </span>
          </div>

          {apiKey && (
            <div className="secret-box">
              <code className="secret-value">{apiKey}</code>
              <CopyButton text={apiKey} label="Copy key" copiedLabel="Copied" />
            </div>
          )}

          <div className="dialog-actions">
            <button type="button" className="btn-primary" onClick={onClose}>
              I have saved this key
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

interface EditKeyModalProps {
  keyInfo: ApiKeyInfo | null;
  onClose: () => void;
  onSave: (
    id: string,
    label: string,
    maxWsConnections: number | null,
  ) => Promise<void>;
}

export function EditKeyModal({ keyInfo, onClose, onSave }: EditKeyModalProps) {
  const [label, setLabel] = useState("");
  const [wsInput, setWsInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (keyInfo) {
      setLabel(keyInfo.label);
      setWsInput(
        typeof keyInfo.max_ws_connections === "number"
          ? String(keyInfo.max_ws_connections)
          : "",
      );
      setError(null);
      setSaving(false);
    }
  }, [keyInfo]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!keyInfo) return;

    const labelError = validateKeyLabel(label);
    if (labelError) {
      setError(labelError);
      return;
    }

    const wsCheck = validateWsOverride(wsInput);
    if (wsCheck.error) {
      setError(wsCheck.error);
      return;
    }

    setError(null);
    setSaving(true);
    try {
      await onSave(keyInfo.id, label.trim(), wsCheck.value);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update API key.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog.Root
      open={Boolean(keyInfo)}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content className="dialog-content">
          <div className="dialog-head">
            <div>
              <Dialog.Title className="dialog-title">Edit API key</Dialog.Title>
              <Dialog.Description className="dialog-desc">
                Update settings for{" "}
                <span className="mono">{keyInfo?.key_prefix}</span>.
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                className="dialog-close"
                aria-label="Close edit key dialog"
              >
                <IconX size={16} stroke={1.8} aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>

          <form onSubmit={handleSubmit} className="stack-md">
            {error && (
              <div className="banner banner-err" role="alert">
                <span>{error}</span>
              </div>
            )}

            <div className="field">
              <label htmlFor="edit-key-label" className="field-label">
                Key label
              </label>
              <input
                id="edit-key-label"
                className="input"
                type="text"
                maxLength={MAX_KEY_LABEL_LENGTH}
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="edit-key-ws" className="field-label">
                Max WebSocket connections (optional)
              </label>
              <input
                id="edit-key-ws"
                className="input mono"
                type="text"
                inputMode="numeric"
                placeholder="Inherit plan default"
                value={wsInput}
                onChange={(e) => setWsInput(e.target.value)}
              />
              <span className="field-hint">
                Leave blank to inherit your plan limit, or set a cap from{" "}
                {MIN_WS_CONNECTIONS} to {MAX_WS_CONNECTIONS}.
              </span>
            </div>

            <div className="dialog-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={onClose}
                disabled={saving}
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

interface RevokeKeyModalProps {
  keyInfo: ApiKeyInfo | null;
  onClose: () => void;
  onConfirm: (id: string) => Promise<void>;
}

export function RevokeKeyModal({
  keyInfo,
  onClose,
  onConfirm,
}: RevokeKeyModalProps) {
  const [error, setError] = useState<string | null>(null);
  const [revoking, setRevoking] = useState(false);

  useEffect(() => {
    if (keyInfo) {
      setError(null);
      setRevoking(false);
    }
  }, [keyInfo]);

  async function handleConfirm() {
    if (!keyInfo) return;
    setError(null);
    setRevoking(true);
    try {
      await onConfirm(keyInfo.id);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not revoke API key.",
      );
    } finally {
      setRevoking(false);
    }
  }

  return (
    <Dialog.Root
      open={Boolean(keyInfo)}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content className="dialog-content">
          <div className="dialog-head">
            <div>
              <Dialog.Title className="dialog-title">
                Revoke API key
              </Dialog.Title>
              <Dialog.Description className="dialog-desc">
                Any service authenticating with{" "}
                <strong className="mono">{keyInfo?.key_prefix}</strong> (
                {keyInfo?.label}) will immediately lose access.
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                className="dialog-close"
                aria-label="Close revoke key dialog"
              >
                <IconX size={16} stroke={1.8} aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>

          {error && (
            <div className="banner banner-err" role="alert">
              <span>{error}</span>
            </div>
          )}

          <div className="dialog-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
              disabled={revoking}
            >
              Keep key
            </button>
            <button
              type="button"
              className="btn-danger"
              onClick={handleConfirm}
              disabled={revoking}
            >
              {revoking ? "Revoking..." : "Revoke permanently"}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

interface RequestPlanModalProps {
  plan: PlanInfo | null;
  currentPlan: string;
  onClose: () => void;
  onSubmit: (planId: string) => Promise<void>;
}

export function RequestPlanModal({
  plan,
  currentPlan,
  onClose,
  onSubmit,
}: RequestPlanModalProps) {
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (plan) {
      setError(null);
      setSubmitting(false);
    }
  }, [plan]);

  async function handleSubmit() {
    if (!plan) return;
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit(plan.id);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not submit plan change request.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog.Root
      open={Boolean(plan)}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content className="dialog-content">
          <div className="dialog-head">
            <div>
              <Dialog.Title className="dialog-title">
                Request {plan?.name} plan
              </Dialog.Title>
              <Dialog.Description className="dialog-desc">
                Switch request from <strong>{currentPlan}</strong> to{" "}
                <strong>{plan?.name}</strong> ({plan ? formatIdrPrice(plan) : ""}).
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                className="dialog-close"
                aria-label="Close plan request dialog"
              >
                <IconX size={16} stroke={1.8} aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>

          {plan && (
            <dl className="plan-spec-list">
              <div className="plan-spec-row">
                <dt>Daily requests</dt>
                <dd>{formatCompactNumber(plan.requests_per_day)}</dd>
              </div>
              <div className="plan-spec-row">
                <dt>WebSocket streams</dt>
                <dd>{formatCompactNumber(plan.ws_connections)}</dd>
              </div>
              <div className="plan-spec-row">
                <dt>Burst rate / min</dt>
                <dd>{formatCompactNumber(plan.rate_limit_per_min)}</dd>
              </div>
              <div className="plan-spec-row">
                <dt>News history</dt>
                <dd>
                  {plan.news_history_days}{" "}
                  {plan.news_history_days === 1 ? "day" : "days"}
                </dd>
              </div>
            </dl>
          )}

          <p className="field-hint" style={{ margin: 0 }}>
            Submitting creates a pending request reviewed by an Orpia Labs
            administrator. No automated card charge occurs here.
          </p>

          {error && (
            <div className="banner banner-err" role="alert">
              <span>{error}</span>
            </div>
          )}

          <div className="dialog-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={handleSubmit}
              disabled={submitting}
            >
              {submitting ? "Submitting..." : "Submit request"}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
