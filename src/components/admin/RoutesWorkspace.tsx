"use client";

import {
  IconArrowDown,
  IconArrowsUpDown,
  IconArrowUp,
  IconDots,
  IconEdit,
  IconPlus,
  IconSearch,
  IconTrash,
} from "@tabler/icons-react";
import { flexRender, type SortingState } from "@tanstack/react-table";
import {
  type LegacyColumnDef,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useLegacyTable,
} from "@tanstack/react-table/legacy";
import { type FormEvent, useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";
import { Input, Label } from "@/components/ui/Input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/Select";
import { Switch } from "@/components/ui/Switch";
import {
  ALLOWED_ASSETS,
  ALLOWED_FEEDS,
  type RouteItem,
  formatAuditTimestamp,
  validateProviderSymbol,
  validatePublicSymbol,
} from "@/lib/adminIngestion";
import styles from "./admin-dashboard.module.css";

interface RoutesWorkspaceProps {
  routes: RouteItem[];
  loading: boolean;
  error: string | null;
  busy: boolean;
  initialFeedFilter: string;
  createSignal: number;
  onClearInitialFeedFilter: () => void;
  onRetry: () => void;
  onUpsertRoute: (payload: {
    public_symbol: string;
    provider_symbol: string;
    primary_feed_id: string;
    asset_type: string;
    enabled: boolean;
    reassign: boolean;
  }) => Promise<{ ok: boolean; status?: number; message?: string }>;
  onDeleteRoute: (publicSymbol: string) => Promise<boolean>;
}

interface RouteDraft {
  editing: boolean;
  public_symbol: string;
  provider_symbol: string;
  primary_feed_id: string;
  asset_type: string;
  enabled: boolean;
  reassign: boolean;
}

const EMPTY_DRAFT: RouteDraft = {
  editing: false,
  public_symbol: "",
  provider_symbol: "",
  primary_feed_id: "global_quotes",
  asset_type: "stock",
  enabled: true,
  reassign: false,
};

function SortGlyph({ state }: { state: false | "asc" | "desc" }) {
  if (state === "asc") return <IconArrowUp size={13} stroke={2} aria-hidden="true" />;
  if (state === "desc") {
    return <IconArrowDown size={13} stroke={2} aria-hidden="true" />;
  }
  return <IconArrowsUpDown size={13} stroke={1.6} aria-hidden="true" />;
}

export function RoutesWorkspace({
  routes,
  loading,
  error,
  busy,
  initialFeedFilter,
  createSignal,
  onClearInitialFeedFilter,
  onRetry,
  onUpsertRoute,
  onDeleteRoute,
}: RoutesWorkspaceProps) {
  const [search, setSearch] = useState("");
  const [feedFilter, setFeedFilter] = useState<string>("all");
  const [assetFilter, setAssetFilter] = useState<string>("all");
  const [sorting, setSorting] = useState<SortingState>([
    { id: "public_symbol", desc: false },
  ]);
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });

  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState<RouteDraft>(EMPTY_DRAFT);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<RouteItem | null>(null);

  useEffect(() => {
    if (initialFeedFilter && initialFeedFilter !== "all") {
      setFeedFilter(initialFeedFilter);
      setPagination((prev) => ({ ...prev, pageIndex: 0 }));
      onClearInitialFeedFilter();
    }
  }, [initialFeedFilter, onClearInitialFeedFilter]);

  useEffect(() => {
    if (createSignal > 0) {
      setDraft(EMPTY_DRAFT);
      setFormError(null);
      setModalOpen(true);
    }
  }, [createSignal]);

  const filteredData = useMemo(() => {
    const q = search.trim().toLowerCase();
    return routes.filter((route) => {
      if (feedFilter !== "all" && route.primary_feed_id !== feedFilter) {
        return false;
      }
      if (assetFilter !== "all" && route.asset_type !== assetFilter) {
        return false;
      }
      if (!q) return true;
      return (
        route.public_symbol.toLowerCase().includes(q) ||
        route.provider_symbol.toLowerCase().includes(q) ||
        route.primary_feed_id.toLowerCase().includes(q) ||
        route.asset_type.toLowerCase().includes(q)
      );
    });
  }, [routes, search, feedFilter, assetFilter]);

  const hasFilters = Boolean(search.trim()) || feedFilter !== "all" || assetFilter !== "all";

  function openCreate() {
    setDraft(EMPTY_DRAFT);
    setFormError(null);
    setModalOpen(true);
  }

  function openEdit(route: RouteItem) {
    setDraft({
      editing: true,
      public_symbol: route.public_symbol,
      provider_symbol: route.provider_symbol,
      primary_feed_id: route.primary_feed_id,
      asset_type: route.asset_type,
      enabled: route.enabled,
      reassign: true,
    });
    setFormError(null);
    setModalOpen(true);
  }

  const columns = useMemo<LegacyColumnDef<RouteItem>[]>(
    () => [
      {
        accessorKey: "public_symbol",
        header: "Public symbol",
        cell: (info) => (
          <span className={styles.monoCell} style={{ fontWeight: 600 }}>
            {String(info.getValue())}
          </span>
        ),
      },
      {
        accessorKey: "provider_symbol",
        header: "Provider symbol",
        cell: (info) => (
          <span className={styles.monoCell} style={{ color: "var(--ink-secondary)" }}>
            {String(info.getValue())}
          </span>
        ),
      },
      {
        accessorKey: "primary_feed_id",
        header: "Primary feed",
        cell: (info) => <Badge variant="accent">{String(info.getValue())}</Badge>,
      },
      {
        accessorKey: "asset_type",
        header: "Asset",
        cell: (info) => <Badge variant="neutral">{String(info.getValue())}</Badge>,
      },
      {
        accessorKey: "enabled",
        header: "Status",
        cell: (info) => {
          const enabled = Boolean(info.getValue());
          return (
            <Badge variant={enabled ? "ok" : "neutral"}>
              {enabled ? "Active" : "Paused"}
            </Badge>
          );
        },
      },
      {
        accessorKey: "updated_at",
        header: "Updated",
        cell: (info) => (
          <span className={styles.monoCell} style={{ color: "var(--ink-muted)" }}>
            {formatAuditTimestamp(String(info.getValue()))}
          </span>
        ),
      },
      {
        id: "actions",
        enableSorting: false,
        header: "Actions",
        cell: ({ row }) => {
          const route = row.original;
          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Actions for ${route.public_symbol}`}
                >
                  <IconDots size={16} stroke={1.8} aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel>{route.public_symbol}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => openEdit(route)}>
                  <IconEdit size={15} stroke={1.8} aria-hidden="true" />
                  Edit route
                </DropdownMenuItem>
                <DropdownMenuItem
                  danger
                  onSelect={() => setDeleteTarget(route)}
                >
                  <IconTrash size={15} stroke={1.8} aria-hidden="true" />
                  Delete route
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
      },
    ],
    [],
  );

  const table = useLegacyTable({
    data: filteredData,
    columns,
    state: { sorting, pagination },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  async function handleSave(event: FormEvent) {
    event.preventDefault();
    setFormError(null);
    const pub = validatePublicSymbol(draft.public_symbol);
    if (!pub) {
      setFormError("Public symbol must be 1 to 32 uppercase letters, digits, or underscores.");
      return;
    }
    const prov = validateProviderSymbol(draft.provider_symbol);
    if (!prov) {
      setFormError("Provider symbol contains unsupported characters or exceeds 32 chars.");
      return;
    }
    const res = await onUpsertRoute({
      public_symbol: pub,
      provider_symbol: prov,
      primary_feed_id: draft.primary_feed_id,
      asset_type: draft.asset_type,
      enabled: draft.enabled,
      reassign: draft.reassign,
    });
    if (!res.ok) {
      setFormError(
        res.status === 409
          ? "Symbol is already assigned to another feed. Enable 'Reassign existing' to move it."
          : res.message || "Could not save symbol route.",
      );
      return;
    }
    setModalOpen(false);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const sym = deleteTarget.public_symbol;
    setDeleteTarget(null);
    await onDeleteRoute(sym);
  }

  function clearFilters() {
    setSearch("");
    setFeedFilter("all");
    setAssetFilter("all");
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  }

  const pageRows = table.getRowModel().rows;
  const pageCount = Math.max(1, table.getPageCount());

  return (
    <>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Symbol Routing</h1>
          <p className={styles.pageDesc}>
            Map public symbols to a single authoritative upstream feed so no two
            workers emit conflicting quotes.
          </p>
        </div>
        <Button variant="primary" onClick={openCreate}>
          <IconPlus size={15} stroke={2} aria-hidden="true" />
          Add symbol route
        </Button>
      </div>

      {error && (
        <div role="alert" className={`${styles.banner} ${styles.bannerErr}`}>
          <span>{error}</span>
          <Button variant="outline" size="sm" onClick={onRetry}>
            Retry
          </Button>
        </div>
      )}

      <div className={styles.toolbar}>
        <div className={styles.toolbarFilters}>
          <div className={styles.filterField}>
            <Label htmlFor="routes-search">Search routes</Label>
            <div className={styles.passwordWrap}>
              <Input
                id="routes-search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPagination((prev) => ({ ...prev, pageIndex: 0 }));
                }}
                placeholder="Symbol, provider, or feed..."
              />
            </div>
          </div>

          <div className={styles.filterFieldSelect}>
            <Label htmlFor="routes-feed-filter">Feed filter</Label>
            <Select
              value={feedFilter}
              onValueChange={(value) => {
                setFeedFilter(value);
                setPagination((prev) => ({ ...prev, pageIndex: 0 }));
              }}
            >
              <SelectTrigger id="routes-feed-filter">
                <SelectValue placeholder="All feeds" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All feeds</SelectItem>
                {ALLOWED_FEEDS.map((id) => (
                  <SelectItem key={id} value={id}>
                    {id}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className={styles.filterFieldSelect}>
            <Label htmlFor="routes-asset-filter">Asset class</Label>
            <Select
              value={assetFilter}
              onValueChange={(value) => {
                setAssetFilter(value);
                setPagination((prev) => ({ ...prev, pageIndex: 0 }));
              }}
            >
              <SelectTrigger id="routes-asset-filter">
                <SelectValue placeholder="All assets" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All assets</SelectItem>
                {ALLOWED_ASSETS.map((asset) => (
                  <SelectItem key={asset} value={asset}>
                    {asset}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Clear filters
          </Button>
        )}
      </div>

      {loading && routes.length === 0 ? (
        <div className={styles.stateBox} role="status">
          <p className={styles.stateBoxTitle}>Loading symbol routes...</p>
          <p className={styles.stateBoxDesc}>
            Fetching routing assignments from PostgreSQL.
          </p>
        </div>
      ) : filteredData.length === 0 ? (
        <div className={styles.stateBox}>
          <IconSearch size={20} stroke={1.6} aria-hidden="true" />
          <p className={styles.stateBoxTitle}>
            {routes.length === 0
              ? "No custom symbol routes yet"
              : "No routes match the current filter"}
          </p>
          <p className={styles.stateBoxDesc}>
            {routes.length === 0
              ? "Workers continue using their built-in default universes until custom overrides are added."
              : "Try clearing search terms or switching feed and asset filters."}
          </p>
          {routes.length === 0 ? (
            <Button variant="primary" size="sm" onClick={openCreate}>
              Add first symbol route
            </Button>
          ) : (
            <Button variant="secondary" size="sm" onClick={clearFilters}>
              Clear filters
            </Button>
          )}
        </div>
      ) : (
        <>
          <div className={`${styles.tableCard} ${styles.tableCardDesktop}`}>
            <div className={styles.tableScroll}>
              <table className={styles.dataTable}>
                <thead>
                  {table.getHeaderGroups().map((group) => (
                    <tr key={group.id}>
                      {group.headers.map((header) => {
                        const canSort = header.column.getCanSort();
                        const sortState = header.column.getIsSorted();
                        return (
                          <th key={header.id} scope="col">
                            {canSort ? (
                              <button
                                type="button"
                                className={styles.sortBtn}
                                onClick={header.column.getToggleSortingHandler()}
                              >
                                {flexRender(
                                  header.column.columnDef.header,
                                  header.getContext(),
                                )}
                                <SortGlyph state={sortState} />
                              </button>
                            ) : (
                              flexRender(
                                header.column.columnDef.header,
                                header.getContext(),
                              )
                            )}
                          </th>
                        );
                      })}
                    </tr>
                  ))}
                </thead>
                <tbody>
                  {pageRows.map((row) => (
                    <tr key={row.id}>
                      {row.getVisibleCells().map((cell) => (
                        <td key={cell.id}>
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className={styles.paginationBar}>
              <span>
                Showing {pageRows.length} of {filteredData.length} routes (page{" "}
                {pagination.pageIndex + 1} of {pageCount})
              </span>
              <div className={styles.paginationControls}>
                <Select
                  value={String(pagination.pageSize)}
                  onValueChange={(val) =>
                    setPagination({ pageIndex: 0, pageSize: Number(val) })
                  }
                >
                  <SelectTrigger
                    aria-label="Rows per page"
                    style={{ width: 122, minHeight: 32, whiteSpace: "nowrap" }}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10 / page</SelectItem>
                    <SelectItem value="25">25 / page</SelectItem>
                    <SelectItem value="50">50 / page</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!table.getCanPreviousPage()}
                  onClick={() => table.previousPage()}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!table.getCanNextPage()}
                  onClick={() => table.nextPage()}
                >
                  Next
                </Button>
              </div>
            </div>
          </div>

          <div className={styles.mobileCards} aria-label="Symbol routes list">
            {pageRows.map((row) => {
              const route = row.original;
              return (
                <article key={route.public_symbol} className={styles.mobileCard}>
                  <div className={styles.mobileCardHead}>
                    <span className={styles.monoCell} style={{ fontWeight: 600, fontSize: 14 }}>
                      {route.public_symbol}
                    </span>
                    <Badge variant={route.enabled ? "ok" : "neutral"}>
                      {route.enabled ? "Active" : "Paused"}
                    </Badge>
                  </div>
                  <div className={styles.mobileCardGrid}>
                    <div>
                      <div className={styles.statName}>Provider symbol</div>
                      <div className={styles.monoCell}>{route.provider_symbol}</div>
                    </div>
                    <div>
                      <div className={styles.statName}>Primary feed</div>
                      <div>{route.primary_feed_id}</div>
                    </div>
                    <div>
                      <div className={styles.statName}>Asset</div>
                      <div>{route.asset_type}</div>
                    </div>
                    <div>
                      <div className={styles.statName}>Updated</div>
                      <div className={styles.monoCell}>
                        {formatAuditTimestamp(route.updated_at)}
                      </div>
                    </div>
                  </div>
                  <div className={styles.mobileCardActions}>
                    <Button variant="secondary" onClick={() => openEdit(route)}>
                      <IconEdit size={15} stroke={1.8} aria-hidden="true" />
                      Edit
                    </Button>
                    <Button variant="danger" onClick={() => setDeleteTarget(route)}>
                      <IconTrash size={15} stroke={1.8} aria-hidden="true" />
                      Delete
                    </Button>
                  </div>
                </article>
              );
            })}
            <div className={styles.paginationBar} style={{ border: "1px solid var(--border-hairline)", borderRadius: "var(--radius-md)" }}>
              <span>
                Page {pagination.pageIndex + 1} of {pageCount} ({filteredData.length} total)
              </span>
              <div className={styles.paginationControls}>
                <Button
                  variant="outline"
                  disabled={!table.getCanPreviousPage()}
                  onClick={() => table.previousPage()}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  disabled={!table.getCanNextPage()}
                  onClick={() => table.nextPage()}
                >
                  Next
                </Button>
              </div>
            </div>
          </div>
        </>
      )}

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader closeLabel="Close route editor">
            <DialogTitle>
              {draft.editing ? `Edit ${draft.public_symbol}` : "Add symbol route"}
            </DialogTitle>
            <DialogDescription>
              Assign one primary upstream feed. Saving publishes updated DesiredFeedConfig
              to NATS KV when configured.
            </DialogDescription>
          </DialogHeader>

          <form className={styles.formStack} onSubmit={handleSave}>
            <div className={styles.formRow2}>
              <div>
                <Label htmlFor="draft-public-symbol">Public symbol</Label>
                <Input
                  id="draft-public-symbol"
                  value={draft.public_symbol}
                  disabled={draft.editing}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, public_symbol: e.target.value }))
                  }
                  placeholder="DXY"
                  required
                />
              </div>
              <div>
                <Label htmlFor="draft-provider-symbol">Provider symbol</Label>
                <Input
                  id="draft-provider-symbol"
                  value={draft.provider_symbol}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, provider_symbol: e.target.value }))
                  }
                  placeholder="DX-Y.NYB"
                  required
                />
              </div>
            </div>

            <div className={styles.formRow2}>
              <div>
                <Label htmlFor="draft-feed">Primary feed</Label>
                <Select
                  value={draft.primary_feed_id}
                  onValueChange={(value) =>
                    setDraft((prev) => ({ ...prev, primary_feed_id: value }))
                  }
                >
                  <SelectTrigger id="draft-feed">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ALLOWED_FEEDS.map((id) => (
                      <SelectItem key={id} value={id}>
                        {id}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="draft-asset">Asset class</Label>
                <Select
                  value={draft.asset_type}
                  onValueChange={(value) =>
                    setDraft((prev) => ({ ...prev, asset_type: value }))
                  }
                >
                  <SelectTrigger id="draft-asset">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ALLOWED_ASSETS.map((asset) => (
                      <SelectItem key={asset} value={asset}>
                        {asset}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className={styles.switchGroup} style={{ paddingTop: 4 }}>
              <label className={styles.switchLabel} htmlFor="draft-enabled-switch">
                <Switch
                  id="draft-enabled-switch"
                  checked={draft.enabled}
                  onCheckedChange={(checked) =>
                    setDraft((prev) => ({ ...prev, enabled: checked }))
                  }
                />
                <span>Route enabled</span>
              </label>

              <label className={styles.switchLabel} htmlFor="draft-reassign-switch">
                <Switch
                  id="draft-reassign-switch"
                  checked={draft.reassign}
                  onCheckedChange={(checked) =>
                    setDraft((prev) => ({ ...prev, reassign: checked }))
                  }
                />
                <span>Reassign existing</span>
              </label>
            </div>

            {formError && (
              <div role="alert" className={`${styles.banner} ${styles.bannerErr}`}>
                {formError}
              </div>
            )}

            <DialogFooter>
              <Button variant="secondary" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={busy}>
                {busy ? "Saving..." : draft.editing ? "Save changes" : "Create route"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent>
          <DialogHeader closeLabel="Cancel delete">
            <DialogTitle>Delete route {deleteTarget?.public_symbol}?</DialogTitle>
            <DialogDescription>
              This removes the custom routing rule for {deleteTarget?.public_symbol} from{" "}
              {deleteTarget?.primary_feed_id}. The event is recorded in the audit trail.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={() => void confirmDelete()}>
              Delete route
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
