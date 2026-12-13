"use client";

import * as React from "react";
import { Currency } from "@/components/ui/currency";
import { Modal } from "@/components/ui/modal";
import type { CustomerDTO, SaleDTO } from "@/types/sales";

interface CustomerHistoryModalProps {
  customer: CustomerDTO | null;
  onClose: () => void;
}

export function CustomerHistoryModal({ customer, onClose }: CustomerHistoryModalProps) {
  const [orders, setOrders] = React.useState<SaleDTO[] | null>(null);

  React.useEffect(() => {
    if (!customer) return;
    let active = true;
    fetch(`/api/admin/customers/${customer.id}`)
      .then((r) => (r.ok ? r.json() : { orders: [] }))
      .then((d: { orders?: SaleDTO[] }) => {
        if (active) setOrders(d.orders ?? []);
      })
      .catch(() => {
        if (active) setOrders([]);
      });
    return () => { active = false; };
  }, [customer]);

  if (!customer) return null;
  const loading = orders === null;
  const orderList = orders ?? [];

  return (
    <Modal
      isOpen={Boolean(customer)}
      onClose={onClose}
      title={`${customer.name} — Purchase History`}
      description={`${customer.email}${customer.phone ? ` · ${customer.phone}` : ""}`}
      className="max-w-2xl"
    >
      {loading ? (
        <div className="space-y-2 py-6">
          <div className="h-16 animate-pulse rounded-md bg-muted" />
          <div className="h-16 animate-pulse rounded-md bg-muted" />
        </div>
      ) : orderList.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">No purchases recorded for this customer yet.</p>
      ) : (
        <div className="max-h-[60vh] space-y-3 overflow-y-auto pr-1">
          {orderList.map((order) => (
            <div key={order.id} className="space-y-2 rounded-md border border-border p-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono font-semibold text-foreground">{order.invoiceNo}</span>
                  <span className="ml-2 text-muted-foreground tabular-nums">{new Date(order.createdAt).toLocaleString()}</span>
                </div>
                <span className="font-medium text-foreground">
                  {order.source} · {order.orderStatus} · <Currency amount={order.totalAmount} className="text-primary" />
                </span>
              </div>
              <div className="space-y-1 border-t border-border pt-2 text-muted-foreground">
                {order.items.map((item) => (
                  <div key={item.id} className="flex justify-between">
                    <span>{item.medicineName} × {item.quantity} ({item.unitMode}, {item.piecesDeducted} pcs)</span>
                    <Currency amount={item.subtotal} className="text-foreground" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
}
