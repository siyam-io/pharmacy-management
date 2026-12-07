import { prisma } from "@/lib/prisma";
import { ServiceError } from "@/lib/errors";
import { slugify } from "@/lib/utils";
import type { CategoryInput } from "@/lib/validations/category";
import type { CategoryDTO } from "@/types/inventory";

export async function listCategories(): Promise<CategoryDTO[]> {
  return prisma.category.findMany({
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      imageUrl: true,
      _count: { select: { medicines: true } },
    },
    orderBy: { name: "asc" },
  });
}

export async function createCategory(input: CategoryInput): Promise<CategoryDTO> {
  const slug = slugify(input.name);
  const existing = await prisma.category.findFirst({
    where: { OR: [{ name: input.name }, { slug }] },
    select: { id: true },
  });
  if (existing) {
    throw new ServiceError("A category with this name already exists", 409);
  }

  return prisma.category.create({
    data: {
      name: input.name,
      slug,
      description: input.description || null,
      imageUrl: input.imageUrl || null,
    },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      imageUrl: true,
      _count: { select: { medicines: true } },
    },
  });
}

export async function updateCategory(
  id: string,
  input: CategoryInput
): Promise<CategoryDTO> {
  const slug = slugify(input.name);
  const conflict = await prisma.category.findFirst({
    where: { id: { not: id }, OR: [{ name: input.name }, { slug }] },
    select: { id: true },
  });
  if (conflict) {
    throw new ServiceError("Another category already uses this name", 409);
  }

  return prisma.category.update({
    where: { id },
    data: {
      name: input.name,
      slug,
      description: input.description || null,
      imageUrl: input.imageUrl || null,
    },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      imageUrl: true,
      _count: { select: { medicines: true } },
    },
  });
}

export async function deleteCategory(id: string): Promise<void> {
  const category = await prisma.category.findUnique({
    where: { id },
    select: { id: true, _count: { select: { medicines: true } } },
  });
  if (!category) throw new ServiceError("Category not found", 404);
  if (category._count.medicines > 0) {
    throw new ServiceError(
      "Cannot delete category with linked medicines. Reassign them first.",
      409
    );
  }
  await prisma.category.delete({ where: { id } });
}
