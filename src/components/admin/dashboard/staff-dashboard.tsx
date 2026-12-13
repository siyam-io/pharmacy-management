import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Currency } from "@/components/ui/currency";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { StaffPerformanceSummary } from "@/services/staff-dashboard.service";

interface StaffDashboardProps {
  staffName: string;
  summary: StaffPerformanceSummary;
}

export function StaffDashboard({ staffName, summary }: StaffDashboardProps) {
  const kpis = [
    {
      label: "Today's Sales",
      amount: summary.todaySalesTotal,
      sub: `${summary.todaySalesCount} invoices today`,
    },
    {
      label: "This Month's Sales",
      amount: summary.monthSalesTotal,
      sub: `${summary.monthSalesCount} invoices this month`,
    },
    {
      label: "All-Time Sales",
      amount: summary.allTimeSalesTotal,
      sub: `${summary.allTimeSalesCount} total invoices`,
    },
    {
      label: "Average Ticket",
      amount: summary.averageOrderValue,
      sub: "Per completed sale",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            Staff Performance — {staffName}
          </h1>
          <p className="text-sm text-muted-foreground">
            Your personal counter sales summary and recent invoices.
          </p>
        </div>
        <Link href="/admin/pos">
          <Button size="sm">
            <ShoppingCart className="h-4 w-4" strokeWidth={1.5} />
            Open POS Panel
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((item) => (
          <Card key={item.label}>
            <CardContent className="p-5">
              <p className="text-xs font-medium text-muted-foreground">{item.label}</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                <Currency amount={item.amount} />
              </p>
              <p className="mt-1 text-xs text-muted-foreground tabular-nums">{item.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-base">Your Recent Sales</CardTitle>
          <Link href="/admin/sales" className="text-xs font-medium text-primary hover:underline">
            View all my sales
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          {summary.recentSales.length === 0 ? (
            <p className="px-6 py-8 text-center text-sm text-muted-foreground">
              No sales recorded under your account yet.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {summary.recentSales.map((sale) => (
                  <TableRow key={sale.id}>
                    <TableCell className="font-mono text-xs tabular-nums">{sale.invoiceNo}</TableCell>
                    <TableCell>{sale.customerName}</TableCell>
                    <TableCell className="text-xs text-muted-foreground tabular-nums">
                      {new Date(sale.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Badge variant={sale.orderStatus === "CANCELLED" ? "danger" : "default"}>
                        {sale.orderStatus}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium tabular-nums">
                      <Currency amount={sale.totalAmount} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
