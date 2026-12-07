"use client";

import * as React from "react";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { formatCurrency } from "@/lib/utils";
import type { SystemSettingsDTO } from "@/lib/validations/settings";
import type { SaleDTO } from "@/types/sales";

interface InvoiceReceiptModalProps {
  sale: SaleDTO | null;
  settings: SystemSettingsDTO;
  onClose: () => void;
}

export function InvoiceReceiptModal({
  sale,
  settings,
  onClose,
}: InvoiceReceiptModalProps) {
  if (!sale) return null;

  return (
    <Modal
      isOpen={Boolean(sale)}
      onClose={onClose}
      title={`Invoice ${sale.invoiceNo}`}
      className="max-w-md"
    >
      <div className="print-receipt space-y-4 text-sm">
        <div className="border-b border-border pb-3 text-center">
          <h3 className="text-lg font-bold">{settings.pharmacyName}</h3>
          {settings.address && <p className="text-xs text-muted-foreground">{settings.address}</p>}
          {settings.phone && <p className="text-xs text-muted-foreground">Tel: {settings.phone}</p>}
        </div>

        <div className="flex justify-between text-xs text-muted-foreground">
          <div>
            <p>Invoice: <span className="font-mono font-semibold text-foreground">{sale.invoiceNo}</span></p>
            <p>Customer: {sale.customerName ?? "Walk-in"}</p>
          </div>
          <div className="text-right">
            <p>{new Date(sale.createdAt).toLocaleString()}</p>
            <p>{sale.paymentMethod} • {sale.paymentStatus}</p>
          </div>
        </div>

        <div className="border-y border-border py-2 space-y-1.5">
          {sale.items.map((item) => (
            <div key={item.id} className="flex justify-between text-xs">
              <span>
                {item.medicineName} × {item.quantity}
              </span>
              <span className="font-medium">{formatCurrency(item.subtotal)}</span>
            </div>
          ))}
        </div>

        <div className="space-y-1 text-xs">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{formatCurrency(sale.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>Discount</span>
            <span>-{formatCurrency(sale.discount)}</span>
          </div>
          <div className="flex justify-between">
            <span>Tax</span>
            <span>{formatCurrency(sale.tax)}</span>
          </div>
          <div className="flex justify-between border-t border-border pt-1.5 text-sm font-bold">
            <span>Total</span>
            <span>{formatCurrency(sale.totalAmount)}</span>
          </div>
        </div>
      </div>

      <div className="no-print mt-4 flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>Close</Button>
        <Button onClick={() => window.print()}>
          <Printer className="h-4 w-4" />
          Print Receipt
        </Button>
      </div>
    </Modal>
  );
}
