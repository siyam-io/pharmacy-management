import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ServiceError } from "@/lib/errors";
import { BATCH_INCLUDE, mapBatch } from "@/lib/mappers/batch.mapper";
import type { BatchCreateInput, BatchUpdateInput } from "@/lib/validations/batch";
import type { BatchDTO } from "@/types/inventory";
import type { PaginatedResult } from "@/types/pagination";

export type BatchFilter = "all" | "healthy" | "expiring" | "expired" | "low_stock";

export async function listBatches(
  query: { search?: string; status?: BatchFilter; page?: number; limit?: number } = {}
): Promise<PaginatedResult<BatchDTO>> {
  const page = Math.max(1, query.page ?? 1);
  const limit = Math.min(100, Math.max(1, query.limit ?? 15));
  const status = query.status ?? "all";
  const search = query.search?.trim();

  const now = new Date();
  const in30Days = new Date(now);
  in30Days.setDate(in30Days.getDate() + 30);

  const lowStockIds =
    status === "low_stock"
      ? (
          await prisma.$queryRaw<{ id: string }[]>`
            SELECT m."id" FROM "Medicine" m
            LEFT JOIN "MedicineBatch" b ON b."medicineId" = m."id" AND b."expiryDate" > NOW() AND b."quantity" > 0
            GROUP BY m."id", m."lowStockThreshold"
            HAVING COALESCE(SUM(b."quantity"), 0) <= m."lowStockThreshold"
          `
        ).map((r) => r.id)
      : null;

  const where: Prisma.MedicineBatchWhereInput = {
    ...(status === "healthy" && { expiryDate: { gt: in30Days }, quantity: { gt: 0 } }),
    ...(status === "expiring" && { expiryDate: { gt: now, lte: in30Days }, quantity: { gt: 0 } }),
    ...(status === "expired" && { expiryDate: { lte: now } }),
    ...(lowStockIds !== null && { medicineId: { in: lowStockIds } }),
    ...(search && {
      OR: [
        { batchNumber: { contains: search, mode: "insensitive" } },
        { medicine: { name: { contains: search, mode: "insensitive" } } },
        { medicine: { genericName: { contains: search, mode: "insensitive" } } },
        { supplier: { name: { contains: search, mode: "insensitive" } } },
      ],
    }),
  };

  const [rows, total] = await prisma.$transaction([
    prisma.medicineBatch.findMany({ where, include: BATCH_INCLUDE, orderBy: { expiryDate: "asc" }, skip: (page - 1) * limit, take: limit }),
    prisma.medicineBatch.count({ where }),
  ]);

  return { items: rows.map(mapBatch), total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) };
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
    include: BATCH_INCLUDE,
  });
  return mapBatch(created);
}

export async function updateBatch(id: string, input: BatchUpdateInput): Promise<BatchDTO> {
  if (input.quantity !== undefined && input.quantity < 0) {
    throw new ServiceError("Quantity cannot be negative", 400);
  }
  const existing = await prisma.medicineBatch.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throw new ServiceError("Batch not found", 404);

  const updated = await prisma.medicineBatch.update({
    where: { id },
    data: {
      ...(input.batchNumber !== undefined && { batchNumber: input.batchNumber }),
      ...(input.expiryDate !== undefined && { expiryDate: new Date(input.expiryDate) }),
      ...(input.purchasePrice !== undefined && { purchasePrice: input.purchasePrice }),
      ...(input.quantity !== undefined && { quantity: input.quantity }),
    },
    include: BATCH_INCLUDE,
  });
  return mapBatch(updated);
}

export async function deleteBatch(id: string): Promise<void> {
  const existing = await prisma.medicineBatch.findUnique({
    where: { id },
    select: { id: true, _count: { select: { saleItems: true } } },
  });
  if (!existing) throw new ServiceError("Batch not found", 404);
  if (existing._count.saleItems > 0) {
    throw new ServiceError("Cannot delete batch referenced by existing sales", 409);
  }
  await prisma.medicineBatch.delete({ where: { id } });
}
