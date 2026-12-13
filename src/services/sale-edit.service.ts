import { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ServiceError } from "@/lib/errors";
import { mapSale, SALE_INCLUDE } from "@/lib/mappers/sale.mapper";
import { deductStockFEFO, restoreStockFromSale } from "@/services/stock-deduction.service";
import type { SaleUpdateInput } from "@/lib/validations/sale";
import type { SaleDTO } from "@/types/sales";

export async function replaceSaleItemsInPos(id: string, input: SaleUpdateInput): Promise<SaleDTO> {
  if (!input.items || input.items.length === 0) {
    throw new ServiceError("At least one item is required", 400);
  }

  const existing = await prisma.sale.findUnique({
    where: { id },
    select: { id: true, orderStatus: true, deliveryCharge: true, discount: true },
  });
  if (!existing) throw new ServiceError("Sale record not found", 404);
  if (existing.orderStatus === OrderStatus.DELIVERED) {
    throw new ServiceError("Delivered orders cannot be edited in POS", 400);
  }

  const updated = await prisma.$transaction(async (tx) => {
    if (existing.orderStatus !== OrderStatus.CANCELLED) {
      await restoreStockFromSale(tx, id);
    }
    await tx.saleItem.deleteMany({ where: { saleId: id } });

    const setting = await tx.systemSetting.findFirst({ select: { taxRate: true } });
    const taxRate = setting ? Number(setting.taxRate) : 0;
    const { allocations, subtotal } = await deductStockFEFO(tx, input.items!);
    const discount = Math.min(input.discount ?? Number(existing.discount), subtotal);
    const taxable = Math.max(0, subtotal - discount);
    const tax = Number(((taxable * taxRate) / 100).toFixed(2));
    const totalAmount = Number((taxable + tax + Number(existing.deliveryCharge)).toFixed(2));

    return tx.sale.update({
      where: { id },
      data: {
        ...(input.customerName !== undefined && { customerName: input.customerName || "Walk-in Customer" }),
        ...(input.customerPhone !== undefined && { customerPhone: input.customerPhone || null }),
        subtotal,
        discount,
        tax,
        totalAmount,
        items: { create: allocations },
      },
      include: SALE_INCLUDE,
    });
  }, { maxWait: 10000, timeout: 15000 });

  return mapSale(updated);
}
