"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { CategoryFormModal } from "@/components/admin/categories/category-form-modal";
import { CategoryTable } from "@/components/admin/categories/category-table";
import type { CategoryDTO } from "@/types/inventory";

interface CategoryManagerProps {
  initialCategories: CategoryDTO[];
}

export function CategoryManager({ initialCategories }: CategoryManagerProps) {
  const [categories, setCategories] = React.useState<CategoryDTO[]>(initialCategories);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<CategoryDTO | null>(null);

  const refresh = async () => {
    const res = await fetch("/api/admin/categories");
    if (res.ok) {
      const data = (await res.json()) as { categories: CategoryDTO[] };
      setCategories(data.categories);
    }
  };

  const handleDelete = async (cat: CategoryDTO) => {
    const res = await fetch(`/api/admin/categories/${cat.id}`, { method: "DELETE" });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      toast.error(data.error ?? "Failed to delete category");
      return;
    }
    toast.success("Category deleted");
    await refresh();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Medicine Categories"
        subtitle="Manage catalog categories and storefront organization."
        action={
          <Button
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Category
          </Button>
        }
      />

      <CategoryTable
        categories={categories}
        onEdit={(cat) => {
          setEditing(cat);
          setModalOpen(true);
        }}
        onDelete={handleDelete}
      />

      <CategoryFormModal
        key={editing?.id ?? "new"}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        editingCategory={editing}
        onSaved={refresh}
      />
    </div>
  );
}
