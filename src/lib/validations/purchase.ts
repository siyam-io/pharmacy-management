import { z } from "zod";

export const supplierSchema = z.object({
  name: z.string().trim().min(2, "Supplier name is required").max(120),
  contactPerson: z.string().trim().max(100).optional().or(z.literal("")),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  email: z
    .string()
    .trim()
    .email("Valid email is required")
    .optional()
    .or(z.literal("")),
  address: z.string().trim().max(255).optional().or(z.literal("")),
});

export const purchaseItemSchema = z.object({
  medicineId: z.string().uuid("Select a medicine"),
  batchNumber: z.string().trim().min(2, "Batch number is required").max(60),
  expiryDate: z.string().min(1, "Expiry date is required"),
  quantity: z.coerce.number().int().positive("Quantity must be at least 1"),
  unitCost: z.coerce.number().positive("Unit cost must be greater than 0"),
});

export const purchaseSchema = z.object({
  supplierId: z.string().uuid("Select a supplier"),
  note: z.string().trim().max(500).optional().or(z.literal("")),
  items: z.array(purchaseItemSchema).min(1, "Add at least one medicine item"),
});

export const purchaseUpdateSchema = z.object({
  supplierId: z.string().uuid("Select a supplier").optional(),
  note: z.string().trim().max(500).optional().or(z.literal("")),
  purchaseDate: z.string().min(1).optional(),
});

export type SupplierInput = z.infer<typeof supplierSchema>;
export type PurchaseItemInput = z.infer<typeof purchaseItemSchema>;
export type PurchaseInput = z.infer<typeof purchaseSchema>;
export type PurchaseUpdateInput = z.infer<typeof purchaseUpdateSchema>;
