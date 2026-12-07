import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ServiceError } from "@/lib/errors";
import type { BatchCreateInput } from "@/lib/validations/batch";
import type { BatchDTO } from "@/types/inventory";

export type BatchFilter = "all" | "expiring" | "expired" | "low_stock";

function mapBatch(
  b: Prisma.MedicineBatchGetPayload<{
    include: {
      medicine: { select: { name: true; sku: true; lowStockThreshold: true } };
      supplier: { select: { name: true } };
    };
  }>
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

export async function listBatches(filter: BatchFilter = "all"): Promise<BatchDTO[]> {
  const now = new Date();
  const in30Days = new Date(now);
  in30Days.setDate(in30Days.getDate() + 30);

  let where: Prisma.MedicineBatchWhereInput = {};
  if (filter === "expired") {
    where = { expiryDate: { lte: now }, quantity: { gt: 0 } };
  } else if (filter === "expiring") {
    where = { expiryDate: { gt: now, lte: in30Days }, quantity: { gt: 0 } };
  }

  const rows = await prisma.medicineBatch.findMany({
    where,
    include: {
      medicine: { select: { name: true, sku: true, lowStockThreshold: true } },
      supplier: { select: { name: true } },
    },
    orderBy: { expiryDate: "asc" },
  });

  const mapped = rows.map(mapBatch);
  if (filter !== "low_stock") return mapped;

  const totals = new Map<string, number>();
  for (const b of mapped) {
    if (new Date(b.expiryDate) > now) {
      totals.set(b.medicineId, (totals.get(b.medicineId) ?? 0) + b.quantity);
    }
  }
  return mapped.filter((b) => (totals.get(b.medicineId) ?? 0) <= b.lowStockThreshold);
}

export async function createBatch(input: BatchCreateInput): Promise<BatchDTO> {
  const created = await prisma.medicineBatch.create({
    data: {
      medicineId: input.medicineId,
      supplierId: input.supplierId || null,
      batchNumber: input.batchNumber,
      expiryDate: new Date(input.expiryDate),
      purchasePrice: input.purchasePrice,
      initialQuantity: input.quantity,
      quantity: input.quantity,
    },
    include: {
      medicine: { select: { name: true, sku: true, lowStockThreshold: true } },
      supplier: { select: { name: true } },
    },
  });
  return mapBatch(created);
}

export async function adjustBatchQuantity(id: string, quantity: number): Promise<BatchDTO> {
  if (quantity < 0) throw new ServiceError("Quantity cannot be negative", 400);

  const existing = await prisma.medicineBatch.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throw new ServiceError("Batch not found", 404);

  const updated = await prisma.medicineBatch.update({
    where: { id },
    data: { quantity },
    include: {
      medicine: { select: { name: true, sku: true, lowStockThreshold: true } },
      supplier: { select: { name: true } },
    },
  });
  return mapBatch(updated);
}
