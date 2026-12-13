import { prisma } from "@/lib/prisma";
import { mapSale, SALE_INCLUDE } from "@/lib/mappers/sale.mapper";
import type { SaleDTO } from "@/types/sales";

export async function getCustomerOrderHistory(customerId: string): Promise<SaleDTO[]> {
  const rows = await prisma.sale.findMany({
    where: { customerId },
    include: SALE_INCLUDE,
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return rows.map(mapSale);
}
