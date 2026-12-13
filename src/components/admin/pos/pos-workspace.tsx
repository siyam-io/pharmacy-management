"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { InvoiceReceiptModal } from "@/components/admin/pos/invoice-receipt-modal";
import { PosCartPanel } from "@/components/admin/pos/pos-cart-panel";
import { PosMedicineGrid } from "@/components/admin/pos/pos-medicine-grid";
import { usePosCartStore } from "@/store/pos-cart.store";
import type { SystemSettingsDTO } from "@/lib/validations/settings";
import type { CategoryDTO, MedicineDTO } from "@/types/inventory";
import type { SaleDTO } from "@/types/sales";

interface PosWorkspaceProps {
  initialMedicines: MedicineDTO[];
  categories: CategoryDTO[];
  settings: SystemSettingsDTO;
  editingSale?: SaleDTO | null;
}

export function PosWorkspace({
  initialMedicines,
  categories,
  settings,
  editingSale,
}: PosWorkspaceProps) {
  const router = useRouter();
  const [medicines, setMedicines] = React.useState<MedicineDTO[]>(initialMedicines);
  const [submitting, setSubmitting] = React.useState(false);
  const [completedSale, setCompletedSale] = React.useState<SaleDTO | null>(null);
  const { items, discount, customerId, customerName, customerPhone, addItem, loadFromSale, clearCart } =
    usePosCartStore();

  React.useEffect(() => {
    if (editingSale) {
      loadFromSale(editingSale, initialMedicines);
    }
  }, [editingSale, initialMedicines, loadFromSale]);

  const refreshMedicines = async () => {
    const res = await fetch("/api/admin/medicines?pageSize=50");
    if (res.ok) {
      const data = (await res.json()) as { items: MedicineDTO[] };
      setMedicines(data.items);
    }
  };

  const handleCheckout = async () => {
    setSubmitting(true);
    try {
      const isEditing = Boolean(editingSale);
      const res = await fetch(isEditing ? `/api/admin/sales/${editingSale!.id}` : "/api/admin/sales", {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ medicineId: i.medicineId, unitMode: i.unitMode, quantity: i.quantity })),
          discount,
          customerId,
          customerName,
          customerPhone,
        }),
      });
      const data = (await res.json()) as { sale?: SaleDTO; error?: string };

      if (!res.ok || !data.sale) {
        toast.error(data.error ?? "Failed to complete sale");
        return;
      }

      toast.success(isEditing ? `Order ${data.sale.invoiceNo} updated` : `Sale ${data.sale.invoiceNo} completed`);
      clearCart();
      if (isEditing) {
        router.push("/admin/sales");
        return;
      }
      setCompletedSale(data.sale);
      await refreshMedicines();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      {editingSale && (
        <div className="flex items-center justify-between rounded-md border border-border bg-card px-4 py-2 text-xs">
          <span>Editing Order <strong className="font-mono">{editingSale.invoiceNo}</strong> ({editingSale.orderStatus})</span>
          <Link href="/admin/sales" onClick={() => clearCart()} className="font-medium text-primary hover:underline">
            Cancel Edit
          </Link>
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 xl:col-span-8">
          <PosMedicineGrid
            medicines={medicines}
            categories={categories}
            onAdd={addItem}
          />
        </div>
        <div className="lg:col-span-5 xl:col-span-4">
          <PosCartPanel
            taxRate={settings.taxRate}
            isSubmitting={submitting}
            editingInvoiceNo={editingSale?.invoiceNo}
            onCheckout={handleCheckout}
          />
        </div>
      </div>

      <InvoiceReceiptModal
        sale={completedSale}
        settings={settings}
        onClose={() => setCompletedSale(null)}
      />
    </div>
  );
}
