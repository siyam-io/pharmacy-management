import type { Prisma, UnitType } from "@prisma/client";
import { ServiceError } from "@/lib/errors";

export interface StockDeductionRequestItem {
  medicineId: string;
  unitMode?: UnitType;
  quantity: number;
}

export interface AllocatedSaleItem {
  medicineId: string;
  batchId: string;
  unitMode: UnitType;
  piecesDeducted: number;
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
      select: { id: true, name: true, unitType: true, piecesPerStrip: true, sellingPrice: true, isActive: true },
    });

    if (!medicine || !medicine.isActive) {
      throw new ServiceError("Selected medicine is unavailable", 400);
    }

    const pps = Math.max(1, medicine.piecesPerStrip);
    const mode: UnitType = medicine.unitType === "PIECE" || pps <= 1 ? "PIECE" : (req.unitMode ?? "STRIP");
    const piecesPerUnit = mode === "STRIP" ? pps : 1;
    const piecesNeeded = req.quantity * piecesPerUnit;

    const batches = await tx.medicineBatch.findMany({
      where: { medicineId: req.medicineId, expiryDate: { gt: now }, quantity: { gt: 0 } },
      orderBy: { expiryDate: "asc" },
    });

    const totalAvailable = batches.reduce((sum, b) => sum + b.quantity, 0);
    if (totalAvailable < piecesNeeded) {
      throw new ServiceError(
        `Insufficient stock for ${medicine.name} (available: ${totalAvailable} pcs, needed: ${piecesNeeded} pcs)`,
        400
      );
    }

    const stripPrice = Number(medicine.sellingPrice);
    const unitPrice = mode === "STRIP" ? stripPrice : Number((stripPrice / pps).toFixed(2));
    let remainingPieces = piecesNeeded;

    for (const batch of batches) {
      if (remainingPieces <= 0) break;
      const takePieces = Math.min(batch.quantity, remainingPieces);

      await tx.medicineBatch.update({
        where: { id: batch.id },
        data: { quantity: { decrement: takePieces } },
      });

      const batchCostPerStrip = Number(batch.purchasePrice);
      const costPrice = mode === "STRIP" ? batchCostPerStrip : Number((batchCostPerStrip / pps).toFixed(2));
      const qtyUnits = mode === "STRIP" ? Number((takePieces / pps).toFixed(2)) : takePieces;
      const lineSubtotal = Number(((takePieces / piecesPerUnit) * unitPrice).toFixed(2));

      allocations.push({
        medicineId: medicine.id,
        batchId: batch.id,
        unitMode: mode,
        piecesDeducted: takePieces,
        quantity: Math.max(1, Math.round(qtyUnits)),
        unitPrice,
        costPrice,
        subtotal: lineSubtotal,
      });

      subtotal = Number((subtotal + lineSubtotal).toFixed(2));
      remainingPieces -= takePieces;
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
    select: { batchId: true, piecesDeducted: true, quantity: true },
  });

  for (const item of saleItems) {
    const restoreQty = item.piecesDeducted > 0 ? item.piecesDeducted : item.quantity;
    await tx.medicineBatch.update({
      where: { id: item.batchId },
      data: { quantity: { increment: restoreQty } },
    });
  }
}
