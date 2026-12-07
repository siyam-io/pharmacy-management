import type { Prisma } from "@prisma/client";
import type { BatchDTO } from "@/types/inventory";

export const BATCH_INCLUDE = {
  medicine: { select: { name: true, sku: true, lowStockThreshold: true } },
  supplier: { select: { name: true } },
} as const;

export function mapBatch(
  b: Prisma.MedicineBatchGetPayload<{ include: typeof BATCH_INCLUDE }>
): BatchDTO {
  return {
    id: b.id,
    medicineId: b.medicineId,
    medicineName: b.medicine.name,
    medicineSku: b.medicine.sku,
    lowStockThreshold: b.medicine.lowStockThreshold,
    supplierId: b.supplierId,
    supplierName: b.supplier?.name ?? null,
    batchNumber: b.batchNumber,
    expiryDate: b.expiryDate.toISOString(),
    purchasePrice: Number(b.purchasePrice),
    initialQuantity: b.initialQuantity,
    quantity: b.quantity,
    receivedAt: b.receivedAt.toISOString(),
  };
}
