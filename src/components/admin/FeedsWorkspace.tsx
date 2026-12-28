"use client";

import {
  IconAlertTriangle,
  IconCheck,
  IconClock,
  IconInfoCircle,
  IconPower,
  IconRefresh,
  IconRoute,
} from "@tabler/icons-react";
import { clsx } from "clsx";
import { useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  SheetContent,
} from "@/components/ui/Dialog";
import { Switch } from "@/components/ui/Switch";
import {
  type FeedItem,
  type StatusResponse,
  computeTelemetryTotals,
  formatAuditTimestamp,
  getFeedStatusMeta,
} from "@/lib/adminIngestion";
import styles from "./admin-dashboard.module.css";

interface FeedsWorkspaceProps {
  status: StatusResponse | null;
  loading: boolean;
  error: string | null;
  busy: boolean;
  inspectedFeed: FeedItem | null;
  onInspectFeed: (feed: FeedItem | null) => void;
  onRetry: () => void;
  onToggleFeed: (
    feed: FeedItem,
    field: "enabled" | "respect_market_hours",
  ) => Promise<void>;
  onRestartFeed: (feedId: string) => Promise<void>;
  onFilterRoutesForFeed: (feedId: string) => void;
}

type ConfirmAction =
  | { kind: "disable"; feed: FeedItem }
  | { kind: "restart"; feed: FeedItem };

function StatusIcon({ variant, label }: { variant: string; label: string }) {
  if (variant === "ok") return <IconCheck size={13} stroke={2.1} aria-hidden="true" />;
  if (variant === "err") {
    return <IconAlertTriangle size={13} stroke={2} aria-hidden="true" />;
  }
  if (label === "Market Closed") {
    return <IconClock size={13} stroke={1.9} aria-hidden="true" />;
  }
  return <IconPower size={13} stroke={1.8} aria-hidden="true" />;
}

export function FeedsWorkspace({
  status,
  loading,
  error,
  busy,
  inspectedFeed,
  onInspectFeed,
  onRetry,
  onToggleFeed,
  onRestartFeed,
  onFilterRoutesForFeed,
}: FeedsWorkspaceProps) {
  const [confirm, setConfirm] = useState<ConfirmAction | null>(null);
  const feeds = status?.feeds ?? [];
  const totals = computeTelemetryTotals(feeds);

  async function executeConfirmed() {
    if (!confirm) return;
    const action = confirm;
    setConfirm(null);
    if (action.kind === "disable") {
      await onToggleFeed(action.feed, "enabled");
    } else {
      await onRestartFeed(action.feed.feed_id);
    }
  }

  return (
    <>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Live Feeds</h1>
          <p className={styles.pageDesc}>
            Supervise ingestion workers, schedule-aware readiness, and live NATS
            JetStream KV synchronization across the gateway fleet.
          </p>
        </div>
      </div>

      {error && (
        <div role="alert" className={`${styles.banner} ${styles.bannerErr}`}>
          <span>{error}</span>
          <Button variant="outline" size="sm" onClick={onRetry}>
            Retry
          </Button>
        </div>
      )}

      {loading && !status ? (
        <>
          <div className={styles.stateBox} role="status">
            <p className={styles.stateBoxTitle}>Loading feed telemetry...</p>
            <p className={styles.stateBoxDesc}>
              Querying PostgreSQL policy state and gateway worker health.
            </p>
          </div>
          <div className={styles.feedsGrid} aria-hidden="true">
            <div className={styles.skeletonCard} />
            <div className={styles.skeletonCard} />
          </div>
        </>
      ) : feeds.length === 0 ? (
        <div className={styles.stateBox}>
          <p className={styles.stateBoxTitle}>No ingestion feeds returned</p>
          <p className={styles.stateBoxDesc}>
            Verify that migration 042_ingestion_control_plane.sql has been applied
            on the control plane database.
          </p>
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Refresh feeds
          </Button>
        </div>
      ) : (
        <>
          <section className={styles.telemetryStrip} aria-label="Live gateway totals">
            <div className={styles.telemetryCell}>
              <div className={styles.telemetryLabel}>Live workers</div>
              <div className={styles.telemetryValue}>
                {totals.liveFeeds} / {totals.enabledFeeds}
              </div>
              <div className={styles.telemetrySub}>
                {totals.totalFeeds} registered in policy
              </div>
            </div>
            <div className={styles.telemetryCell}>
              <div className={styles.telemetryLabel}>Published ticks</div>
              <div className={styles.telemetryValue}>
                {totals.totalPublished.toLocaleString()}
              </div>
              <div className={styles.telemetrySub}>
                {totals.totalReceived.toLocaleString()} received since start
              </div>
            </div>
            <div className={styles.telemetryCell}>
              <div className={styles.telemetryLabel}>Dropped ticks</div>
              <div
                className={clsx(
                  styles.telemetryValue,
                  totals.totalDropped > 0 && styles.telemetryErr,
                )}
              >
                {totals.totalDropped.toLocaleString()}
              </div>
              <div className={styles.telemetrySub}>
                {totals.totalDropped > 0 ? "Check backpressure" : "No drops reported"}
              </div>
            </div>
            <div className={styles.telemetryCell}>
              <div className={styles.telemetryLabel}>Queue depth</div>
              <div
                className={clsx(
                  styles.telemetryValue,
                  totals.totalQueueDepth > 1000 && styles.telemetryWarn,
                )}
              >
                {totals.totalQueueDepth.toLocaleString()}
              </div>
              <div className={styles.telemetrySub}>Combined in-flight buffers</div>
            </div>
            <div className={styles.telemetryCell}>
              <div className={styles.telemetryLabel}>Config transport</div>
              <div className={styles.telemetryValue} style={{ fontSize: 15 }}>
                {status?.nats_sync_configured ? "NATS KV" : "Postgres only"}
              </div>
              <div className={styles.telemetrySub}>
                {status?.nats_sync_configured
                  ? "Hot reload active"
                  : "NATS_URL unset on control plane"}
              </div>
            </div>
          </section>

          <section className={styles.feedsGrid} aria-label="Registered feeds">
            {feeds.map((feed) => {
              const meta = getFeedStatusMeta(feed);
              const live = feed.live;
              return (
                <article key={feed.feed_id} className={styles.feedCard}>
                  <div className={styles.feedCardHead}>
                    <div>
                      <h2 className={styles.feedTitle}>{feed.display_name}</h2>
                      <p className={styles.feedMeta}>
                        <span>{feed.feed_id}</span>
                        <span aria-hidden="true">&middot;</span>
                        <span>rev {feed.version}</span>
                        <span aria-hidden="true">&middot;</span>
                        <span>{feed.route_count} routes</span>
                      </p>
                    </div>
                    <Badge variant={meta.variant} title={meta.detail}>
                      <StatusIcon variant={meta.variant} label={meta.label} />
                      {meta.label}
                    </Badge>
                  </div>

                  <div className={styles.feedStats}>
                    <div className={styles.statItem}>
                      <div className={styles.statName}>Received</div>
                      <div className={styles.statNum}>
                        {live ? live.received.toLocaleString() : "N/A"}
                      </div>
                    </div>
                    <div className={styles.statItem}>
                      <div className={styles.statName}>Published</div>
                      <div className={styles.statNum}>
                        {live ? live.published.toLocaleString() : "N/A"}
                      </div>
                    </div>
                    <div className={styles.statItem}>
                      <div className={styles.statName}>Dropped</div>
                      <div
                        className={clsx(
                          styles.statNum,
                          live && live.dropped > 0 && styles.telemetryErr,
                        )}
                      >
                        {live ? live.dropped.toLocaleString() : "N/A"}
                      </div>
                    </div>
                    <div className={styles.statItem}>
                      <div className={styles.statName}>Queue</div>
                      <div className={styles.statNum}>
                        {live ? live.queue_depth.toLocaleString() : "N/A"}
                      </div>
                    </div>
                    <div className={styles.statItem}>
                      <div className={styles.statName}>Reconnects</div>
                      <div className={styles.statNum}>
                        {live ? live.reconnects.toLocaleString() : "N/A"}
                      </div>
                    </div>
                  </div>

                  <div className={styles.feedControls}>
                    <div className={styles.switchGroup}>
                      <label
                        className={styles.switchLabel}
                        htmlFor={`switch-enabled-${feed.feed_id}`}
                      >
                        <Switch
                          id={`switch-enabled-${feed.feed_id}`}
                          checked={feed.enabled}
                          disabled={busy}
                          onCheckedChange={() => {
                            if (feed.enabled) {
                              setConfirm({ kind: "disable", feed });
                            } else {
                              void onToggleFeed(feed, "enabled");
                            }
                          }}
                        />
                        <span>Enabled</span>
                      </label>
                      <label
                        className={styles.switchLabel}
                        htmlFor={`switch-hours-${feed.feed_id}`}
                      >
                        <Switch
                          id={`switch-hours-${feed.feed_id}`}
                          checked={feed.respect_market_hours}
                          disabled={busy}
                          onCheckedChange={() =>
                            void onToggleFeed(feed, "respect_market_hours")
                          }
                        />
                        <span>Schedule-aware</span>
                      </label>
                    </div>

                    <div className={styles.cardActions}>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onInspectFeed(feed)}
                      >
                        <IconInfoCircle size={14} stroke={1.8} aria-hidden="true" />
                        Inspect
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        onClick={() => setConfirm({ kind: "restart", feed })}
                      >
                        <IconRefresh size={14} stroke={1.8} aria-hidden="true" />
                        Hot Reload
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        </>
      )}

      <Dialog open={Boolean(confirm)} onOpenChange={(open) => !open && setConfirm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {confirm?.kind === "disable"
                ? `Disable ${confirm.feed.display_name}?`
                : `Hot reload ${confirm?.feed.display_name ?? "feed"}?`}
            </DialogTitle>
            <DialogDescription>
              {confirm?.kind === "disable"
                ? `This stops ${confirm.feed.feed_id} live via NATS KV until re-enabled. Existing historical candles stay intact.`
                : `This bumps reload_nonce for ${confirm?.feed.feed_id} so the supervisor gracefully restarts that worker without restarting the container.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setConfirm(null)}>
              Cancel
            </Button>
            <Button
              variant={confirm?.kind === "disable" ? "danger" : "primary"}
              onClick={() => void executeConfirmed()}
            >
              {confirm?.kind === "disable" ? "Disable feed" : "Send reload signal"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(inspectedFeed)}
        onOpenChange={(open) => !open && onInspectFeed(null)}
      >
        <SheetContent side="right">
          {inspectedFeed && (
            <>
              <DialogHeader closeLabel="Close feed inspector">
                <DialogTitle>{inspectedFeed.display_name}</DialogTitle>
                <DialogDescription>{inspectedFeed.feed_id}</DialogDescription>
              </DialogHeader>

              <div className={styles.formStack}>
                <dl className={styles.dlGrid}>
                  <div>
                    <dt>Status</dt>
                    <dd>{getFeedStatusMeta(inspectedFeed).label}</dd>
                  </div>
                  <div>
                    <dt>Policy revision</dt>
                    <dd>rev {inspectedFeed.version}</dd>
                  </div>
                  <div>
                    <dt>Updated by</dt>
                    <dd>{inspectedFeed.updated_by || "system"}</dd>
                  </div>
                  <div>
                    <dt>Updated at</dt>
                    <dd>{formatAuditTimestamp(inspectedFeed.updated_at)}</dd>
                  </div>
                  <div>
                    <dt>Reload nonce</dt>
                    <dd>{inspectedFeed.reload_nonce ?? 0}</dd>
                  </div>
                  <div>
                    <dt>Disconnect reason</dt>
                    <dd>{inspectedFeed.live?.last_disconnect_reason || "None"}</dd>
                  </div>
                </dl>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 13, fontWeight: 500, color: "var(--ink-secondary)" }}>
                    Policy config_json
                  </span>
                  <CopyButton
                    text={JSON.stringify(inspectedFeed.config_json ?? {}, null, 2)}
                    label="Copy JSON"
                    copiedLabel="Copied"
                  />
                </div>
                <pre className={styles.codeBlock}>
                  {JSON.stringify(inspectedFeed.config_json ?? {}, null, 2)}
                </pre>

                <Button
                  variant="secondary"
                  onClick={() => {
                    const id = inspectedFeed.feed_id;
                    onInspectFeed(null);
                    onFilterRoutesForFeed(id);
                  }}
                >
                  <IconRoute size={15} stroke={1.8} aria-hidden="true" />
                  Filter routes for {inspectedFeed.feed_id}
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Dialog>
    </>
  );
}
