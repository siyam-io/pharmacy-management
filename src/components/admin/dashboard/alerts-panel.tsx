import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AlertBatchItem } from "@/types/reports";

interface AlertsPanelProps {
  expiringBatches: AlertBatchItem[];
  lowStockCount: number;
}

export function AlertsPanel({ expiringBatches, lowStockCount }: AlertsPanelProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-base">Expiry & Stock Alerts</CardTitle>
        <Link
          href="/admin/stock"
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          Manage Stock <ArrowRight className="h-3 w-3" strokeWidth={1.5} />
        </Link>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between rounded-md border border-amber-500/25 bg-amber-500/5 px-3.5 py-2.5 text-sm tabular-nums">
          <span className="font-medium text-amber-700 dark:text-amber-400">
            {lowStockCount} medicine(s) below stock threshold
          </span>
          <Link href="/admin/purchases" className="text-xs font-medium text-primary hover:underline">
            Restock
          </Link>
        </div>

        {expiringBatches.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">
            No batches expiring within 30 days.
          </p>
        ) : (
          <div className="divide-y divide-border rounded-md border border-border">
            {expiringBatches.map((batch) => (
              <div
                key={batch.id}
                className="flex items-center justify-between px-3.5 py-2.5 text-sm tabular-nums"
              >
                <div>
                  <p className="font-medium text-foreground">{batch.medicineName}</p>
                  <p className="text-xs text-muted-foreground">
                    Batch {batch.batchNumber} · {batch.quantity} left
                  </p>
                </div>
                <Badge variant="warning">
                  Exp {new Date(batch.expiryDate).toLocaleDateString()}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
