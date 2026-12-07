"use client";

import * as React from "react";
import { Printer } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { formatCurrency } from "@/lib/utils";
import type { SaleDTO } from "@/types/sales";

interface SaleDetailModalProps {
  sale: SaleDTO | null;
  canDelete?: boolean;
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

export function SaleDetailModal({ sale, canDelete = true, onClose, onUpdated, onPrint }: SaleDetailModalProps) {
  const [customerName, setCustomerName] = React.useState(sale?.customerName ?? "");
  const [customerPhone, setCustomerPhone] = React.useState(sale?.customerPhone ?? "");
  const [shippingAddress, setShippingAddress] = React.useState(sale?.shippingAddress ?? "");
  const [orderStatus, setOrderStatus] = React.useState(sale?.orderStatus ?? "PENDING");
  const [paymentStatus, setPaymentStatus] = React.useState(sale?.paymentStatus ?? "PENDING");
  const [saving, setSaving] = React.useState(false);

  if (!sale) return null;

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/sales/${sale.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerName, customerPhone, shippingAddress, orderStatus, paymentStatus }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(data.error ?? "Failed to update sale");
        return;
      }
      toast.success("Sale updated");
      onUpdated();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/sales/${sale.id}`, { method: "DELETE" });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(data.error ?? "Failed to delete sale");
        return;
      }
      toast.success("Sale deleted & stock restored");
      onUpdated();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isOpen={Boolean(sale)} onClose={onClose} title={`Sale ${sale.invoiceNo}`} className="max-w-2xl">
      <div className="space-y-4 text-sm">
        <div className="grid gap-3 sm:grid-cols-2">
          <Input label="Customer Name" value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
          <Input label="Customer Phone" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} />
        </div>
        <Input label="Shipping Address" value={shippingAddress} onChange={(e) => setShippingAddress(e.target.value)} />

        <div className="max-h-36 space-y-1.5 overflow-y-auto rounded-md border border-border p-3 tabular-nums">
          {sale.items.map((item) => (
            <div key={item.id} className="flex justify-between text-xs">
              <span>{item.medicineName} ({item.unitMode}, Batch: {item.batchNumber}) × {item.quantity}</span>
              <span className="font-medium">{formatCurrency(item.subtotal)}</span>
            </div>
          ))}
          <div className="flex justify-between border-t border-border pt-1.5 text-xs font-semibold">
            <span>Total ({sale.deliveryCharge > 0 ? `incl. ${formatCurrency(sale.deliveryCharge)} delivery` : "no delivery fee"})</span>
            <span>{formatCurrency(sale.totalAmount)}</span>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Select label="Order Status" options={ORDER_STATUSES} value={orderStatus} onChange={(e) => setOrderStatus(e.target.value as SaleDTO["orderStatus"])} />
          <Select label="Payment Status" options={PAYMENT_STATUSES} value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value as SaleDTO["paymentStatus"])} />
        </div>

        <div className="flex flex-wrap justify-between gap-2 pt-2">
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => onPrint(sale)}><Printer className="h-4 w-4" strokeWidth={1.5} /> Print</Button>
            {canDelete && <Button variant="danger" onClick={handleDelete} isLoading={saving}>Delete Sale</Button>}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>Close</Button>
            <Button onClick={handleSave} isLoading={saving}>Save Changes</Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
