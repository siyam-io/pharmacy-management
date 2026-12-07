import crypto from "node:crypto";
import { OrderStatus, PaymentMethod, PaymentStatus, type Prisma, SaleSource } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ServiceError } from "@/lib/errors";
import { initSslcommerzSession } from "@/lib/sslcommerz";
import { deductStockFEFO, restoreStockFromSale } from "@/services/stock-deduction.service";
import type { CheckoutInput } from "@/lib/validations/checkout";

function generateRef(prefix: string): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `${prefix}-${datePart}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
}

export async function createOnlineOrder(
  input: CheckoutInput,
  authenticatedUserId?: string
): Promise<{ invoiceNo: string; gatewayUrl: string | null }> {
  const isSsl = input.paymentMethod === "SSLCOMMERZ";
  const transactionId = isSsl ? generateRef("TXN") : null;

  const { sale, currency } = await prisma.$transaction(async (tx) => {
    const setting = await tx.systemSetting.findFirst({
      select: { taxRate: true, currency: true, codChargeInsideDhaka: true, codChargeOutsideDhaka: true },
    });
    const taxRate = setting ? Number(setting.taxRate) : 0;
    const curr = setting?.currency ?? "BDT";
    const insideFee = setting ? Number(setting.codChargeInsideDhaka) : 60;
    const outsideFee = setting ? Number(setting.codChargeOutsideDhaka) : 120;

    const { allocations, subtotal } = await deductStockFEFO(tx, input.items);
    const tax = Number(((subtotal * taxRate) / 100).toFixed(2));
    const deliveryCharge = isSsl
      ? 0
      : input.deliveryZone === "INSIDE_DHAKA"
        ? insideFee
        : outsideFee;
    const totalAmount = Number((subtotal + tax + deliveryCharge).toFixed(2));

    const createdSale = await tx.sale.create({
      data: {
        invoiceNo: generateRef("ORD"),
        source: SaleSource.ONLINE,
        customerId: authenticatedUserId ?? null,
        customerName: input.customerName,
        customerPhone: input.customerPhone,
        customerEmail: input.customerEmail,
        shippingAddress: input.shippingAddress,
        subtotal,
        discount: 0,
        tax,
        deliveryZone: input.deliveryZone ?? null,
        deliveryCharge,
        totalAmount,
        paymentMethod: isSsl ? PaymentMethod.SSLCOMMERZ : PaymentMethod.COD,
        paymentStatus: PaymentStatus.PENDING,
        orderStatus: isSsl ? OrderStatus.PENDING : OrderStatus.CONFIRMED,
        transactionId,
        items: { create: allocations },
      },
    });

    return { sale: createdSale, currency: curr };
  }, { maxWait: 10000, timeout: 15000 });

  if (!isSsl || !transactionId) {
    return { invoiceNo: sale.invoiceNo, gatewayUrl: null };
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const session = await initSslcommerzSession({
    total_amount: Number(sale.totalAmount),
    currency,
    tran_id: transactionId,
    success_url: `${appUrl}/api/payment/sslcommerz/success`,
    fail_url: `${appUrl}/api/payment/sslcommerz/fail`,
    cancel_url: `${appUrl}/api/payment/sslcommerz/cancel`,
    ipn_url: `${appUrl}/api/payment/sslcommerz/ipn`,
    cus_name: input.customerName,
    cus_email: input.customerEmail,
    cus_phone: input.customerPhone,
    cus_add1: input.shippingAddress,
    cus_city: "Dhaka",
    cus_country: "Bangladesh",
    shipping_method: "Courier",
    product_name: `Pharmacy Order ${sale.invoiceNo}`,
    product_category: "Healthcare",
    product_profile: "physical-goods",
  });

  await prisma.paymentLog.create({
    data: {
      saleId: sale.id,
      tranId: transactionId,
      amount: sale.totalAmount,
      status: session.gatewayPageURL ? "INITIATED" : "INIT_FAILED",
      rawPayload: session.raw as Prisma.InputJsonValue,
    },
  });

  if (!session.gatewayPageURL) {
    await prisma.$transaction(async (tx) => {
      await tx.sale.update({
        where: { id: sale.id },
        data: { paymentStatus: PaymentStatus.FAILED, orderStatus: OrderStatus.CANCELLED },
      });
      await restoreStockFromSale(tx, sale.id);
    });
    throw new ServiceError("Unable to initialize SSLCommerz payment gateway", 502);
  }

  return { invoiceNo: sale.invoiceNo, gatewayUrl: session.gatewayPageURL };
}
