import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ServiceError } from "@/lib/errors";
import { mapMedicine, MEDICINE_INCLUDE } from "@/lib/mappers/medicine.mapper";
import { slugify } from "@/lib/utils";
import type { MedicineInput } from "@/lib/validations/medicine";
import type { MedicineDTO } from "@/types/inventory";

interface MedicineQuery {
  search?: string;
  categoryId?: string;
  page?: number;
  pageSize?: number;
}

export async function listMedicines(query: MedicineQuery = {}) {
  const page = Math.max(1, query.page ?? 1);
  const pageSize = Math.min(50, Math.max(1, query.pageSize ?? 12));
  const search = query.search?.trim();

  const where: Prisma.MedicineWhereInput = {
    ...(query.categoryId && { categoryId: query.categoryId }),
    ...(search && {
      OR: [
        { name: { contains: search, mode: "insensitive" } },
        { genericName: { contains: search, mode: "insensitive" } },
        { sku: { contains: search, mode: "insensitive" } },
      ],
    }),
  };

  const [total, items] = await Promise.all([
    prisma.medicine.count({ where }),
    prisma.medicine.findMany({
      where,
      include: MEDICINE_INCLUDE,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    items: items.map(mapMedicine),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getMedicineById(id: string): Promise<MedicineDTO | null> {
  const med = await prisma.medicine.findUnique({
    where: { id },
    include: MEDICINE_INCLUDE,
  });
  return med ? mapMedicine(med) : null;
}

export async function createMedicine(input: MedicineInput): Promise<MedicineDTO> {
  const slug = `${slugify(input.name)}-${slugify(input.sku)}`.slice(0, 120);
  const existing = await prisma.medicine.findFirst({
    where: { OR: [{ sku: input.sku }, { slug }] },
    select: { id: true },
  });
  if (existing) throw new ServiceError("Medicine with this SKU already exists", 409);

  const created = await prisma.medicine.create({
    data: { ...input, slug, description: input.description || null, imageUrl: input.imageUrl || null },
    include: MEDICINE_INCLUDE,
  });
  return mapMedicine(created);
}

export async function updateMedicine(id: string, input: MedicineInput): Promise<MedicineDTO> {
  const conflict = await prisma.medicine.findFirst({
    where: { id: { not: id }, sku: input.sku },
    select: { id: true },
  });
  if (conflict) throw new ServiceError("Another medicine already uses this SKU", 409);

  const updated = await prisma.medicine.update({
    where: { id },
    data: { ...input, description: input.description || null, imageUrl: input.imageUrl || null },
    include: MEDICINE_INCLUDE,
  });
  return mapMedicine(updated);
}

export async function deleteMedicine(id: string): Promise<void> {
  const med = await prisma.medicine.findUnique({
    where: { id },
    select: { id: true, _count: { select: { saleItems: true, purchaseItems: true } } },
  });
  if (!med) throw new ServiceError("Medicine not found", 404);
  if (med._count.saleItems > 0 || med._count.purchaseItems > 0) {
    await prisma.medicine.update({ where: { id }, data: { isActive: false } });
    return;
  }
  await prisma.medicine.delete({ where: { id } });
}
