import type { Prisma } from "@prisma/client";
import { ServiceError } from "@/lib/errors";

export interface StockDeductionRequestItem {
  medicineId: string;
  quantity: number;
}

export interface AllocatedSaleItem {
  medicineId: string;
  batchId: string;
  quantity: number;
  unitPrice: number;
  costPrice: number;
  subtotal: number;
}

export async function deductStockFEFO(
  tx: Prisma.TransactionClient,
  items: StockDeductionRequestItem[]
): Promise<{ allocations: AllocatedSaleItem[]; subtotal: number }> {
  const now = new Date();
  const allocations: AllocatedSaleItem[] = [];
  let subtotal = 0;

  for (const req of items) {
    const medicine = await tx.medicine.findUnique({
      where: { id: req.medicineId },
      select: { id: true, name: true, sellingPrice: true, isActive: true },
    });

    if (!medicine || !medicine.isActive) {
      throw new ServiceError("Selected medicine is unavailable", 400);
    }

    const batches = await tx.medicineBatch.findMany({
      where: {
        medicineId: req.medicineId,
        expiryDate: { gt: now },
        quantity: { gt: 0 },
      },
      orderBy: { expiryDate: "asc" },
    });

    const totalAvailable = batches.reduce((sum, b) => sum + b.quantity, 0);
    if (totalAvailable < req.quantity) {
      throw new ServiceError(
        `Insufficient stock for ${medicine.name} (available: ${totalAvailable})`,
        400
      );
    }

    let remaining = req.quantity;
    const unitPrice = Number(medicine.sellingPrice);

    for (const batch of batches) {
      if (remaining <= 0) break;
      const take = Math.min(batch.quantity, remaining);

      await tx.medicineBatch.update({
        where: { id: batch.id },
        data: { quantity: { decrement: take } },
      });

      const lineSubtotal = Number((take * unitPrice).toFixed(2));
      allocations.push({
        medicineId: medicine.id,
        batchId: batch.id,
        quantity: take,
        unitPrice,
        costPrice: Number(batch.purchasePrice),
        subtotal: lineSubtotal,
      });

      subtotal = Number((subtotal + lineSubtotal).toFixed(2));
      remaining -= take;
    }
  }

  return { allocations, subtotal };
}

export async function restoreStockFromSale(
  tx: Prisma.TransactionClient,
  saleId: string
): Promise<void> {
  const saleItems = await tx.saleItem.findMany({
    where: { saleId },
    select: { batchId: true, quantity: true },
  });

  for (const item of saleItems) {
    await tx.medicineBatch.update({
      where: { id: item.batchId },
      data: { quantity: { increment: item.quantity } },
    });
  }
}
