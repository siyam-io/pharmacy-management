import * as React from "react";
import { connection } from "next/server";
import { AlertTriangle, FolderTree, Pill, UserCog } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";

async function DashboardStats() {
  await connection();

  const [medicinesCount, categoriesCount, staffCount, medicinesWithStock] =
    await Promise.all([
      prisma.medicine.count({ where: { isActive: true } }),
      prisma.category.count(),
      prisma.user.count({
        where: { role: { in: ["ADMIN", "PHARMACIST", "STAFF"] }, isActive: true },
      }),
      prisma.medicine.findMany({
        where: { isActive: true },
        select: {
          lowStockThreshold: true,
          batches: {
            where: { quantity: { gt: 0 } },
            select: { quantity: true },
          },
        },
      }),
    ]);

  const lowStockCount = medicinesWithStock.filter((med) => {
    const totalQty = med.batches.reduce((sum, b) => sum + b.quantity, 0);
    return totalQty <= med.lowStockThreshold;
  }).length;

  const stats = [
    {
      label: "Active Medicines",
      value: medicinesCount,
      icon: Pill,
      accent: "text-primary bg-primary/10",
    },
    {
      label: "Categories",
      value: categoriesCount,
      icon: FolderTree,
      accent: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
    },
    {
      label: "Active Staff",
      value: staffCount,
      icon: UserCog,
      accent: "text-sky-600 dark:text-sky-400 bg-sky-500/10",
    },
    {
      label: "Low-Stock Alerts",
      value: lowStockCount,
      icon: AlertTriangle,
      accent: "text-amber-600 dark:text-amber-400 bg-amber-500/10",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card key={stat.label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.label}
              </CardTitle>
              <span className={`rounded-lg p-2 ${stat.accent}`}>
                <Icon className="h-4 w-4" />
              </span>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-foreground">{stat.value}</p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard Overview"
        subtitle="Live operational snapshot of your pharmacy inventory and team."
      />
      <React.Suspense
        fallback={
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-28 animate-pulse rounded-xl border border-border bg-card"
              />
            ))}
          </div>
        }
      >
        <DashboardStats />
      </React.Suspense>
    </div>
  );
}
