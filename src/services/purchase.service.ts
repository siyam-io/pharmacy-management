import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";
import type { PurchaseInput } from "@/lib/validations/purchase";
import type { PurchaseDTO } from "@/types/inventory";

function generateInvoiceNo(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randomPart = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `PUR-${datePart}-${randomPart}`;
}

export async function listPurchases(): Promise<PurchaseDTO[]> {
  const rows = await prisma.purchase.findMany({
    include: {
      supplier: { select: { name: true } },
      createdBy: { select: { name: true } },
      _count: { select: { items: true } },
    },
    orderBy: { purchaseDate: "desc" },
  });

  return rows.map((p) => ({
    id: p.id,
    invoiceNo: p.invoiceNo,
    supplierId: p.supplierId,
    supplierName: p.supplier.name,
    totalAmount: Number(p.totalAmount),
    note: p.note,
    purchaseDate: p.purchaseDate.toISOString(),
    createdByName: p.createdBy.name,
    itemCount: p._count.items,
  }));
}

export async function createPurchase(
  input: PurchaseInput,
  createdById: string
): Promise<PurchaseDTO> {
  const totalAmount = input.items.reduce(
    (sum, item) => sum + item.quantity * item.unitCost,
    0
  );

  const created = await prisma.$transaction(async (tx) => {
    const purchase = await tx.purchase.create({
      data: {
        invoiceNo: generateInvoiceNo(),
        supplierId: input.supplierId,
        totalAmount,
        note: input.note || null,
        createdById,
        items: {
          create: input.items.map((item) => ({
            medicineId: item.medicineId,
            batchNumber: item.batchNumber,
            expiryDate: new Date(item.expiryDate),
            quantity: item.quantity,
            unitCost: item.unitCost,
            subtotal: item.quantity * item.unitCost,
          })),
        },
      },
      include: {
        supplier: { select: { name: true } },
        createdBy: { select: { name: true } },
        _count: { select: { items: true } },
      },
    });

    await tx.medicineBatch.createMany({
      data: input.items.map((item) => ({
        medicineId: item.medicineId,
        supplierId: input.supplierId,
        batchNumber: item.batchNumber,
        expiryDate: new Date(item.expiryDate),
        purchasePrice: item.unitCost,
        initialQuantity: item.quantity,
        quantity: item.quantity,
      })),
    });

    return purchase;
  });

  return {
    id: created.id,
    invoiceNo: created.invoiceNo,
    supplierId: created.supplierId,
    supplierName: created.supplier.name,
    totalAmount: Number(created.totalAmount),
    note: created.note,
    purchaseDate: created.purchaseDate.toISOString(),
    createdByName: created.createdBy.name,
    itemCount: created._count.items,
  };
}
