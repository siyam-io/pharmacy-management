import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { mapMedicine, MEDICINE_INCLUDE } from "@/lib/mappers/medicine.mapper";
import { getSystemSettings } from "@/services/settings.service";
import type { MedicineDTO } from "@/types/inventory";

export interface PublicMedicineQuery {
  search?: string;
  categorySlug?: string;
  page?: number;
  limit?: number;
}

export async function getPublicMedicines(query: PublicMedicineQuery = {}) {
  const page = Math.max(1, query.page ?? 1);
  const limit = Math.min(48, Math.max(1, query.limit ?? 12));
  const search = query.search?.trim();

  const where: Prisma.MedicineWhereInput = {
    isActive: true,
    ...(query.categorySlug && { category: { slug: query.categorySlug } }),
    ...(search && {
      OR: [
        { name: { contains: search, mode: "insensitive" } },
        { genericName: { contains: search, mode: "insensitive" } },
        { manufacturer: { contains: search, mode: "insensitive" } },
      ],
    }),
  };

  const [total, items] = await Promise.all([
    prisma.medicine.count({ where }),
    prisma.medicine.findMany({
      where,
      include: MEDICINE_INCLUDE,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  return {
    items: items.map(mapMedicine),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getPublicMedicineBySlug(slug: string): Promise<{
  medicine: MedicineDTO;
  related: MedicineDTO[];
} | null> {
  const med = await prisma.medicine.findFirst({
    where: { slug, isActive: true },
    include: MEDICINE_INCLUDE,
  });
  if (!med) return null;

  const related = await prisma.medicine.findMany({
    where: {
      isActive: true,
      categoryId: med.categoryId,
      id: { not: med.id },
    },
    include: MEDICINE_INCLUDE,
    take: 4,
  });

  return {
    medicine: mapMedicine(med),
    related: related.map(mapMedicine),
  };
}

export async function getPublicCategories() {
  return prisma.category.findMany({
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      _count: { select: { medicines: { where: { isActive: true } } } },
    },
    orderBy: { name: "asc" },
  });
}

export async function getPublicSettings() {
  return getSystemSettings();
}
