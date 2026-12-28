"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  type AdminSection,
  type AuditItem,
  type FeedItem,
  type RouteItem,
  type StatusResponse,
} from "@/lib/adminIngestion";
import { AdminAuthGate } from "./admin/AdminAuthGate";
import { AdminCommandPalette } from "./admin/AdminCommandPalette";
import { AdminShell } from "./admin/AdminShell";
import { AuditWorkspace } from "./admin/AuditWorkspace";
import { CredentialsWorkspace } from "./admin/CredentialsWorkspace";
import { FeedsWorkspace } from "./admin/FeedsWorkspace";
import { RoutesWorkspace } from "./admin/RoutesWorkspace";

export function IngestionControlConsole() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [section, setSection] = useState<AdminSection>("feeds");
  const [commandOpen, setCommandOpen] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const [status, setStatus] = useState<StatusResponse | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [routes, setRoutes] = useState<RouteItem[]>([]);
  const [routesError, setRoutesError] = useState<string | null>(null);
  const [audit, setAudit] = useState<AuditItem[]>([]);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [initialLoading, setInitialLoading] = useState(false);

  const [inspectedFeed, setInspectedFeed] = useState<FeedItem | null>(null);
  const [routeFeedPreset, setRouteFeedPreset] = useState("");
  const [createRouteSignal, setCreateRouteSignal] = useState(0);

  const loadAll = useCallback(async (showInitial = false) => {
    if (showInitial) setInitialLoading(true);
    try {
      const [statusRes, routesRes, auditRes] = await Promise.all([
        fetch("/api/admin/ingestion/status", { cache: "no-store" }),
        fetch("/api/admin/ingestion/routes", { cache: "no-store" }),
        fetch("/api/admin/ingestion/audit", { cache: "no-store" }),
      ]);

      if (statusRes.status === 401 || routesRes.status === 401) {
        setAuthenticated(false);
        setAuthError("Session expired. Please sign in again.");
        return;
      }

      if (statusRes.ok) {
        const nextStatus = (await statusRes.json()) as StatusResponse;
        setStatus(nextStatus);
        setStatusError(null);
        setInspectedFeed((prev) =>
          prev
            ? nextStatus.feeds.find((f) => f.feed_id === prev.feed_id) ?? null
            : null,
        );
      } else {
        setStatusError("Could not load live feed status from control plane.");
      }

      if (routesRes.ok) {
        const data = (await routesRes.json()) as { routes?: RouteItem[] };
        setRoutes(data.routes ?? []);
        setRoutesError(null);
      } else {
        setRoutesError("Could not load symbol routing assignments.");
      }

      if (auditRes.ok) {
        const data = (await auditRes.json()) as { items?: AuditItem[] };
        setAudit(data.items ?? []);
        setAuditError(null);
      } else {
        setAuditError("Could not load audit trail entries.");
      }

      setLastSyncedAt(
        new Intl.DateTimeFormat("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).format(new Date()),
      );
    } catch {
      setStatusError("Network error while reaching the ingestion control plane.");
    } finally {
      if (showInitial) setInitialLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/session", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: { authenticated?: boolean }) => {
        if (!active) return;
        setAuthenticated(Boolean(data.authenticated));
        setAuthChecked(true);
      })
      .catch(() => {
        if (!active) return;
        setAuthChecked(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!authenticated) return;
    void loadAll(true);
  }, [authenticated, loadAll]);

  useEffect(() => {
    if (!authenticated || !autoRefresh) return;
    const timer = window.setInterval(() => {
      void loadAll(false);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [authenticated, autoRefresh, loadAll]);

  useEffect(() => {
    if (!authenticated) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [authenticated]);

  async function handleSignIn(adminKey: string) {
    setBusy(true);
    setAuthError(null);
    try {
      const res = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminKey }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setAuthError(data.error || "Administrator key rejected.");
        return;
      }
      setAuthenticated(true);
    } catch {
      setAuthError("Unable to reach session endpoint.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    await fetch("/api/admin/session", { method: "DELETE" });
    setAuthenticated(false);
    setStatus(null);
    setRoutes([]);
    setAudit([]);
    setInspectedFeed(null);
    setAuthError(null);
    setLastSyncedAt(null);
  }

  async function handleToggleFeed(
    feed: FeedItem,
    field: "enabled" | "respect_market_hours",
  ) {
    setBusy(true);
    try {
      const next = !feed[field];
      const res = await fetch(`/api/admin/ingestion/feeds/${feed.feed_id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: next }),
      });
      if (!res.ok) {
        toast.error(`Failed to update ${feed.feed_id}.`);
        return;
      }
      const data = (await res.json()) as { kv_synced?: boolean };
      toast.success(
        `${feed.display_name}: ${field}=${String(next)}${data.kv_synced ? " (synced live via NATS KV)." : " (saved to Postgres)."}`,
      );
      await loadAll(false);
    } catch {
      toast.error(`Network error while updating ${feed.feed_id}.`);
    } finally {
      setBusy(false);
    }
  }

  async function handleRestartFeed(feedId: string) {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/ingestion/feeds/${feedId}/restart`, {
        method: "POST",
      });
      if (!res.ok) {
        toast.error(`Failed to send reload signal to ${feedId}.`);
        return;
      }
      toast.success(`Hot reload signal published for ${feedId}.`);
      await loadAll(false);
    } catch {
      toast.error(`Network error while reloading ${feedId}.`);
    } finally {
      setBusy(false);
    }
  }

  async function handleUpsertRoute(payload: {
    public_symbol: string;
    provider_symbol: string;
    primary_feed_id: string;
    asset_type: string;
    enabled: boolean;
    reassign: boolean;
  }): Promise<{ ok: boolean; status?: number; message?: string }> {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/ingestion/routes", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        return {
          ok: false,
          status: res.status,
          message: "Control plane rejected the route payload.",
        };
      }
      toast.success(`Saved route ${payload.public_symbol} -> ${payload.primary_feed_id}.`);
      await loadAll(false);
      return { ok: true };
    } catch {
      return { ok: false, message: "Network error while saving route." };
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteRoute(symbol: string): Promise<boolean> {
    setBusy(true);
    try {
      const res = await fetch(
        `/api/admin/ingestion/routes/${encodeURIComponent(symbol)}`,
        { method: "DELETE" },
      );
      if (!res.ok) {
        toast.error(`Could not delete route ${symbol}.`);
        return false;
      }
      toast.success(`Deleted route ${symbol}.`);
      await loadAll(false);
      return true;
    } catch {
      toast.error(`Network error while deleting ${symbol}.`);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function handleSubscriptionUpload(payload: {
    content: string;
    filename: string;
  }): Promise<boolean> {
    setBusy(true);
    try {
      const res = await fetch(
        "/api/admin/ingestion/feeds/idx_realtime/subscription",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      if (!res.ok) {
        toast.error(
          res.status === 503
            ? "IDX_SUBSCRIPTION_DIR is not configured on control-plane."
            : "Subscription payload rejected by server validator.",
        );
        return false;
      }
      const data = (await res.json()) as { saved_as: string; decoded_bytes: number };
      toast.success(
        `Saved ${data.saved_as} (${data.decoded_bytes} bytes). Worker reloads within 30s.`,
      );
      await loadAll(false);
      return true;
    } catch {
      toast.error("Network error during subscription upload.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  if (!authChecked) {
    return (
      <div
        role="status"
        style={{
          minHeight: "100dvh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "var(--ink-secondary)",
          fontSize: 14,
        }}
      >
        Checking administrator session...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <AdminAuthGate busy={busy} error={authError} onSignIn={handleSignIn} />
    );
  }

  return (
    <>
      <AdminShell
        section={section}
        onSelectSection={setSection}
        feedsCount={status?.feeds.length ?? 0}
        routesCount={routes.length}
        auditCount={audit.length}
        natsSynced={Boolean(status?.nats_sync_configured)}
        gatewayStatus={status?.gateway_status ?? null}
        autoRefresh={autoRefresh}
        onToggleAutoRefresh={setAutoRefresh}
        onRefresh={() => void loadAll(false)}
        onOpenCommand={() => setCommandOpen(true)}
        onSignOut={() => void handleSignOut()}
        busy={busy}
        lastSyncedAt={lastSyncedAt}
      >
        {section === "feeds" && (
          <FeedsWorkspace
            status={status}
            loading={initialLoading}
            error={statusError}
            busy={busy}
            inspectedFeed={inspectedFeed}
            onInspectFeed={setInspectedFeed}
            onRetry={() => void loadAll(true)}
            onToggleFeed={handleToggleFeed}
            onRestartFeed={handleRestartFeed}
            onFilterRoutesForFeed={(feedId) => {
              setRouteFeedPreset(feedId);
              setSection("routes");
            }}
          />
        )}

        {section === "routes" && (
          <RoutesWorkspace
            routes={routes}
            loading={initialLoading}
            error={routesError}
            busy={busy}
            initialFeedFilter={routeFeedPreset}
            createSignal={createRouteSignal}
            onClearInitialFeedFilter={() => setRouteFeedPreset("")}
            onRetry={() => void loadAll(true)}
            onUpsertRoute={handleUpsertRoute}
            onDeleteRoute={handleDeleteRoute}
          />
        )}

        {section === "credentials" && (
          <CredentialsWorkspace
            uploadConfigured={Boolean(status?.idx_subscription_upload_configured)}
            busy={busy}
            onUpload={handleSubscriptionUpload}
          />
        )}

        {section === "audit" && (
          <AuditWorkspace
            items={audit}
            loading={initialLoading}
            error={auditError}
            onRetry={() => void loadAll(true)}
          />
        )}
      </AdminShell>

      <AdminCommandPalette
        open={commandOpen}
        onOpenChange={setCommandOpen}
        feeds={status?.feeds ?? []}
        autoRefresh={autoRefresh}
        onSelectSection={setSection}
        onAddRoute={() => {
          setSection("routes");
          setCreateRouteSignal((n) => n + 1);
        }}
        onRefresh={() => void loadAll(false)}
        onToggleAutoRefresh={() => setAutoRefresh((prev) => !prev)}
        onInspectFeed={(feed) => {
          setSection("feeds");
          setInspectedFeed(feed);
        }}
      />
    </>
  );
}
