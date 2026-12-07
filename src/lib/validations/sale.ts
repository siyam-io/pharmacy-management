import { OrderStatus, PaymentStatus } from "@prisma/client";
import { z } from "zod";

export const posSaleItemSchema = z.object({
  medicineId: z.string().uuid("Invalid medicine ID"),
  quantity: z.coerce.number().int().positive("Quantity must be at least 1"),
});

export const posSaleSchema = z.object({
  items: z.array(posSaleItemSchema).min(1, "Cart cannot be empty"),
  discount: z.coerce.number().min(0).default(0),
  customerId: z.string().uuid().optional().or(z.literal("")),
  customerName: z.string().trim().max(120).optional().or(z.literal("")),
  customerPhone: z.string().trim().max(30).optional().or(z.literal("")),
});

export const saleStatusUpdateSchema = z.object({
  orderStatus: z
    .enum([
      OrderStatus.PENDING,
      OrderStatus.CONFIRMED,
      OrderStatus.PROCESSING,
      OrderStatus.DELIVERED,
      OrderStatus.CANCELLED,
    ])
    .optional(),
  paymentStatus: z
    .enum([
      PaymentStatus.PENDING,
      PaymentStatus.PAID,
      PaymentStatus.FAILED,
      PaymentStatus.CANCELLED,
    ])
    .optional(),
});

export type PosSaleInput = z.infer<typeof posSaleSchema>;
export type SaleStatusUpdateInput = z.infer<typeof saleStatusUpdateSchema>;
