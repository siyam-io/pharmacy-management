"use client";

import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ImageDropzone } from "@/components/ui/image-dropzone";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import { categorySchema, type CategoryInput } from "@/lib/validations/category";
import type { CategoryDTO } from "@/types/inventory";

interface CategoryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingCategory: CategoryDTO | null;
  onSaved: () => void;
}

const getDefaults = (cat: CategoryDTO | null): CategoryInput =>
  cat
    ? { name: cat.name, description: cat.description ?? "", imageUrl: cat.imageUrl ?? "" }
    : { name: "", description: "", imageUrl: "" };

export function CategoryFormModal({
  isOpen,
  onClose,
  editingCategory,
  onSaved,
}: CategoryFormModalProps) {
  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CategoryInput>({
    resolver: zodResolver(categorySchema),
    defaultValues: getDefaults(editingCategory),
  });
  const imageUrl = useWatch({ control, name: "imageUrl" }) ?? "";

  const onSubmit = async (values: CategoryInput) => {
    const url = editingCategory
      ? `/api/admin/categories/${editingCategory.id}`
      : "/api/admin/categories";
    const res = await fetch(url, {
      method: editingCategory ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = (await res.json()) as { error?: string };

    if (!res.ok) {
      toast.error(data.error ?? "Failed to save category");
      return;
    }

    toast.success(editingCategory ? "Category updated" : "Category created");
    onSaved();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingCategory ? "Edit Category" : "New Category"}
      description="Categories help organize medicines in POS and the storefront."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Category Name" error={errors.name?.message} {...register("name")} />
        <Textarea
          label="Description"
          error={errors.description?.message}
          {...register("description")}
        />
        <ImageDropzone
          label="Category Image (Optional)"
          value={imageUrl}
          onChange={(url) => setValue("imageUrl", url)}
          folder="categories"
          error={errors.imageUrl?.message}
        />
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {editingCategory ? "Save Changes" : "Create Category"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
