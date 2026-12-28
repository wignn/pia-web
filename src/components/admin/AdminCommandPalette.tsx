"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  IconHistory,
  IconPlus,
  IconRefresh,
  IconRoute,
  IconSearch,
  IconServerCog,
  IconUpload,
} from "@tabler/icons-react";
import { Command } from "cmdk";
import type { AdminSection, FeedItem } from "@/lib/adminIngestion";
import styles from "./admin-dashboard.module.css";

interface AdminCommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  feeds: FeedItem[];
  autoRefresh: boolean;
  onSelectSection: (section: AdminSection) => void;
  onAddRoute: () => void;
  onRefresh: () => void;
  onToggleAutoRefresh: () => void;
  onInspectFeed: (feed: FeedItem) => void;
}

export function AdminCommandPalette({
  open,
  onOpenChange,
  feeds,
  autoRefresh,
  onSelectSection,
  onAddRoute,
  onRefresh,
  onToggleAutoRefresh,
  onInspectFeed,
}: AdminCommandPaletteProps) {
  function run(action: () => void) {
    onOpenChange(false);
    action();
  }

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 250,
            background: "var(--scrim-bg)",
          }}
        />
        <DialogPrimitive.Content
          className={styles.cmdDialog}
          aria-describedby={undefined}
        >
          <DialogPrimitive.Title className="sr-only">
            Admin command palette
          </DialogPrimitive.Title>
          <Command label="Admin command palette">
            <div className={styles.cmdInputRow}>
              <IconSearch size={16} stroke={1.8} aria-hidden="true" />
              <label className={styles.cmdInputLabel}>
                <span className="sr-only">Search admin commands or feeds</span>
                <Command.Input
                  className={styles.cmdInput}
                  placeholder="Jump to section, feed, or action..."
                />
              </label>
            </div>
            <Command.List className={styles.cmdList}>
              <Command.Empty className={styles.cmdEmpty}>
                No matching command or feed.
              </Command.Empty>

              <Command.Group heading="Sections" className={styles.cmdGroup}>
                <Command.Item
                  className={styles.cmdItem}
                  onSelect={() => run(() => onSelectSection("feeds"))}
                >
                  <span className={styles.cmdItemLead}>
                    <IconServerCog size={15} stroke={1.8} aria-hidden="true" />
                    Live Feeds
                  </span>
                  <span className={styles.cmdItemMeta}>{feeds.length}</span>
                </Command.Item>
                <Command.Item
                  className={styles.cmdItem}
                  onSelect={() => run(() => onSelectSection("routes"))}
                >
                  <span className={styles.cmdItemLead}>
                    <IconRoute size={15} stroke={1.8} aria-hidden="true" />
                    Symbol Routing
                  </span>
                </Command.Item>
                <Command.Item
                  className={styles.cmdItem}
                  onSelect={() => run(() => onSelectSection("credentials"))}
                >
                  <span className={styles.cmdItemLead}>
                    <IconUpload size={15} stroke={1.8} aria-hidden="true" />
                    IDX Credentials
                  </span>
                </Command.Item>
                <Command.Item
                  className={styles.cmdItem}
                  onSelect={() => run(() => onSelectSection("audit"))}
                >
                  <span className={styles.cmdItemLead}>
                    <IconHistory size={15} stroke={1.8} aria-hidden="true" />
                    Audit Trail
                  </span>
                </Command.Item>
              </Command.Group>

              <Command.Group heading="Actions" className={styles.cmdGroup}>
                <Command.Item
                  className={styles.cmdItem}
                  onSelect={() => run(onAddRoute)}
                >
                  <span className={styles.cmdItemLead}>
                    <IconPlus size={15} stroke={1.8} aria-hidden="true" />
                    Add symbol route
                  </span>
                </Command.Item>
                <Command.Item
                  className={styles.cmdItem}
                  onSelect={() => run(onRefresh)}
                >
                  <span className={styles.cmdItemLead}>
                    <IconRefresh size={15} stroke={1.8} aria-hidden="true" />
                    Refresh telemetry now
                  </span>
                </Command.Item>
                <Command.Item
                  className={styles.cmdItem}
                  onSelect={() => run(onToggleAutoRefresh)}
                >
                  <span className={styles.cmdItemLead}>
                    <IconRefresh size={15} stroke={1.8} aria-hidden="true" />
                    {autoRefresh ? "Pause auto-refresh (5s)" : "Resume auto-refresh (5s)"}
                  </span>
                </Command.Item>
              </Command.Group>

              {feeds.length > 0 && (
                <Command.Group heading="Inspect feed" className={styles.cmdGroup}>
                  {feeds.map((feed) => (
                    <Command.Item
                      key={feed.feed_id}
                      className={styles.cmdItem}
                      value={`${feed.display_name} ${feed.feed_id}`}
                      onSelect={() => run(() => onInspectFeed(feed))}
                    >
                      <span className={styles.cmdItemLead}>{feed.display_name}</span>
                      <span className={styles.cmdItemMeta}>{feed.feed_id}</span>
                    </Command.Item>
                  ))}
                </Command.Group>
              )}
            </Command.List>
          </Command>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
