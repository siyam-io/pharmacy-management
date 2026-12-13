import Link from "next/link";
import { ShoppingBag, UserCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Currency } from "@/components/ui/currency";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { CustomerDashboardSummary } from "@/services/customer-dashboard.service";

interface CustomerDashboardProps {
  customerName: string;
  summary: CustomerDashboardSummary;
}

export function CustomerDashboard({ customerName, summary }: CustomerDashboardProps) {
  const kpis = [
    { label: "Total Orders", value: String(summary.totalOrders), isCurrency: false },
    { label: "Total Spent", value: summary.totalSpent, isCurrency: true },
    { label: "Active Orders", value: String(summary.activeOrders), isCurrency: false },
    { label: "Delivered Orders", value: String(summary.deliveredOrders), isCurrency: false },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            Welcome back, {customerName}
          </h1>
          <p className="text-sm text-muted-foreground">
            Overview of your pharmacy orders, spending, and delivery status.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/profile">
            <Button variant="outline" size="sm">
              <UserCircle className="h-4 w-4" strokeWidth={1.5} />
              Profile & History
            </Button>
          </Link>
          <Link href="/shop">
            <Button size="sm">
              <ShoppingBag className="h-4 w-4" strokeWidth={1.5} />
              Shop Medicines
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((item) => (
          <Card key={item.label}>
            <CardContent className="p-5">
              <p className="text-xs font-medium text-muted-foreground">{item.label}</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                {item.isCurrency ? (
                  <Currency amount={item.value as number} />
                ) : (
                  item.value
                )}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-base">Recent Orders</CardTitle>
          <Link href="/profile" className="text-xs font-medium text-primary hover:underline">
            View full history
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          {summary.recentOrders.length === 0 ? (
            <p className="px-6 py-8 text-center text-sm text-muted-foreground">
              You have not placed any orders yet.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {summary.recentOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-mono text-xs tabular-nums">{order.invoiceNo}</TableCell>
                    <TableCell className="text-xs text-muted-foreground tabular-nums">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="tabular-nums">{order.itemCount}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {order.paymentMethod} ({order.paymentStatus})
                    </TableCell>
                    <TableCell>
                      <Badge variant={order.orderStatus === "CANCELLED" ? "danger" : "default"}>
                        {order.orderStatus}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium tabular-nums">
                      <Currency amount={order.totalAmount} />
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
