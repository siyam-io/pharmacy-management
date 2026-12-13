import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Currency } from "@/components/ui/currency";
import type { SaleDTO } from "@/types/sales";

export function CustomerOrderHistory({ orders }: { orders: SaleDTO[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Order & Purchase History ({orders.length})</CardTitle>
      </CardHeader>
      <CardContent>
        {orders.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            You have not placed any orders yet.
          </p>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <div key={order.id} className="space-y-2 rounded-md border border-border p-3.5 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs font-semibold text-foreground">{order.invoiceNo}</span>
                    <span className="ml-2 text-xs text-muted-foreground tabular-nums">
                      {new Date(order.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="text-muted-foreground">{order.paymentMethod} · {order.paymentStatus}</span>
                    <span className="rounded border border-border px-2 py-0.5 font-medium text-foreground">
                      {order.orderStatus}
                    </span>
                  </div>
                </div>
                <div className="space-y-1 border-t border-border pt-2 text-xs text-muted-foreground">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex justify-between">
                      <span>{item.medicineName} × {item.quantity} ({item.unitMode})</span>
                      <Currency amount={item.subtotal} className="font-medium text-foreground" />
                    </div>
                  ))}
                </div>
                <div className="flex justify-between border-t border-border pt-2 text-xs font-semibold text-foreground">
                  <span>Total {order.deliveryCharge > 0 ? `(incl. delivery)` : ""}</span>
                  <Currency amount={order.totalAmount} className="text-primary" />
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
