import { UnitType } from "@prisma/client";
import { z } from "zod";

export const medicineSchema = z.object({
  name: z.string().trim().min(2, "Medicine name is required").max(120),
  genericName: z.string().trim().min(2, "Generic name is required").max(120),
  manufacturer: z.string().trim().min(2, "Manufacturer is required").max(120),
  sku: z.string().trim().min(2, "SKU is required").max(60),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
  unitType: z.enum([UnitType.PIECE, UnitType.STRIP]),
  piecesPerStrip: z.coerce.number().int().min(1).max(100).default(1),
  sellingPrice: z.coerce.number().positive("Selling price must be greater than 0"),
  imageUrl: z.string().trim().max(500).optional().or(z.literal("")),
  lowStockThreshold: z.coerce.number().int().min(0).default(20),
  isActive: z.boolean().default(true),
  categoryId: z.string().uuid("Please select a category"),
});

export type MedicineInput = z.infer<typeof medicineSchema>;
