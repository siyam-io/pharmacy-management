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

function clampPage(v?: number) {
  return Math.max(1, Number.isFinite(v) ? Math.floor(v!) : 1);
}

export async function getReportSummary(
  startDateStr?: string,
  endDateStr?: string,
  pagination: { salesPage?: number; purchasesPage?: number; expensesPage?: number; limit?: number } = {}
): Promise<ReportSummary> {
  const defaults = defaultMonthRange();
  const start = startDateStr ? new Date(startDateStr) : defaults.start;
  const end = endDateStr ? new Date(`${endDateStr}T23:59:59.999Z`) : defaults.end;
  const limit = Math.min(100, Math.max(1, pagination.limit ?? 15));
  const salesPage = clampPage(pagination.salesPage);
  const purchasesPage = clampPage(pagination.purchasesPage);
  const expensesPage = clampPage(pagination.expensesPage);

  const saleWhere = { createdAt: { gte: start, lte: end }, orderStatus: { not: OrderStatus.CANCELLED } };
  const purchaseWhere = { purchaseDate: { gte: start, lte: end } };
  const expenseWhere = { expenseDate: { gte: start, lte: end } };

  const [saleStats, purchaseAgg, expenseAgg, sales, salesTotal, purchases, purchasesTotal, expenses, expensesTotal] =
    await Promise.all([
      prisma.sale.findMany({
        where: saleWhere,
        select: { source: true, paymentMethod: true, totalAmount: true, items: { select: { quantity: true, costPrice: true } } },
      }),
      prisma.purchase.aggregate({ where: purchaseWhere, _sum: { totalAmount: true } }),
      prisma.expense.aggregate({ where: expenseWhere, _sum: { amount: true } }),
      prisma.sale.findMany({ where: saleWhere, orderBy: { createdAt: "desc" }, skip: (salesPage - 1) * limit, take: limit }),
      prisma.sale.count({ where: saleWhere }),
      prisma.purchase.findMany({
        where: purchaseWhere,
        include: { supplier: { select: { name: true } }, _count: { select: { items: true } } },
        orderBy: { purchaseDate: "desc" },
        skip: (purchasesPage - 1) * limit,
        take: limit,
      }),
      prisma.purchase.count({ where: purchaseWhere }),
      prisma.expense.findMany({ where: expenseWhere, orderBy: { expenseDate: "desc" }, skip: (expensesPage - 1) * limit, take: limit }),
      prisma.expense.count({ where: expenseWhere }),
    ]);

  let grossSales = 0;
  let cogs = 0;
  const sourceMap = new Map<string, BreakdownStat>();
  const methodMap = new Map<string, BreakdownStat>();

  for (const s of saleStats) {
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

  const totalPurchases = Number(purchaseAgg._sum.totalAmount ?? 0);
  const totalExpenses = Number(expenseAgg._sum.amount ?? 0);
  const grossProfit = grossSales - cogs;
  const pageMeta = (total: number, page: number) => ({ total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) });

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
    sales: {
      items: sales.map((s) => ({
        id: s.id, invoiceNo: s.invoiceNo, source: s.source, paymentMethod: s.paymentMethod,
        paymentStatus: s.paymentStatus, customerName: s.customerName ?? "Walk-in",
        totalAmount: Number(s.totalAmount), createdAt: s.createdAt.toISOString(),
      })),
      ...pageMeta(salesTotal, salesPage),
    },
    purchases: {
      items: purchases.map((p) => ({
        id: p.id, invoiceNo: p.invoiceNo, supplierName: p.supplier.name,
        itemCount: p._count.items, totalAmount: Number(p.totalAmount), purchaseDate: p.purchaseDate.toISOString(),
      })),
      ...pageMeta(purchasesTotal, purchasesPage),
    },
    expenses: {
      items: expenses.map((e) => ({
        id: e.id, title: e.title, category: e.category, amount: Number(e.amount), expenseDate: e.expenseDate.toISOString(),
      })),
      ...pageMeta(expensesTotal, expensesPage),
    },
  };
}
