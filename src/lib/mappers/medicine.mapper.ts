import type { Prisma } from "@prisma/client";
import type { MedicineDTO } from "@/types/inventory";

export type MedicineWithRelations = Prisma.MedicineGetPayload<{
  include: {
    category: { select: { name: true } };
    batches: { select: { quantity: true; expiryDate: true } };
  };
}>;

export const MEDICINE_INCLUDE = {
  category: { select: { name: true } },
  batches: { select: { quantity: true, expiryDate: true } },
} as const;

export function mapMedicine(med: MedicineWithRelations): MedicineDTO {
  const now = new Date();
  const validBatches = med.batches.filter(
    (b) => b.quantity > 0 && b.expiryDate > now
  );
  const availableStock = validBatches.reduce((sum, b) => sum + b.quantity, 0);
  const sortedDates = validBatches
    .map((b) => b.expiryDate)
    .sort((a, b) => a.getTime() - b.getTime());

  return {
    id: med.id,
    name: med.name,
    genericName: med.genericName,
    slug: med.slug,
    manufacturer: med.manufacturer,
    sku: med.sku,
    description: med.description,
    unitType: med.unitType,
    piecesPerStrip: med.piecesPerStrip,
    sellingPrice: Number(med.sellingPrice),
    imageUrl: med.imageUrl,
    lowStockThreshold: med.lowStockThreshold,
    isActive: med.isActive,
    categoryId: med.categoryId,
    categoryName: med.category.name,
    availableStock,
    nearestExpiry: sortedDates[0] ? sortedDates[0].toISOString() : null,
  };
}
