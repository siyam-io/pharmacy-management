"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PaginationProps {
  page: number;
  totalPages: number;
  total?: number;
  limit?: number;
  onPageChange: (page: number) => void;
}

export function Pagination({
  page,
  totalPages,
  total,
  limit = 15,
  onPageChange,
}: PaginationProps) {
  if (totalPages <= 1 && total === undefined) return null;

  const start = total && total > 0 ? (page - 1) * limit + 1 : 0;
  const end = total ? Math.min(page * limit, total) : 0;

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 pt-2 tabular-nums">
      <p className="text-xs text-muted-foreground">
        {total !== undefined
          ? `Showing ${start}–${end} of ${total} (Page ${page} of ${totalPages})`
          : `Page ${page} of ${totalPages}`}
      </p>
      {totalPages > 1 && (
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </Button>
        </div>
      )}
    </div>
  );
}
