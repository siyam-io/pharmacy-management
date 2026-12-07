"use client";

import * as React from "react";
import { ScrollText } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/ui/search-input";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { ActivityLogDTO } from "@/services/audit.service";
import type { PaginatedResult } from "@/types/pagination";

const ENTITIES = [
  { label: "All Entities", value: "" },
  { label: "Auth", value: "Auth" },
  { label: "Order", value: "Order" },
  { label: "Sale", value: "Sale" },
  { label: "Medicine", value: "Medicine" },
  { label: "Batch", value: "Batch" },
  { label: "Category", value: "Category" },
  { label: "Purchase", value: "Purchase" },
  { label: "Customer", value: "Customer" },
  { label: "Expense", value: "Expense" },
  { label: "Staff", value: "Staff" },
  { label: "Settings", value: "Settings" },
  { label: "Profile", value: "Profile" },
];

export function LogsManager({ initialData }: { initialData: PaginatedResult<ActivityLogDTO> }) {
  const [data, setData] = React.useState(initialData);
  const [search, setSearch] = React.useState("");
  const [entity, setEntity] = React.useState("");

  const loadLogs = React.useCallback(async (q: string, ent: string, p: number) => {
    const params = new URLSearchParams({ page: String(p), limit: String(initialData.limit) });
    if (q) params.set("search", q);
    if (ent) params.set("entity", ent);
    const res = await fetch(`/api/admin/logs?${params.toString()}`);
    if (res.ok) setData((await res.json()) as PaginatedResult<ActivityLogDTO>);
  }, [initialData.limit]);

  return (
    <div className="space-y-6">
      <PageHeader title="Activity Logs" subtitle="Audit trail of admin operations, staff actions, and customer events." />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput value={search} onChange={(v) => { setSearch(v); void loadLogs(v, entity, 1); }} placeholder="Search user, action, or summary..." />
        <div className="w-full sm:w-48">
          <Select options={ENTITIES} value={entity} onChange={(e) => { setEntity(e.target.value); void loadLogs(search, e.target.value, 1); }} />
        </div>
      </div>

      {data.items.length === 0 ? (
        <EmptyState icon={<ScrollText className="h-5 w-5" strokeWidth={1.5} />} title="No activity logs yet" description="Actions across the storefront and admin panel will appear here." />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Time</TableHead>
              <TableHead>Actor</TableHead>
              <TableHead>Entity</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Summary</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.items.map((log) => (
              <TableRow key={log.id}>
                <TableCell className="text-xs text-muted-foreground tabular-nums whitespace-nowrap">
                  {new Date(log.createdAt).toLocaleString()}
                </TableCell>
                <TableCell>
                  <p className="text-xs font-medium text-foreground">{log.actorName ?? "Guest / System"}</p>
                  {log.actorEmail && <p className="text-[11px] text-muted-foreground">{log.actorEmail} {log.actorRole ? `· ${log.actorRole}` : ""}</p>}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">{log.entity}</TableCell>
                <TableCell className="font-mono text-xs text-foreground">{log.action}</TableCell>
                <TableCell className="text-sm text-foreground">{log.summary}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <Pagination page={data.page} totalPages={data.totalPages} total={data.total} limit={data.limit} onPageChange={(p) => void loadLogs(search, entity, p)} />
    </div>
  );
}
