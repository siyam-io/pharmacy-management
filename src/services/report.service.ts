import { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { BreakdownStat, ReportSummary } from "@/types/reports";

function defaultMonthRange(): { start: Date; end: Date } {
  const now = new Date();
  return {
    start: new Date(now.getFullYear(), now.getMonth(), 1),
    end: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999),
  };
}

export async function getReportSummary(
  startDateStr?: string,
  endDateStr?: string
): Promise<ReportSummary> {
  const defaults = defaultMonthRange();
  const start = startDateStr ? new Date(startDateStr) : defaults.start;
  const end = endDateStr ? new Date(`${endDateStr}T23:59:59.999Z`) : defaults.end;

  const [sales, purchases, expenses] = await Promise.all([
    prisma.sale.findMany({
      where: { createdAt: { gte: start, lte: end }, orderStatus: { not: OrderStatus.CANCELLED } },
      include: { items: { select: { quantity: true, costPrice: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.purchase.findMany({
      where: { purchaseDate: { gte: start, lte: end } },
      include: { supplier: { select: { name: true } }, _count: { select: { items: true } } },
      orderBy: { purchaseDate: "desc" },
    }),
    prisma.expense.findMany({
      where: { expenseDate: { gte: start, lte: end } },
      orderBy: { expenseDate: "desc" },
    }),
  ]);

  let grossSales = 0;
  let cogs = 0;
  const sourceMap = new Map<string, BreakdownStat>();
  const methodMap = new Map<string, BreakdownStat>();

  for (const s of sales) {
    const amt = Number(s.totalAmount);
    grossSales += amt;
    for (const item of s.items) cogs += Number(item.costPrice) * item.quantity;

    const srcEntry = sourceMap.get(s.source) ?? { label: s.source, count: 0, amount: 0 };
    srcEntry.count += 1;
    srcEntry.amount = Number((srcEntry.amount + amt).toFixed(2));
    sourceMap.set(s.source, srcEntry);

    const mEntry = methodMap.get(s.paymentMethod) ?? { label: s.paymentMethod, count: 0, amount: 0 };
    mEntry.count += 1;
    mEntry.amount = Number((mEntry.amount + amt).toFixed(2));
    methodMap.set(s.paymentMethod, mEntry);
  }

  const totalPurchases = purchases.reduce((sum, p) => sum + Number(p.totalAmount), 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const grossProfit = grossSales - cogs;

  return {
    startDate: start.toISOString().slice(0, 10),
    endDate: end.toISOString().slice(0, 10),
    profitLoss: {
      grossSales: Number(grossSales.toFixed(2)),
      cogs: Number(cogs.toFixed(2)),
      grossProfit: Number(grossProfit.toFixed(2)),
      totalPurchases: Number(totalPurchases.toFixed(2)),
      totalExpenses: Number(totalExpenses.toFixed(2)),
      netProfit: Number((grossProfit - totalExpenses).toFixed(2)),
    },
    bySource: Array.from(sourceMap.values()),
    byPaymentMethod: Array.from(methodMap.values()),
    sales: sales.map((s) => ({
      id: s.id, invoiceNo: s.invoiceNo, source: s.source,
      paymentMethod: s.paymentMethod, paymentStatus: s.paymentStatus,
      customerName: s.customerName ?? "Walk-in",
      totalAmount: Number(s.totalAmount), createdAt: s.createdAt.toISOString(),
    })),
    purchases: purchases.map((p) => ({
      id: p.id, invoiceNo: p.invoiceNo, supplierName: p.supplier.name,
      itemCount: p._count.items, totalAmount: Number(p.totalAmount),
      purchaseDate: p.purchaseDate.toISOString(),
    })),
    expenses: expenses.map((e) => ({
      id: e.id, title: e.title, category: e.category,
      amount: Number(e.amount), expenseDate: e.expenseDate.toISOString(),
    })),
  };
}
