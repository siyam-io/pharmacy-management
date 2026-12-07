import { z } from "zod";

export const batchCreateSchema = z.object({
  medicineId: z.string().uuid("Medicine is required"),
  supplierId: z.string().uuid().optional().or(z.literal("")),
  batchNumber: z.string().trim().min(2, "Batch number is required").max(60),
  expiryDate: z.string().min(1, "Expiry date is required"),
  purchasePrice: z.coerce.number().positive("Purchase price must be positive"),
  quantity: z.coerce.number().int().positive("Quantity must be at least 1"),
});

export const batchAdjustSchema = z.object({
  quantity: z.coerce.number().int().min(0, "Quantity cannot be negative"),
});

export type BatchCreateInput = z.infer<typeof batchCreateSchema>;
export type BatchAdjustInput = z.infer<typeof batchAdjustSchema>;
