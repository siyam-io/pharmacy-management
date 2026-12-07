import { OrderStatus, PaymentStatus, type Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { validateSslcommerzPayment } from "@/lib/sslcommerz";
import { restoreStockFromSale } from "@/services/stock-deduction.service";

export async function handleSslcommerzSuccess(
  tranId: string,
  valId: string,
  rawPayload: Record<string, unknown>
): Promise<{ ok: boolean; invoiceNo?: string }> {
  const sale = await prisma.sale.findUnique({ where: { transactionId: tranId } });
  if (!sale) return { ok: false };
  if (sale.paymentStatus === PaymentStatus.PAID) {
    return { ok: true, invoiceNo: sale.invoiceNo };
  }

  const validation = await validateSslcommerzPayment(valId);
  const amountMatches = Math.abs(validation.amount - Number(sale.totalAmount)) < 0.01;

  if (!validation.valid || !amountMatches) {
    await handleSslcommerzAbort(tranId, "FAILED", rawPayload);
    return { ok: false, invoiceNo: sale.invoiceNo };
  }

  await prisma.$transaction(async (tx) => {
    await tx.sale.update({
      where: { id: sale.id },
      data: { paymentStatus: PaymentStatus.PAID, orderStatus: OrderStatus.CONFIRMED },
    });
    await tx.paymentLog.upsert({
      where: { tranId },
      update: { valId, status: validation.status, rawPayload: rawPayload as Prisma.InputJsonValue },
      create: {
        saleId: sale.id,
        tranId,
        valId,
        amount: sale.totalAmount,
        status: validation.status,
        rawPayload: rawPayload as Prisma.InputJsonValue,
      },
    });
  });

  return { ok: true, invoiceNo: sale.invoiceNo };
}

export async function handleSslcommerzAbort(
  tranId: string,
  targetPaymentStatus: "FAILED" | "CANCELLED",
  rawPayload: Record<string, unknown>
): Promise<{ invoiceNo?: string }> {
  const sale = await prisma.sale.findUnique({ where: { transactionId: tranId } });
  if (!sale) return {};

  if (sale.orderStatus === OrderStatus.CANCELLED) {
    return { invoiceNo: sale.invoiceNo };
  }

  await prisma.$transaction(async (tx) => {
    await tx.sale.update({
      where: { id: sale.id },
      data: {
        paymentStatus: targetPaymentStatus === "FAILED" ? PaymentStatus.FAILED : PaymentStatus.CANCELLED,
        orderStatus: OrderStatus.CANCELLED,
      },
    });
    await restoreStockFromSale(tx, sale.id);
    await tx.paymentLog.upsert({
      where: { tranId },
      update: { status: targetPaymentStatus, rawPayload: rawPayload as Prisma.InputJsonValue },
      create: {
        saleId: sale.id,
        tranId,
        amount: sale.totalAmount,
        status: targetPaymentStatus,
        rawPayload: rawPayload as Prisma.InputJsonValue,
      },
    });
  });

  return { invoiceNo: sale.invoiceNo };
}
