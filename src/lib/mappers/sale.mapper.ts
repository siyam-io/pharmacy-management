import type { Prisma } from "@prisma/client";
import type { SaleDTO } from "@/types/sales";

export const SALE_INCLUDE = {
  processedBy: { select: { name: true } },
  items: {
    include: {
      medicine: { select: { name: true } },
      batch: { select: { batchNumber: true } },
    },
  },
} as const;

export type SaleWithRelations = Prisma.SaleGetPayload<{
  include: typeof SALE_INCLUDE;
}>;

export function mapSale(sale: SaleWithRelations): SaleDTO {
  return {
    id: sale.id,
    invoiceNo: sale.invoiceNo,
    source: sale.source,
    customerId: sale.customerId,
    customerName: sale.customerName,
    customerPhone: sale.customerPhone,
    customerEmail: sale.customerEmail,
    shippingAddress: sale.shippingAddress,
    subtotal: Number(sale.subtotal),
    discount: Number(sale.discount),
    tax: Number(sale.tax),
    deliveryZone: sale.deliveryZone,
    deliveryCharge: Number(sale.deliveryCharge),
    totalAmount: Number(sale.totalAmount),
    paymentMethod: sale.paymentMethod,
    paymentStatus: sale.paymentStatus,
    orderStatus: sale.orderStatus,
    processedByName: sale.processedBy?.name ?? null,
    createdAt: sale.createdAt.toISOString(),
    items: sale.items.map((item) => ({
      id: item.id,
      medicineId: item.medicineId,
      medicineName: item.medicine.name,
      batchId: item.batchId,
      batchNumber: item.batch.batchNumber,
      unitMode: item.unitMode,
      piecesDeducted: item.piecesDeducted,
      quantity: item.quantity,
      unitPrice: Number(item.unitPrice),
      costPrice: Number(item.costPrice),
      subtotal: Number(item.subtotal),
    })),
  };
}
