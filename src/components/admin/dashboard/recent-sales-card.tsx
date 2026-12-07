import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import type { RecentSaleStat } from "@/types/reports";

interface RecentSalesCardProps {
  sales: RecentSaleStat[];
}

export function RecentSalesCard({ sales }: RecentSalesCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-base">Recent Sales</CardTitle>
        <Link
          href="/admin/sales"
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          View All <ArrowRight className="h-3 w-3" strokeWidth={1.5} />
        </Link>
      </CardHeader>
      <CardContent>
        {sales.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No sales recorded yet.
          </p>
        ) : (
          <div className="divide-y divide-border rounded-md border border-border">
            {sales.map((sale) => (
              <div
                key={sale.id}
                className="flex items-center justify-between px-3.5 py-2.5 text-sm tabular-nums"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-medium text-foreground">
                      {sale.invoiceNo}
                    </span>
                    <Badge variant={sale.source === "POS" ? "info" : "default"}>
                      {sale.source}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {sale.customerName} · {new Date(sale.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-foreground">
                    {formatCurrency(sale.totalAmount)}
                  </p>
                  <Badge variant={sale.paymentStatus === "PAID" ? "success" : "warning"}>
                    {sale.paymentStatus}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
