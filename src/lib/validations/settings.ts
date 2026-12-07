import { z } from "zod";

export const systemSettingsSchema = z.object({
  pharmacyName: z.string().trim().min(2, "Pharmacy name is required").max(120),
  tagline: z.string().trim().max(200).optional().or(z.literal("")),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  email: z
    .string()
    .trim()
    .email("Valid email is required")
    .optional()
    .or(z.literal("")),
  address: z.string().trim().max(255).optional().or(z.literal("")),
  currency: z.string().trim().min(2).max(10).default("BDT"),
  taxRate: z.coerce
    .number()
    .min(0, "Tax rate cannot be negative")
    .max(50, "Tax rate cannot exceed 50%"),
});

export type SystemSettingsInput = z.infer<typeof systemSettingsSchema>;

export interface SystemSettingsDTO {
  id: string;
  pharmacyName: string;
  tagline: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  currency: string;
  taxRate: number;
}
