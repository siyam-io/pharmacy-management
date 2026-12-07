import { z } from "zod";

export const customerCreateSchema = z.object({
  name: z.string().trim().min(2, "Customer name is required").max(100),
  email: z.string().trim().email("Valid email is required"),
  phone: z.string().trim().max(25).optional().or(z.literal("")),
  address: z.string().trim().max(255).optional().or(z.literal("")),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .optional()
    .or(z.literal("")),
});

export type CustomerCreateInput = z.infer<typeof customerCreateSchema>;
