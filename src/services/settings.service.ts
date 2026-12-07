import { prisma } from "@/lib/prisma";
import type {
  SystemSettingsDTO,
  SystemSettingsInput,
} from "@/lib/validations/settings";

export async function getSystemSettings(): Promise<SystemSettingsDTO> {
  let setting = await prisma.systemSetting.findFirst();

  if (!setting) {
    setting = await prisma.systemSetting.create({
      data: {
        pharmacyName: "MedCare Pharmacy",
        tagline: "Trusted Healthcare & Genuine Medicines",
        currency: "BDT",
        taxRate: 0,
      },
    });
  }

  return {
    id: setting.id,
    pharmacyName: setting.pharmacyName,
    tagline: setting.tagline,
    phone: setting.phone,
    email: setting.email,
    address: setting.address,
    currency: setting.currency,
    taxRate: Number(setting.taxRate),
  };
}

export async function updateSystemSettings(
  input: SystemSettingsInput
): Promise<SystemSettingsDTO> {
  const existing = await prisma.systemSetting.findFirst();
  const data = {
    pharmacyName: input.pharmacyName,
    tagline: input.tagline || null,
    phone: input.phone || null,
    email: input.email || null,
    address: input.address || null,
    currency: input.currency,
    taxRate: input.taxRate,
  };

  const saved = existing
    ? await prisma.systemSetting.update({ where: { id: existing.id }, data })
    : await prisma.systemSetting.create({ data });

  return {
    id: saved.id,
    pharmacyName: saved.pharmacyName,
    tagline: saved.tagline,
    phone: saved.phone,
    email: saved.email,
    address: saved.address,
    currency: saved.currency,
    taxRate: Number(saved.taxRate),
  };
}
