"use client";

import * as Tabs from "@radix-ui/react-tabs";
import { IconLogout, IconPlus, IconRefresh } from "@tabler/icons-react";
import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, useCallback, useEffect, useState } from "react";
import {
  type ApiKeyInfo,
  ControlPlaneError,
  FALLBACK_PLANS,
  MAX_ACTIVE_KEYS,
  type MeResponse,
  type PendingPlanRequestResponse,
  type PlanInfo,
  type UsageHistoryPoint,
  type UsageSummary,
  changePassword,
  computeUsagePercent,
  createKey,
  formatCompactNumber,
  formatIdrPrice,
  formatShortDate,
  getMe,
  getPendingPlanRequest,
  getUsage,
  getUsageHistory,
  listKeys,
  listPlans,
  logout,
  requestPlanChange,
  resendVerification,
  revokeKey,
  updateKey,
  updateProfile,
  validatePasswordChange,
} from "@/lib/controlPlane";
import { CONTACT_EMAIL, DOCS_URL, ORPIA_URL, SUPPORT_EMAIL } from "@/lib/site";
import { AuthPanel } from "./AuthPanel";
import {
  CreateKeyModal,
  EditKeyModal,
  RequestPlanModal,
  RevealKeyModal,
  RevokeKeyModal,
} from "./KeyModals";
import { UsageChart } from "./UsageChart";

type ConsoleTab = "overview" | "keys" | "usage" | "plans" | "settings";

const VALID_TABS: ConsoleTab[] = [
  "overview",
  "keys",
  "usage",
  "plans",
  "settings",
];

function parseTab(value: string | null): ConsoleTab {
  if (value && VALID_TABS.includes(value as ConsoleTab)) {
    return value as ConsoleTab;
  }
  return "overview";
}

export function ConsoleClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialTab = parseTab(searchParams.get("tab"));
  const initialMode =
    searchParams.get("mode") === "register" ? "register" : "login";
  const requestedPlanParam = searchParams.get("request");

  const [tab, setTab] = useState<ConsoleTab>(initialTab);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [me, setMe] = useState<MeResponse | null>(null);
  const [connectionError, setConnectionError] = useState<string | null>(null);

  const [keys, setKeys] = useState<ApiKeyInfo[]>([]);
  const [keysError, setKeysError] = useState<string | null>(null);

  const [usage, setUsage] = useState<UsageSummary | null>(null);
  const [usageError, setUsageError] = useState<string | null>(null);

  const [historyDays, setHistoryDays] = useState<14 | 30 | 90>(14);
  const [history, setHistory] = useState<UsageHistoryPoint[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);

  const [plans, setPlans] = useState<PlanInfo[]>(FALLBACK_PLANS);
  const [plansLive, setPlansLive] = useState(false);
  const [pendingRequest, setPendingRequest] =
    useState<PendingPlanRequestResponse>({
      has_pending: false,
      request: null,
    });
  const [feedback, setFeedback] = useState<{
    kind: "ok" | "err";
    text: string;
  } | null>(null);

  // Modals
  const [createOpen, setCreateOpen] = useState(false);
  const [revealedKey, setRevealedKey] = useState<{
    key: string;
    label: string;
  } | null>(null);
  const [editingKey, setEditingKey] = useState<ApiKeyInfo | null>(null);
  const [revokingKey, setRevokingKey] = useState<ApiKeyInfo | null>(null);
  const [requestingPlan, setRequestingPlan] = useState<PlanInfo | null>(null);

  // Settings form states
  const [profileName, setProfileName] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{
    kind: "ok" | "err";
    text: string;
  } | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{
    kind: "ok" | "err";
    text: string;
  } | null>(null);

  const [resendSending, setResendSending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setTimeout(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [resendCooldown]);

  useEffect(() => {
    setTab(parseTab(searchParams.get("tab")));
  }, [searchParams]);

  const loadWorkspaceData = useCallback(async (days: 14 | 30 | 90) => {
    setRefreshing(true);
    setHistoryLoading(true);
    const [keysRes, usageRes, historyRes, plansRes, pendingRes] =
      await Promise.allSettled([
        listKeys(),
        getUsage(),
        getUsageHistory(days),
        listPlans(),
        getPendingPlanRequest(),
      ]);

    if (keysRes.status === "fulfilled") {
      setKeys(keysRes.value.keys || []);
      setKeysError(null);
    } else {
      setKeysError(
        keysRes.reason instanceof Error
          ? keysRes.reason.message
          : "Could not load API keys from the control plane.",
      );
    }

    if (usageRes.status === "fulfilled") {
      setUsage(usageRes.value);
      setUsageError(null);
    } else {
      setUsageError(
        usageRes.reason instanceof Error
          ? usageRes.reason.message
          : "Could not load today's quota usage.",
      );
    }

    if (historyRes.status === "fulfilled") {
      setHistory(historyRes.value.history || []);
      setHistoryError(null);
    } else {
      setHistoryError(
        historyRes.reason instanceof Error
          ? historyRes.reason.message
          : "Could not load daily request history.",
      );
    }

    if (
      plansRes.status === "fulfilled" &&
      Array.isArray(plansRes.value.plans) &&
      plansRes.value.plans.length > 0
    ) {
      setPlans(plansRes.value.plans);
      setPlansLive(true);
    } else {
      setPlans(FALLBACK_PLANS);
      setPlansLive(false);
    }

    if (pendingRes.status === "fulfilled") {
      setPendingRequest(pendingRes.value);
    }

    setHistoryLoading(false);
    setRefreshing(false);
  }, []);

  const loadSession = useCallback(async () => {
    setLoading(true);
    setConnectionError(null);
    try {
      const profile = await getMe();
      setMe(profile);
      setProfileName(profile.user.name || "");
      await loadWorkspaceData(historyDays);
    } catch (err) {
      setMe(null);
      if (err instanceof ControlPlaneError && err.status === 401) {
        setConnectionError(null);
      } else {
        setConnectionError(
          err instanceof Error
            ? err.message
            : "Unable to connect to the PIA control plane right now.",
        );
      }
    } finally {
      setLoading(false);
    }
  }, [historyDays, loadWorkspaceData]);

  useEffect(() => {
    void loadSession();
    // Initial session fetch runs once on mount; history range switches fetch separately.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!me || !plansLive || !requestedPlanParam) return;
    const match = plans.find(
      (p) => p.id.toLowerCase() === requestedPlanParam.toLowerCase(),
    );
    if (match && match.id.toLowerCase() !== me.user.plan.toLowerCase()) {
      setRequestingPlan(match);
    }
  }, [me, plans, plansLive, requestedPlanParam]);

  function handleTabChange(next: string) {
    const parsed = parseTab(next);
    setTab(parsed);
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", parsed);
    params.delete("request");
    router.replace(`/console?${params.toString()}`, { scroll: false });
  }

  async function handleHistoryRangeChange(days: 14 | 30 | 90) {
    setHistoryDays(days);
    setHistoryLoading(true);
    setHistoryError(null);
    try {
      const res = await getUsageHistory(days);
      setHistory(res.history || []);
    } catch (err) {
      setHistoryError(
        err instanceof Error
          ? err.message
          : "Failed to load usage history.",
      );
    } finally {
      setHistoryLoading(false);
    }
  }

  async function handleCreateKey(label: string, permissions: string[]) {
    const res = await createKey(label, permissions);
    setCreateOpen(false);
    setRevealedKey({ key: res.api_key, label: res.key_info.label });
    const [keysRes, profileRes] = await Promise.allSettled([
      listKeys(),
      getMe(),
    ]);
    if (keysRes.status === "fulfilled") {
      setKeys(keysRes.value.keys || []);
      setKeysError(null);
    } else {
      setKeysError("Key created, but failed to refresh the list. Select Retry.");
    }
    if (profileRes.status === "fulfilled") setMe(profileRes.value);
    setFeedback({ kind: "ok", text: `Created API key "${res.key_info.label}".` });
  }

  async function handleUpdateKey(
    id: string,
    label: string,
    maxWsConnections: number | null,
  ) {
    await updateKey(id, { label, max_ws_connections: maxWsConnections });
    const keysRes = await listKeys();
    setKeys(keysRes.keys || []);
    setKeysError(null);
    setFeedback({ kind: "ok", text: `Updated API key "${label}".` });
  }

  async function handleRevokeKey(id: string) {
    await revokeKey(id);
    const [keysRes, profileRes] = await Promise.allSettled([
      listKeys(),
      getMe(),
    ]);
    if (keysRes.status === "fulfilled") {
      setKeys(keysRes.value.keys || []);
      setKeysError(null);
    } else {
      setKeysError("Key revoked, but failed to refresh the list. Select Retry.");
    }
    if (profileRes.status === "fulfilled") setMe(profileRes.value);
    setFeedback({ kind: "ok", text: "API key revoked permanently." });
  }

  async function handleRequestPlan(planId: string) {
    const res = await requestPlanChange(planId);
    if (res.error) {
      throw new Error(res.error);
    }
    const pendingRes = await getPendingPlanRequest();
    setPendingRequest(pendingRes);
    setFeedback({
      kind: "ok",
      text:
        res.message ||
        "Plan change request submitted for administrator review.",
    });
  }

  async function handleSaveProfile(e: FormEvent) {
    e.preventDefault();
    const trimmed = profileName.trim();
    if (!trimmed) {
      setProfileMsg({ kind: "err", text: "Display name cannot be empty." });
      return;
    }
    setProfileSaving(true);
    setProfileMsg(null);
    try {
      const res = await updateProfile(trimmed);
      setMe((prev) => (prev ? { ...prev, user: res.user } : prev));
      setProfileMsg({ kind: "ok", text: "Display name updated." });
    } catch (err) {
      setProfileMsg({
        kind: "err",
        text: err instanceof Error ? err.message : "Could not update profile.",
      });
    } finally {
      setProfileSaving(false);
    }
  }

  async function handleChangePassword(e: FormEvent) {
    e.preventDefault();
    const errText = validatePasswordChange(newPassword, confirmPassword);
    if (errText) {
      setPasswordMsg({ kind: "err", text: errText });
      return;
    }
    setPasswordSaving(true);
    setPasswordMsg(null);
    try {
      const res = await changePassword(newPassword, currentPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordMsg({
        kind: "ok",
        text: res.message || "Password updated successfully.",
      });
    } catch (err) {
      setPasswordMsg({
        kind: "err",
        text:
          err instanceof Error ? err.message : "Could not change password.",
      });
    } finally {
      setPasswordSaving(false);
    }
  }

  async function handleResendVerification() {
    setResendSending(true);
    try {
      const res = await resendVerification();
      setFeedback({
        kind: "ok",
        text:
          res.message ||
          "Verification email sent. Please check your inbox.",
      });
      if (res.status === "sent") {
        setResendCooldown(60);
      } else if (res.status === "already_verified") {
        await loadSession();
      }
    } catch (err) {
      setFeedback({
        kind: "err",
        text:
          err instanceof Error
            ? err.message
            : "Could not resend verification email right now.",
      });
    } finally {
      setResendSending(false);
    }
  }

  async function handleSignOut() {
    try {
      await logout();
    } catch {
      // Clear local session state even if network logout fails.
    }
    setMe(null);
    setKeys([]);
    setKeysError(null);
    setUsage(null);
    setUsageError(null);
    setHistory([]);
    setHistoryError(null);
    setFeedback(null);
  }

  if (loading) {
    return (
      <div className="container console-shell">
        <div className="panel-card stack-md" aria-busy="true">
          <p className="context-kicker">Loading Developer Console...</p>
          <div className="skeleton-block" style={{ width: "42%", height: 32 }} />
          <div className="skeleton-block" style={{ width: "70%" }} />
          <div className="usage-ledger-strip">
            <div className="skeleton-block" style={{ height: 76, borderRadius: 0 }} />
            <div className="skeleton-block" style={{ height: 76, borderRadius: 0 }} />
            <div className="skeleton-block" style={{ height: 76, borderRadius: 0 }} />
            <div className="skeleton-block" style={{ height: 76, borderRadius: 0 }} />
          </div>
        </div>
      </div>
    );
  }

  if (!me) {
    return (
      <AuthPanel
        initialMode={initialMode}
        connectionError={connectionError}
        onRetryConnection={loadSession}
        onAuthenticated={loadSession}
      />
    );
  }

  const activeKeysCount = keys.filter((k) => k.is_active).length;
  const dailyLimit =
    usage?.daily_limit ?? me.plan_limits?.requests_per_day ?? 100;
  const usedToday = usage?.today ?? 0;
  const remainingToday =
    usage?.remaining_today ?? Math.max(0, dailyLimit - usedToday);
  const usagePct = computeUsagePercent(usedToday, dailyLimit);
  const wsLimit = me.plan_limits?.ws_connections ?? 1;
  const rateLimitPerMin = me.plan_limits?.rate_limit_per_min ?? 10;
  const currentPlanLabel =
    plans.find((p) => p.id.toLowerCase() === me.user.plan.toLowerCase())?.name ||
    me.user.plan;

  return (
    <div className="container console-shell">
      <div className="workspace-head">
        <div>
          <p className="context-kicker">Workspace</p>
          <h1 className="workspace-title">
            {me.user.name || me.user.email}
          </h1>
          <div className="workspace-meta">
            <span>{me.user.email}</span>
            <span className="status-pill status-neutral">
              {currentPlanLabel} plan
            </span>
            <span className="mono">
              {keysError
                ? "Keys unavailable"
                : `${activeKeysCount} / ${MAX_ACTIVE_KEYS} active keys`}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn-secondary btn-sm"
            disabled={refreshing}
            onClick={() => void loadWorkspaceData(historyDays)}
          >
            <IconRefresh size={15} stroke={1.7} aria-hidden="true" />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={handleSignOut}
          >
            <IconLogout size={15} stroke={1.7} aria-hidden="true" />
            Sign out
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`banner ${feedback.kind === "ok" ? "banner-ok" : "banner-err"}`}
          role="status"
          style={{ marginBottom: 20 }}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            className="btn-ghost btn-sm"
            onClick={() => setFeedback(null)}
          >
            Dismiss
          </button>
        </div>
      )}

      {me.user.email_verified === false && (
        <div
          className="banner banner-warn"
          role="status"
          style={{ marginBottom: 20 }}
        >
          <span>
            Your email address is not verified yet. Check your inbox for the
            verification link.
          </span>
          <button
            type="button"
            className="btn-secondary btn-sm"
            disabled={resendSending || resendCooldown > 0}
            onClick={() => void handleResendVerification()}
          >
            {resendSending
              ? "Sending..."
              : resendCooldown > 0
                ? `Resend (${resendCooldown}s)`
                : "Resend email"}
          </button>
        </div>
      )}

      <Tabs.Root value={tab} onValueChange={handleTabChange}>
        <Tabs.List className="console-tabs-list" aria-label="Console sections">
          <Tabs.Trigger value="overview" className="console-tab-trigger">
            Overview
          </Tabs.Trigger>
          <Tabs.Trigger value="keys" className="console-tab-trigger">
            API Keys
          </Tabs.Trigger>
          <Tabs.Trigger value="usage" className="console-tab-trigger">
            Usage
          </Tabs.Trigger>
          <Tabs.Trigger value="plans" className="console-tab-trigger">
            Plans
          </Tabs.Trigger>
          <Tabs.Trigger value="settings" className="console-tab-trigger">
            Settings
          </Tabs.Trigger>
        </Tabs.List>

        <Tabs.Content value="overview" className="overview-grid">
          <section className="panel-card stack-md">
            <div className="panel-head" style={{ marginBottom: 0 }}>
              <div>
                <h2 className="panel-title">Daily quota utilization</h2>
                <p className="panel-desc">
                  Monitor consumption against your {currentPlanLabel} daily
                  allocation.
                </p>
              </div>
            </div>

            {usageError ? (
              <div className="banner banner-err" role="alert">
                <span>{usageError}</span>
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={() => void loadWorkspaceData(historyDays)}
                >
                  Retry
                </button>
              </div>
            ) : (
              <div>
                <div className="meter-meta">
                  <span>
                    {formatCompactNumber(usedToday)} used /{" "}
                    {formatCompactNumber(dailyLimit)} daily (
                    {formatCompactNumber(remainingToday)} remaining)
                  </span>
                  <span className="mono">{usagePct}%</span>
                </div>
                <div
                  className="meter-track"
                  role="progressbar"
                  aria-label="Daily quota usage"
                  aria-valuemin={0}
                  aria-valuemax={dailyLimit}
                  aria-valuenow={Math.min(usedToday, dailyLimit)}
                >
                  <div
                    className="meter-fill"
                    style={{ width: `${usagePct}%` }}
                  />
                </div>
              </div>
            )}

            {historyError ? (
              <div className="banner banner-err" role="alert">
                <span>{historyError}</span>
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={() => void handleHistoryRangeChange(historyDays)}
                >
                  Retry
                </button>
              </div>
            ) : historyLoading ? (
              <div
                className="empty-state"
                aria-busy="true"
                role="status"
              >
                <p style={{ margin: 0 }}>Loading 14-day request history...</p>
              </div>
            ) : (
              <UsageChart
                points={history.slice(0, 14)}
                days={14}
                heading="Daily API requests, last 14 days (UTC)"
              />
            )}
          </section>

          <aside
            className="panel-card stack-md"
            aria-label="Workspace readiness summary"
          >
            <div>
              <h2 className="panel-title">Workspace readiness</h2>
              <p className="panel-desc">
                Active limits and quick actions for this account.
              </p>
            </div>

            {keysError && (
              <div className="banner banner-err" role="alert">
                <span>{keysError}</span>
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={() => void loadWorkspaceData(historyDays)}
                >
                  Retry
                </button>
              </div>
            )}

            <dl className="plan-spec-list">
              <div className="plan-spec-row">
                <dt>Current tier</dt>
                <dd>{currentPlanLabel}</dd>
              </div>
              <div className="plan-spec-row">
                <dt>Active keys</dt>
                <dd>
                  {keysError
                    ? "Unavailable"
                    : `${activeKeysCount} / ${MAX_ACTIVE_KEYS}`}
                </dd>
              </div>
              <div className="plan-spec-row">
                <dt>WebSocket limit</dt>
                <dd>{formatCompactNumber(wsLimit)}</dd>
              </div>
              <div className="plan-spec-row">
                <dt>Burst rate / min</dt>
                <dd>{formatCompactNumber(rateLimitPerMin)}</dd>
              </div>
            </dl>

            <div className="stack-sm">
              <button
                type="button"
                className="btn-primary"
                disabled={
                  Boolean(keysError) || activeKeysCount >= MAX_ACTIVE_KEYS
                }
                onClick={() => {
                  handleTabChange("keys");
                  setCreateOpen(true);
                }}
              >
                <IconPlus size={15} stroke={1.8} aria-hidden="true" />
                Create API key
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => handleTabChange("plans")}
              >
                Manage plan allocation
              </button>
              <a
                href={DOCS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost"
              >
                Read API docs
              </a>
            </div>
          </aside>
        </Tabs.Content>

        <Tabs.Content value="keys" className="stack-md">
          <section className="panel-card stack-md">
            <div className="panel-head" style={{ marginBottom: 0 }}>
              <div>
                <h2 className="panel-title">Personal API keys</h2>
                <p className="panel-desc">
                  Active credentials:{" "}
                  {keysError
                    ? "unavailable"
                    : `${activeKeysCount} of ${MAX_ACTIVE_KEYS} maximum allowed per workspace.`}
                </p>
              </div>
              <button
                type="button"
                className="btn-primary btn-sm"
                disabled={
                  Boolean(keysError) || activeKeysCount >= MAX_ACTIVE_KEYS
                }
                onClick={() => setCreateOpen(true)}
              >
                <IconPlus size={15} stroke={1.8} aria-hidden="true" />
                Create API key
              </button>
            </div>

            {keysError ? (
              <div className="banner banner-err" role="alert">
                <span>{keysError}</span>
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={() => void loadWorkspaceData(historyDays)}
                >
                  Retry
                </button>
              </div>
            ) : (
              <>
                {activeKeysCount >= MAX_ACTIVE_KEYS && (
                  <div className="banner banner-warn" role="status">
                    <span>
                      You have reached the maximum of {MAX_ACTIVE_KEYS} active
                      API keys. Revoke an unused key to issue a new credential.
                    </span>
                  </div>
                )}

                {keys.length === 0 ? (
                  <div className="empty-state">
                    <p style={{ margin: 0 }}>
                      No API keys yet. Create your first scoped key to start
                      calling the PIA Engine API.
                    </p>
                    <button
                      type="button"
                      className="btn-primary btn-sm"
                      onClick={() => setCreateOpen(true)}
                    >
                      Create API key
                    </button>
                  </div>
                ) : (
                  <div className="table-scroll">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Label &amp; Prefix</th>
                          <th>Scopes</th>
                          <th>WS Cap</th>
                          <th>Last Used</th>
                          <th>Status</th>
                          <th style={{ textAlign: "right" }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {keys.map((keyItem) => (
                          <tr key={keyItem.id}>
                            <td>
                              <div className="key-name">{keyItem.label}</div>
                              <div className="key-prefix">
                                {keyItem.key_prefix}
                              </div>
                              <div
                                className="field-hint"
                                style={{ marginTop: 2 }}
                              >
                                Created {formatShortDate(keyItem.created_at)}
                              </div>
                            </td>
                            <td>
                              <div className="scope-list">
                                {keyItem.permissions &&
                                keyItem.permissions.length > 0 ? (
                                  keyItem.permissions.map((scope) => (
                                    <span key={scope} className="scope-chip">
                                      {scope}
                                    </span>
                                  ))
                                ) : (
                                  <span className="field-hint">Default</span>
                                )}
                              </div>
                            </td>
                            <td className="mono">
                              {typeof keyItem.max_ws_connections === "number"
                                ? keyItem.max_ws_connections
                                : "Plan default"}
                            </td>
                            <td style={{ whiteSpace: "nowrap" }}>
                              {formatShortDate(keyItem.last_used_at)}
                            </td>
                            <td>
                              <span
                                className={`status-pill ${keyItem.is_active ? "status-ok" : "status-neutral"}`}
                              >
                                {keyItem.is_active ? "Active" : "Revoked"}
                              </span>
                            </td>
                            <td>
                              {keyItem.is_active && (
                                <div className="row-actions">
                                  <button
                                    type="button"
                                    className="btn-secondary btn-sm"
                                    onClick={() => setEditingKey(keyItem)}
                                  >
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    className="btn-danger btn-sm"
                                    onClick={() => setRevokingKey(keyItem)}
                                  >
                                    Revoke
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </section>
        </Tabs.Content>

        <Tabs.Content value="usage" className="stack-lg">
          {usageError ? (
            <div className="banner banner-err" role="alert">
              <span>{usageError}</span>
              <button
                type="button"
                className="btn-secondary btn-sm"
                onClick={() => void loadWorkspaceData(historyDays)}
              >
                Retry
              </button>
            </div>
          ) : (
            <div
              className="usage-ledger-strip"
              role="region"
              aria-label="Request usage totals"
            >
              <div className="usage-ledger-cell">
                <span className="kpi-label">Today</span>
                <span className="kpi-value tabular">
                  {formatCompactNumber(usage?.today ?? 0)}
                </span>
              </div>
              <div className="usage-ledger-cell">
                <span className="kpi-label">Last 7 days</span>
                <span className="kpi-value tabular">
                  {formatCompactNumber(usage?.this_week ?? 0)}
                </span>
              </div>
              <div className="usage-ledger-cell">
                <span className="kpi-label">Last 30 days</span>
                <span className="kpi-value tabular">
                  {formatCompactNumber(usage?.this_month ?? 0)}
                </span>
              </div>
              <div className="usage-ledger-cell">
                <span className="kpi-label">Remaining today</span>
                <span className="kpi-value tabular">
                  {formatCompactNumber(usage?.remaining_today ?? 0)}
                </span>
              </div>
            </div>
          )}

          <section className="panel-card stack-md">
            <div className="panel-head" style={{ marginBottom: 0 }}>
              <div>
                <h2 className="panel-title">Request history</h2>
                <p className="panel-desc">
                  Inspect daily volume spikes and reconcile quota consumption
                  by date (UTC).
                </p>
              </div>
              <div
                className="range-group"
                role="group"
                aria-label="History date range"
              >
                {([14, 30, 90] as const).map((daysOption) => (
                  <button
                    key={daysOption}
                    type="button"
                    className="range-btn"
                    aria-pressed={historyDays === daysOption}
                    disabled={historyLoading}
                    onClick={() => void handleHistoryRangeChange(daysOption)}
                  >
                    {daysOption}d
                  </button>
                ))}
              </div>
            </div>

            {historyError ? (
              <div className="banner banner-err" role="alert">
                <span>{historyError}</span>
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={() => void handleHistoryRangeChange(historyDays)}
                >
                  Retry
                </button>
              </div>
            ) : historyLoading ? (
              <div className="empty-state" aria-busy="true" role="status">
                <p style={{ margin: 0 }}>
                  Loading {historyDays}-day request history...
                </p>
              </div>
            ) : (
              <>
                <UsageChart
                  points={history}
                  days={historyDays}
                  heading={`Daily API requests, last ${historyDays} days (UTC)`}
                />

                {history.length > 0 && (
                  <div className="table-scroll">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Date (UTC)</th>
                          <th style={{ textAlign: "right" }}>Requests</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[...history]
                          .sort((a, b) => b.day.localeCompare(a.day))
                          .slice(0, 30)
                          .map((row) => (
                            <tr key={row.day}>
                              <td className="mono">{row.day}</td>
                              <td
                                className="mono"
                                style={{ textAlign: "right" }}
                              >
                                {formatCompactNumber(row.count)}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </section>
        </Tabs.Content>

        <Tabs.Content value="plans" className="stack-md">
          {pendingRequest.has_pending && pendingRequest.request && (
            <div className="banner banner-info" role="status">
              <span>
                <strong>Pending plan request:</strong>{" "}
                {pendingRequest.request.current_plan} to{" "}
                <strong>{pendingRequest.request.requested_plan}</strong>{" "}
                (status: {pendingRequest.request.status}, submitted{" "}
                {formatShortDate(pendingRequest.request.created_at)}).
              </span>
            </div>
          )}

          {!plansLive && (
            <div className="banner banner-warn" role="status">
              <span>
                Live plan availability could not be confirmed from the control
                plane. Plan change submissions are paused until live plan data
                is reachable.
              </span>
            </div>
          )}

          <div className="pricing-grid">
            {plans.map((plan) => {
              const isCurrent =
                plan.id.toLowerCase() === me.user.plan.toLowerCase();
              const isPendingTarget =
                pendingRequest.has_pending &&
                pendingRequest.request?.requested_plan.toLowerCase() ===
                  plan.id.toLowerCase();
              const isEnterprise = plan.id.toLowerCase() === "enterprise";

              return (
                <article
                  key={plan.id}
                  className={`plan-card ${isCurrent ? "plan-card-active" : ""}`.trim()}
                >
                  <div>
                    <div className="plan-card-top">
                      <h3 className="plan-name">{plan.name}</h3>
                      {isCurrent && (
                        <span className="status-pill status-ok">Current</span>
                      )}
                      {!isCurrent && isPendingTarget && (
                        <span className="status-pill status-warn">Pending</span>
                      )}
                    </div>
                    <p className="plan-price tabular">{formatIdrPrice(plan)}</p>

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
                  </div>

                  {isCurrent ? (
                    <button type="button" className="btn-secondary" disabled>
                      Active plan
                    </button>
                  ) : isEnterprise ? (
                    <a
                      href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
                        "PIA Enterprise Inquiry",
                      )}`}
                      className="btn-secondary"
                    >
                      Contact sales
                    </a>
                  ) : (
                    <button
                      type="button"
                      className="btn-primary"
                      disabled={!plansLive}
                      onClick={() => setRequestingPlan(plan)}
                    >
                      {isPendingTarget ? "Update request" : "Request change"}
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        </Tabs.Content>

        <Tabs.Content value="settings" className="stack-lg">
          <div className="settings-grid">
            <section className="panel-card stack-md">
              <div>
                <h2 className="panel-title">Profile</h2>
                <p className="panel-desc">
                  Update the display name shown across your PIA workspace.
                </p>
              </div>

              {profileMsg && (
                <div
                  className={`banner ${profileMsg.kind === "ok" ? "banner-ok" : "banner-err"}`}
                  role="status"
                >
                  <span>{profileMsg.text}</span>
                </div>
              )}

              <form onSubmit={handleSaveProfile} className="stack-sm">
                <div className="field">
                  <label htmlFor="settings-email" className="field-label">
                    Email address
                  </label>
                  <input
                    id="settings-email"
                    className="input"
                    type="email"
                    value={me.user.email}
                    disabled
                  />
                </div>
                <div className="field">
                  <label htmlFor="settings-name" className="field-label">
                    Display name
                  </label>
                  <input
                    id="settings-name"
                    className="input"
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <button
                    type="submit"
                    className="btn-primary btn-sm"
                    disabled={profileSaving}
                  >
                    {profileSaving ? "Saving..." : "Save profile"}
                  </button>
                </div>
              </form>
            </section>

            <section className="panel-card stack-md">
              <div>
                <h2 className="panel-title">Password</h2>
                <p className="panel-desc">
                  Leave current password blank if this account was created via
                  OAuth.
                </p>
              </div>

              {passwordMsg && (
                <div
                  className={`banner ${passwordMsg.kind === "ok" ? "banner-ok" : "banner-err"}`}
                  role="status"
                >
                  <span>{passwordMsg.text}</span>
                </div>
              )}

              <form onSubmit={handleChangePassword} className="stack-sm">
                <div className="field">
                  <label
                    htmlFor="settings-current-pw"
                    className="field-label"
                  >
                    Current password (optional)
                  </label>
                  <input
                    id="settings-current-pw"
                    className="input"
                    type="password"
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="settings-new-pw" className="field-label">
                    New password
                  </label>
                  <input
                    id="settings-new-pw"
                    className="input"
                    type="password"
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="field">
                  <label
                    htmlFor="settings-confirm-pw"
                    className="field-label"
                  >
                    Confirm new password
                  </label>
                  <input
                    id="settings-confirm-pw"
                    className="input"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <button
                    type="submit"
                    className="btn-primary btn-sm"
                    disabled={passwordSaving}
                  >
                    {passwordSaving ? "Updating..." : "Update password"}
                  </button>
                </div>
              </form>
            </section>
          </div>

          <section className="panel-card stack-sm">
            <h2 className="panel-title">Privacy &amp; account deletion</h2>
            <p className="panel-desc">
              For data export, privacy inquiries, or permanent account deletion
              requests, review Orpia Labs governance documentation or contact{" "}
              <a href={`mailto:${SUPPORT_EMAIL}`} className="inline-link">
                {SUPPORT_EMAIL}
              </a>
              .
            </p>
            <div
              style={{
                display: "flex",
                gap: 10,
                flexWrap: "wrap",
                paddingTop: 6,
              }}
            >
              <a
                href={`${ORPIA_URL}/legal`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary btn-sm"
              >
                Legal &amp; governance hub
              </a>
              <button
                type="button"
                className="btn-secondary btn-sm"
                onClick={handleSignOut}
              >
                Sign out of this browser
              </button>
            </div>
          </section>
        </Tabs.Content>
      </Tabs.Root>

      <CreateKeyModal
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreate={handleCreateKey}
      />

      <RevealKeyModal
        apiKey={revealedKey?.key ?? null}
        label={revealedKey?.label ?? ""}
        onClose={() => setRevealedKey(null)}
      />

      <EditKeyModal
        keyInfo={editingKey}
        onClose={() => setEditingKey(null)}
        onSave={handleUpdateKey}
      />

      <RevokeKeyModal
        keyInfo={revokingKey}
        onClose={() => setRevokingKey(null)}
        onConfirm={handleRevokeKey}
      />

      <RequestPlanModal
        plan={requestingPlan}
        currentPlan={currentPlanLabel}
        onClose={() => setRequestingPlan(null)}
        onSubmit={handleRequestPlan}
      />
    </div>
  );
}
