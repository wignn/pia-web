"use client";

import {
  IconArrowDown,
  IconArrowsUpDown,
  IconArrowUp,
  IconEye,
  IconHistory,
} from "@tabler/icons-react";
import { flexRender, type SortingState } from "@tanstack/react-table";
import {
  type LegacyColumnDef,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useLegacyTable,
} from "@tanstack/react-table/legacy";
import { useMemo, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { Input, Label } from "@/components/ui/Input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/Select";
import { type AuditItem, formatAuditTimestamp } from "@/lib/adminIngestion";
import styles from "./admin-dashboard.module.css";

interface AuditWorkspaceProps {
  items: AuditItem[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

function actionVariant(action: string): "ok" | "warn" | "err" | "accent" | "neutral" {
  if (action.includes("delete")) return "err";
  if (action.includes("upload") || action.includes("restart")) return "warn";
  if (action.includes("upsert") || action.includes("update")) return "accent";
  return "neutral";
}

function SortGlyph({ state }: { state: false | "asc" | "desc" }) {
  if (state === "asc") return <IconArrowUp size={13} stroke={2} aria-hidden="true" />;
  if (state === "desc") {
    return <IconArrowDown size={13} stroke={2} aria-hidden="true" />;
  }
  return <IconArrowsUpDown size={13} stroke={1.6} aria-hidden="true" />;
}

export function AuditWorkspace({ items, loading, error, onRetry }: AuditWorkspaceProps) {
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [sorting, setSorting] = useState<SortingState>([
    { id: "created_at", desc: true },
  ]);
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [inspectItem, setInspectItem] = useState<AuditItem | null>(null);

  const uniqueActions = useMemo(
    () => Array.from(new Set(items.map((item) => item.action))).sort(),
    [items],
  );

  const filteredData = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (actionFilter !== "all" && item.action !== actionFilter) return false;
      if (!q) return true;
      return (
        item.action.toLowerCase().includes(q) ||
        item.target.toLowerCase().includes(q) ||
        item.actor.toLowerCase().includes(q)
      );
    });
  }, [items, search, actionFilter]);

  const hasFilters = Boolean(search.trim()) || actionFilter !== "all";

  const columns = useMemo<LegacyColumnDef<AuditItem>[]>(
    () => [
      {
        accessorKey: "created_at",
        header: "Timestamp",
        cell: (info) => (
          <span className={styles.monoCell} style={{ color: "var(--ink-secondary)" }}>
            {formatAuditTimestamp(String(info.getValue()))}
          </span>
        ),
      },
      {
        accessorKey: "action",
        header: "Action",
        cell: (info) => {
          const val = String(info.getValue());
          return <Badge variant={actionVariant(val)}>{val}</Badge>;
        },
      },
      {
        accessorKey: "target",
        header: "Target",
        cell: (info) => (
          <span className={styles.monoCell} style={{ fontWeight: 600 }}>
            {String(info.getValue())}
          </span>
        ),
      },
      {
        accessorKey: "actor",
        header: "Actor",
        cell: (info) => (
          <span className={styles.monoCell} style={{ color: "var(--ink-muted)" }}>
            {String(info.getValue())}
          </span>
        ),
      },
      {
        id: "diff",
        enableSorting: false,
        header: "Details",
        cell: ({ row }) => (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setInspectItem(row.original)}
          >
            <IconEye size={14} stroke={1.8} aria-hidden="true" />
            Inspect diff
          </Button>
        ),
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

  const pageRows = table.getRowModel().rows;
  const pageCount = Math.max(1, table.getPageCount());

  function clearFilters() {
    setSearch("");
    setActionFilter("all");
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  }

  return (
    <>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Audit Trail</h1>
          <p className={styles.pageDesc}>
            Review recent administrative mutations persisted in
            platform.ingestion_audit_log (latest 100 events).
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

      <div className={styles.toolbar}>
        <div className={styles.toolbarFilters}>
          <div className={styles.filterField}>
            <Label htmlFor="audit-search">Search events</Label>
            <Input
              id="audit-search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPagination((prev) => ({ ...prev, pageIndex: 0 }));
              }}
              placeholder="Action, target, or actor..."
            />
          </div>
          <div className={styles.filterFieldSelect}>
            <Label htmlFor="audit-action-filter">Action filter</Label>
            <Select
              value={actionFilter}
              onValueChange={(value) => {
                setActionFilter(value);
                setPagination((prev) => ({ ...prev, pageIndex: 0 }));
              }}
            >
              <SelectTrigger id="audit-action-filter">
                <SelectValue placeholder="All actions" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All actions</SelectItem>
                {uniqueActions.map((act) => (
                  <SelectItem key={act} value={act}>
                    {act}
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

      {loading && items.length === 0 ? (
        <div className={styles.stateBox} role="status">
          <p className={styles.stateBoxTitle}>Loading audit trail...</p>
          <p className={styles.stateBoxDesc}>Querying recent control plane mutations.</p>
        </div>
      ) : filteredData.length === 0 ? (
        <div className={styles.stateBox}>
          <IconHistory size={20} stroke={1.6} aria-hidden="true" />
          <p className={styles.stateBoxTitle}>
            {items.length === 0
              ? "No audit events recorded yet"
              : "No events match the current filter"}
          </p>
          <p className={styles.stateBoxDesc}>
            {items.length === 0
              ? "Feed toggles, restarts, route changes, and credential rotations appear here automatically."
              : "Clear search or action filters to see all recorded entries."}
          </p>
          {hasFilters && (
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
                Showing {pageRows.length} of {filteredData.length} events (page{" "}
                {pagination.pageIndex + 1} of {pageCount})
              </span>
              <div className={styles.paginationControls}>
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

          <div className={styles.mobileCards} aria-label="Audit trail events">
            {pageRows.map((row) => {
              const entry = row.original;
              return (
                <article key={entry.id} className={styles.mobileCard}>
                  <div className={styles.mobileCardHead}>
                    <Badge variant={actionVariant(entry.action)}>{entry.action}</Badge>
                    <span className={styles.monoCell} style={{ color: "var(--ink-muted)" }}>
                      {formatAuditTimestamp(entry.created_at)}
                    </span>
                  </div>
                  <div className={styles.mobileCardGrid}>
                    <div>
                      <div className={styles.statName}>Target</div>
                      <div className={styles.monoCell}>{entry.target}</div>
                    </div>
                    <div>
                      <div className={styles.statName}>Actor</div>
                      <div className={styles.monoCell}>{entry.actor}</div>
                    </div>
                  </div>
                  <div className={styles.mobileCardActions}>
                    <Button variant="secondary" onClick={() => setInspectItem(entry)}>
                      <IconEye size={15} stroke={1.8} aria-hidden="true" />
                      Inspect diff
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      <Dialog
        open={Boolean(inspectItem)}
        onOpenChange={(open) => !open && setInspectItem(null)}
      >
        <DialogContent>
          {inspectItem && (
            <>
              <DialogHeader closeLabel="Close diff inspector">
                <DialogTitle>{inspectItem.action}</DialogTitle>
                <DialogDescription>
                  Target {inspectItem.target} by {inspectItem.actor} at{" "}
                  {formatAuditTimestamp(inspectItem.created_at)}
                </DialogDescription>
              </DialogHeader>
              <div className={styles.formStack}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 13, color: "var(--ink-secondary)" }}>
                    diff_summary
                  </span>
                  <CopyButton
                    text={JSON.stringify(inspectItem.diff_summary ?? {}, null, 2)}
                    label="Copy JSON"
                    copiedLabel="Copied"
                  />
                </div>
                <pre className={styles.codeBlock}>
                  {JSON.stringify(inspectItem.diff_summary ?? {}, null, 2)}
                </pre>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
