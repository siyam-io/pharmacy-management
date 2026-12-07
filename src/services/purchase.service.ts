import crypto from "node:crypto";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ServiceError } from "@/lib/errors";
import type { PurchaseInput, PurchaseUpdateInput } from "@/lib/validations/purchase";
import type { PurchaseDTO } from "@/types/inventory";
import type { PaginatedResult } from "@/types/pagination";

export interface PurchaseListQuery {
  search?: string;
  page?: number;
  limit?: number;
}

function generateInvoiceNo(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `PUR-${datePart}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
}

export async function listPurchases(query: PurchaseListQuery = {}): Promise<PaginatedResult<PurchaseDTO>> {
  const page = Math.max(1, query.page ?? 1);
  const limit = Math.min(100, Math.max(1, query.limit ?? 15));
  const q = query.search?.trim();
  const where: Prisma.PurchaseWhereInput = q
    ? { OR: [{ invoiceNo: { contains: q, mode: "insensitive" } }, { supplier: { name: { contains: q, mode: "insensitive" } } }] }
    : {};

  const [rows, total] = await prisma.$transaction([
    prisma.purchase.findMany({
      where,
      include: { supplier: { select: { name: true } }, createdBy: { select: { name: true } }, _count: { select: { items: true } } },
      orderBy: { purchaseDate: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.purchase.count({ where }),
  ]);

  return {
    items: rows.map((p) => ({
      id: p.id, invoiceNo: p.invoiceNo, supplierId: p.supplierId,
      supplierName: p.supplier.name, totalAmount: Number(p.totalAmount),
      note: p.note, purchaseDate: p.purchaseDate.toISOString(),
      createdByName: p.createdBy.name, itemCount: p._count.items,
    })),
    total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function createPurchase(input: PurchaseInput, createdById: string): Promise<PurchaseDTO> {
  const totalAmount = input.items.reduce((sum, item) => sum + item.quantity * item.unitCost, 0);
  const created = await prisma.$transaction(async (tx) => {
    const purchase = await tx.purchase.create({
      data: {
        invoiceNo: generateInvoiceNo(), supplierId: input.supplierId, totalAmount, note: input.note || null, createdById,
        items: {
          create: input.items.map((item) => ({
            medicineId: item.medicineId, batchNumber: item.batchNumber, expiryDate: new Date(item.expiryDate),
            quantity: item.quantity, unitCost: item.unitCost, subtotal: item.quantity * item.unitCost,
          })),
        },
      },
      include: { supplier: { select: { name: true } }, createdBy: { select: { name: true } }, _count: { select: { items: true } } },
    });
    await tx.medicineBatch.createMany({
      data: input.items.map((item) => ({
        medicineId: item.medicineId, supplierId: input.supplierId, batchNumber: item.batchNumber,
        expiryDate: new Date(item.expiryDate), purchasePrice: item.unitCost, initialQuantity: item.quantity, quantity: item.quantity,
      })),
    });
    return purchase;
  });
  return {
    id: created.id, invoiceNo: created.invoiceNo, supplierId: created.supplierId,
    supplierName: created.supplier.name, totalAmount: Number(created.totalAmount),
    note: created.note, purchaseDate: created.purchaseDate.toISOString(),
    createdByName: created.createdBy.name, itemCount: created._count.items,
  };
}

export async function updatePurchase(id: string, input: PurchaseUpdateInput): Promise<void> {
  const existing = await prisma.purchase.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throw new ServiceError("Purchase not found", 404);
  await prisma.purchase.update({
    where: { id },
    data: {
      ...(input.supplierId !== undefined && { supplierId: input.supplierId }),
      ...(input.note !== undefined && { note: input.note || null }),
      ...(input.purchaseDate !== undefined && { purchaseDate: new Date(input.purchaseDate) }),
    },
  });
}

export async function deletePurchase(id: string): Promise<void> {
  const purchase = await prisma.purchase.findUnique({
    where: { id },
    include: { items: true },
  });
  if (!purchase) throw new ServiceError("Purchase not found", 404);

  await prisma.$transaction(async (tx) => {
    for (const item of purchase.items) {
      const batch = await tx.medicineBatch.findFirst({
        where: { medicineId: item.medicineId, batchNumber: item.batchNumber, supplierId: purchase.supplierId },
        include: { _count: { select: { saleItems: true } } },
      });
      if (batch) {
        if (batch._count.saleItems > 0) {
          throw new ServiceError(`Cannot delete purchase: batch ${item.batchNumber} has recorded sales`, 409);
        }
        await tx.medicineBatch.delete({ where: { id: batch.id } });
      }
    }
    await tx.purchase.delete({ where: { id } });
  });
}
