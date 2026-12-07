"use client";

import * as React from "react";
import { Printer } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { formatCurrency } from "@/lib/utils";
import type { SaleDTO } from "@/types/sales";

interface SaleDetailModalProps {
  sale: SaleDTO | null;
  onClose: () => void;
  onUpdated: () => void;
  onPrint: (sale: SaleDTO) => void;
}

const ORDER_STATUSES = [
  { label: "Pending", value: "PENDING" },
  { label: "Confirmed", value: "CONFIRMED" },
  { label: "Processing", value: "PROCESSING" },
  { label: "Delivered", value: "DELIVERED" },
  { label: "Cancelled", value: "CANCELLED" },
];

const PAYMENT_STATUSES = [
  { label: "Pending", value: "PENDING" },
  { label: "Paid", value: "PAID" },
  { label: "Failed", value: "FAILED" },
  { label: "Cancelled", value: "CANCELLED" },
];

export function SaleDetailModal({ sale, onClose, onUpdated, onPrint }: SaleDetailModalProps) {
  const [orderStatus, setOrderStatus] = React.useState(sale?.orderStatus ?? "PENDING");
  const [paymentStatus, setPaymentStatus] = React.useState(sale?.paymentStatus ?? "PENDING");
  const [saving, setSaving] = React.useState(false);

  if (!sale) return null;

  const handleSaveStatus = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/sales/${sale.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderStatus, paymentStatus }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(data.error ?? "Failed to update status");
        return;
      }
      toast.success("Sale status updated");
      onUpdated();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isOpen={Boolean(sale)} onClose={onClose} title={`Sale ${sale.invoiceNo}`} className="max-w-2xl">
      <div className="space-y-4 text-sm">
        <div className="grid gap-3 rounded-lg border border-border bg-muted/40 p-3 sm:grid-cols-2">
          <div>
            <p className="text-xs text-muted-foreground">Customer</p>
            <p className="font-medium">{sale.customerName ?? "Walk-in"}</p>
            {sale.customerPhone && <p className="text-xs text-muted-foreground">{sale.customerPhone}</p>}
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Total Amount</p>
            <p className="text-lg font-semibold text-foreground tabular-nums">{formatCurrency(sale.totalAmount)}</p>
            {sale.deliveryCharge > 0 && (
              <p className="text-xs text-muted-foreground tabular-nums">
                Includes {formatCurrency(sale.deliveryCharge)} ({sale.deliveryZone === "INSIDE_DHAKA" ? "Inside Dhaka" : "Outside Dhaka"})
              </p>
            )}
          </div>
        </div>

        <div className="max-h-48 space-y-1.5 overflow-y-auto rounded-lg border border-border p-3">
          {sale.items.map((item) => (
            <div key={item.id} className="flex justify-between text-xs">
              <span>{item.medicineName} (Batch: {item.batchNumber}) × {item.quantity}</span>
              <span className="font-medium">{formatCurrency(item.subtotal)}</span>
            </div>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Select label="Order Status" options={ORDER_STATUSES} value={orderStatus} onChange={(e) => setOrderStatus(e.target.value as SaleDTO["orderStatus"])} />
          <Select label="Payment Status" options={PAYMENT_STATUSES} value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value as SaleDTO["paymentStatus"])} />
        </div>

        <div className="flex flex-wrap justify-between gap-2 pt-2">
          <Button variant="outline" onClick={() => onPrint(sale)}>
            <Printer className="h-4 w-4" /> Print Invoice
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>Close</Button>
            <Button onClick={handleSaveStatus} isLoading={saving}>Update Status</Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
