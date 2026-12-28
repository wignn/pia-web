"use client";

import {
  IconActivity,
  IconArrowLeft,
  IconHistory,
  IconLayoutSidebarLeftCollapse,
  IconLayoutSidebarLeftExpand,
  IconLogout,
  IconMenu2,
  IconRefresh,
  IconRoute,
  IconSearch,
  IconServerCog,
  IconShieldCheck,
  IconTerminal2,
  IconUpload,
} from "@tabler/icons-react";
import { clsx } from "clsx";
import Link from "next/link";
import { type ReactNode, useEffect, useState } from "react";
import { Toaster } from "sonner";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  SheetContent,
} from "@/components/ui/Dialog";
import { Switch } from "@/components/ui/Switch";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/Tooltip";
import type { AdminSection } from "@/lib/adminIngestion";
import styles from "./admin-dashboard.module.css";

interface AdminShellProps {
  section: AdminSection;
  onSelectSection: (section: AdminSection) => void;
  feedsCount: number;
  routesCount: number;
  auditCount: number;
  natsSynced: boolean;
  gatewayStatus: string | null;
  autoRefresh: boolean;
  onToggleAutoRefresh: (checked: boolean) => void;
  onRefresh: () => void;
  onOpenCommand: () => void;
  onSignOut: () => void;
  busy: boolean;
  lastSyncedAt: string | null;
  children: ReactNode;
}

const SECTION_LABELS: Record<AdminSection, string> = {
  feeds: "Live Feeds",
  routes: "Symbol Routing",
  credentials: "IDX Credentials",
  audit: "Audit Trail",
};

function gatewayBadgeVariant(status: string | null): "ok" | "warn" | "neutral" {
  if (!status) return "neutral";
  const lower = status.toLowerCase();
  if (lower === "ok" || lower === "healthy") return "ok";
  return "warn";
}

export function AdminShell({
  section,
  onSelectSection,
  feedsCount,
  routesCount,
  auditCount,
  natsSynced,
  gatewayStatus,
  autoRefresh,
  onToggleAutoRefresh,
  onRefresh,
  onOpenCommand,
  onSignOut,
  busy,
  lastSyncedAt,
  children,
}: AdminShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const syncTheme = () => {
      setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
    };
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  const navItems: Array<{
    id: AdminSection;
    label: string;
    count: number | null;
    icon: typeof IconServerCog;
  }> = [
    { id: "feeds", label: "Live Feeds", count: feedsCount, icon: IconServerCog },
    { id: "routes", label: "Symbol Routing", count: routesCount, icon: IconRoute },
    { id: "credentials", label: "IDX Credentials", count: null, icon: IconUpload },
    { id: "audit", label: "Audit Trail", count: auditCount, icon: IconHistory },
  ];

  function renderNavContent(isMobileSheet: boolean) {
    const isCollapsed = !isMobileSheet && collapsed;
    return (
      <>
        <nav className={styles.sidebarNav} aria-label={isMobileSheet ? "Mobile admin" : "Admin operations"}>
          <div className={styles.navGroup}>
            {!isCollapsed && <span className={styles.navGroupLabel}>Operations</span>}
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              const button = (
                <button
                  key={item.id}
                  type="button"
                  className={clsx(
                    styles.navItem,
                    active && styles.navItemActive,
                    isCollapsed && styles.navItemCollapsed,
                  )}
                  aria-current={active ? "page" : undefined}
                  aria-label={isCollapsed ? item.label : undefined}
                  onClick={() => {
                    onSelectSection(item.id);
                    if (isMobileSheet) setMobileOpen(false);
                  }}
                >
                  <span className={styles.navItemLead}>
                    <Icon size={17} stroke={1.75} aria-hidden="true" />
                    {!isCollapsed && (
                      <span className={styles.navItemLabel}>{item.label}</span>
                    )}
                  </span>
                  {!isCollapsed && item.count !== null && (
                    <span className={styles.navItemCount}>{item.count}</span>
                  )}
                </button>
              );

              if (isCollapsed) {
                return (
                  <Tooltip key={item.id}>
                    <TooltipTrigger asChild>{button}</TooltipTrigger>
                    <TooltipContent side="right">
                      {item.label}
                      {item.count !== null ? ` (${item.count})` : ""}
                    </TooltipContent>
                  </Tooltip>
                );
              }
              return button;
            })}
          </div>

          <div className={styles.navGroup}>
            {!isCollapsed && <span className={styles.navGroupLabel}>Workspace</span>}
            <button
              type="button"
              className={clsx(styles.navItem, isCollapsed && styles.navItemCollapsed)}
              aria-label={isCollapsed ? "Command palette" : undefined}
              onClick={() => {
                if (isMobileSheet) setMobileOpen(false);
                onOpenCommand();
              }}
            >
              <span className={styles.navItemLead}>
                <IconSearch size={17} stroke={1.75} aria-hidden="true" />
                {!isCollapsed && <span className={styles.navItemLabel}>Command Palette</span>}
              </span>
              {!isCollapsed && <span className={styles.kbdHint}>Ctrl K</span>}
            </button>
            <Link
              href="/console"
              className={clsx(styles.navItem, isCollapsed && styles.navItemCollapsed)}
              aria-label={isCollapsed ? "Developer Console" : undefined}
              onClick={() => {
                if (isMobileSheet) setMobileOpen(false);
              }}
            >
              <span className={styles.navItemLead}>
                <IconTerminal2 size={17} stroke={1.75} aria-hidden="true" />
                {!isCollapsed && (
                  <span className={styles.navItemLabel}>Developer Console</span>
                )}
              </span>
            </Link>
            <Link
              href="/"
              className={clsx(styles.navItem, isCollapsed && styles.navItemCollapsed)}
              aria-label={isCollapsed ? "Public site" : undefined}
              onClick={() => {
                if (isMobileSheet) setMobileOpen(false);
              }}
            >
              <span className={styles.navItemLead}>
                <IconArrowLeft size={17} stroke={1.75} aria-hidden="true" />
                {!isCollapsed && <span className={styles.navItemLabel}>Public Site</span>}
              </span>
            </Link>
          </div>
        </nav>

        <div className={styles.sidebarFooter}>
          {!isCollapsed && (
            <div className={styles.syncStateRow}>
              <span
                className={clsx(
                  styles.stateDot,
                  natsSynced ? styles.stateDotOk : styles.stateDotWarn,
                )}
                aria-hidden="true"
              />
              <span>{natsSynced ? "NATS KV synced" : "Postgres only"}</span>
            </div>
          )}
          <div
            className={clsx(
              styles.sidebarFooterActions,
              isCollapsed && styles.sidebarFooterActionsCollapsed,
            )}
          >
            <ThemeToggle />
            <Button
              variant="outline"
              size={isCollapsed ? "icon" : "sm"}
              onClick={onSignOut}
              aria-label="Sign out of admin console"
              style={isCollapsed ? undefined : { flex: 1 }}
            >
              <IconLogout size={15} stroke={1.8} aria-hidden="true" />
              {!isCollapsed && "Sign out"}
            </Button>
          </div>
        </div>
      </>
    );
  }

  return (
    <TooltipProvider delayDuration={180}>
      <div className={clsx(styles.appRoot, collapsed && styles.appRootCollapsed)}>
        <aside className={styles.sidebar} aria-label="Operations navigation">
          <div className={styles.sidebarBrand}>
            {!collapsed && (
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
                  <span className={styles.brandSub}>Ingestion Ops</span>
                </span>
              </Link>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-expanded={!collapsed}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? (
                <IconLayoutSidebarLeftExpand size={17} stroke={1.8} aria-hidden="true" />
              ) : (
                <IconLayoutSidebarLeftCollapse size={17} stroke={1.8} aria-hidden="true" />
              )}
            </Button>
          </div>
          {renderNavContent(false)}
        </aside>

        <div className={styles.mainCol}>
          <header className={styles.topbar}>
            <div className={styles.topbarLeft}>
              <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className={styles.mobileMenuTrigger}
                    aria-label="Open admin menu"
                  >
                    <IconMenu2 size={16} stroke={1.8} aria-hidden="true" />
                    Menu
                  </Button>
                </DialogTrigger>
                <SheetContent side="left" aria-describedby={undefined}>
                  <DialogHeader closeLabel="Close admin menu">
                    <DialogTitle>PIA Admin</DialogTitle>
                    <DialogDescription>Ingestion Control Plane</DialogDescription>
                  </DialogHeader>
                  {renderNavContent(true)}
                </SheetContent>
              </Dialog>

              <div className={styles.breadcrumb}>
                <span className={styles.breadcrumbPrefix}>
                  <span>Ingestion</span>
                  <span aria-hidden="true">/</span>
                </span>
                <span className={styles.breadcrumbCurrent}>{SECTION_LABELS[section]}</span>
              </div>

              <Badge variant={gatewayBadgeVariant(gatewayStatus)}>
                {gatewayStatus === "ok" || gatewayStatus === "healthy" ? (
                  <IconShieldCheck size={13} stroke={1.9} aria-hidden="true" />
                ) : (
                  <IconActivity size={13} stroke={1.9} aria-hidden="true" />
                )}
                Gateway: {gatewayStatus ?? "Unknown"}
              </Badge>
            </div>

            <div className={styles.topbarRight}>
              <Button variant="outline" size="sm" onClick={onOpenCommand}>
                <IconSearch size={14} stroke={1.8} aria-hidden="true" />
                <span className={styles.cmdTriggerText}>Search</span>
                <span className={styles.kbdHint}>Ctrl K</span>
              </Button>

              <label className={styles.switchLabel} htmlFor="auto-refresh-switch">
                <Switch
                  id="auto-refresh-switch"
                  checked={autoRefresh}
                  onCheckedChange={onToggleAutoRefresh}
                />
                <span>{autoRefresh ? "Live 5s" : "Paused"}</span>
              </label>

              {lastSyncedAt && (
                <span className={styles.lastSync} title="Last telemetry update">
                  {lastSyncedAt}
                </span>
              )}

              <Button
                variant="secondary"
                size="sm"
                onClick={onRefresh}
                disabled={busy}
                aria-label="Refresh telemetry"
              >
                <IconRefresh size={14} stroke={1.8} aria-hidden="true" />
                Refresh
              </Button>
            </div>
          </header>

          <div className={styles.content}>{children}</div>
        </div>
      </div>
      <Toaster position="bottom-right" theme={theme} richColors={false} />
    </TooltipProvider>
  );
}
