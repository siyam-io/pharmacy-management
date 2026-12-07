import * as React from "react";
import { connection } from "next/server";
import { listCategories } from "@/services/category.service";
import { CategoryManager } from "@/components/admin/categories/category-manager";

async function CategoriesContent() {
  await connection();
  const initialCategories = await listCategories();
  return <CategoryManager initialCategories={initialCategories} />;
}

export default function AdminCategoriesPage() {
  return (
    <React.Suspense
      fallback={<div className="h-64 animate-pulse rounded-xl bg-card border border-border" />}
    >
      <CategoriesContent />
    </React.Suspense>
  );
}
