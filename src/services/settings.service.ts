import type { SystemSetting } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type {
  SystemSettingsDTO,
  SystemSettingsInput,
} from "@/lib/validations/settings";

function mapSettings(setting: SystemSetting): SystemSettingsDTO {
  return {
    id: setting.id,
    pharmacyName: setting.pharmacyName,
    tagline: setting.tagline,
    phone: setting.phone,
    email: setting.email,
    address: setting.address,
    logoUrl: setting.logoUrl,
    faviconUrl: setting.faviconUrl,
    operatingHours: setting.operatingHours,
    currency: setting.currency,
    taxRate: Number(setting.taxRate),
    codChargeInsideDhaka: Number(setting.codChargeInsideDhaka),
    codChargeOutsideDhaka: Number(setting.codChargeOutsideDhaka),
  };
}

export async function getSystemSettings(): Promise<SystemSettingsDTO> {
  let setting = await prisma.systemSetting.findFirst();

  if (!setting) {
    setting = await prisma.systemSetting.create({
      data: {
        pharmacyName: "MedCare Pharmacy",
        tagline: "Trusted Healthcare & Genuine Medicines",
        operatingHours: "Sat - Thu, 9:00 AM - 10:00 PM",
        currency: "BDT",
        taxRate: 0,
        codChargeInsideDhaka: 60,
        codChargeOutsideDhaka: 120,
      },
    });
  }

  return mapSettings(setting);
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
    logoUrl: input.logoUrl || null,
    faviconUrl: input.faviconUrl || null,
    operatingHours: input.operatingHours,
    currency: input.currency,
    taxRate: input.taxRate,
    codChargeInsideDhaka: input.codChargeInsideDhaka,
    codChargeOutsideDhaka: input.codChargeOutsideDhaka,
  };

  const saved = existing
    ? await prisma.systemSetting.update({ where: { id: existing.id }, data })
    : await prisma.systemSetting.create({ data });

  return mapSettings(saved);
}
