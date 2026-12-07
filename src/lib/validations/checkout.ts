import { z } from "zod";

export const checkoutItemSchema = z.object({
  medicineId: z.string().uuid("Invalid medicine ID"),
  unitMode: z.enum(["PIECE", "STRIP"]).default("STRIP"),
  quantity: z.coerce.number().int().positive("Quantity must be at least 1"),
});

export const checkoutSchema = z
  .object({
    customerName: z.string().trim().min(2, "Full name is required").max(120),
    customerPhone: z.string().trim().min(6, "Phone number is required").max(25),
    customerEmail: z.string().trim().email("Valid email is required"),
    shippingAddress: z.string().trim().min(5, "Shipping address is required").max(300),
    paymentMethod: z.enum(["COD", "SSLCOMMERZ"]),
    deliveryZone: z.enum(["INSIDE_DHAKA", "OUTSIDE_DHAKA"]).optional(),
    items: z.array(checkoutItemSchema).min(1, "Your cart is empty"),
  })
  .refine(
    (data) => data.paymentMethod !== "COD" || Boolean(data.deliveryZone),
    {
      message: "Please select a delivery area for Cash on Delivery",
      path: ["deliveryZone"],
    }
  );

export type CheckoutInput = z.infer<typeof checkoutSchema>;
