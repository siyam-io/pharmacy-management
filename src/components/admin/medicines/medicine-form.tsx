"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useForm, useWatch, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { medicineSchema, type MedicineInput } from "@/lib/validations/medicine";
import type { CategoryDTO, MedicineDTO } from "@/types/inventory";

interface MedicineFormProps {
  categories: CategoryDTO[];
  initialMedicine?: MedicineDTO;
}

const UNIT_OPTIONS = [
  { label: "Strip", value: "STRIP" },
  { label: "Piece", value: "PIECE" },
];

export function MedicineForm({ categories, initialMedicine }: MedicineFormProps) {
  const router = useRouter();
  const [uploading, setUploading] = React.useState(false);
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<MedicineInput>({
    resolver: zodResolver(medicineSchema) as Resolver<MedicineInput>,
    defaultValues: initialMedicine
      ? {
          name: initialMedicine.name,
          genericName: initialMedicine.genericName,
          manufacturer: initialMedicine.manufacturer,
          sku: initialMedicine.sku,
          description: initialMedicine.description ?? "",
          unitType: initialMedicine.unitType,
          piecesPerStrip: initialMedicine.piecesPerStrip,
          sellingPrice: initialMedicine.sellingPrice,
          imageUrl: initialMedicine.imageUrl ?? "",
          lowStockThreshold: initialMedicine.lowStockThreshold,
          isActive: initialMedicine.isActive,
          categoryId: initialMedicine.categoryId,
        }
      : { unitType: "STRIP", piecesPerStrip: 10, lowStockThreshold: 20, isActive: true, categoryId: categories[0]?.id ?? "" },
  });

  const imageUrl = useWatch({ control, name: "imageUrl" });
  const unitType = useWatch({ control, name: "unitType" });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: formData });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        toast.error(data.error ?? "Upload failed");
        return;
      }
      setValue("imageUrl", data.url);
      toast.success("Image uploaded");
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (values: MedicineInput) => {
    const url = initialMedicine ? `/api/admin/medicines/${initialMedicine.id}` : "/api/admin/medicines";
    const res = await fetch(url, {
      method: initialMedicine ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      toast.error(data.error ?? "Failed to save medicine");
      return;
    }
    toast.success(initialMedicine ? "Medicine updated" : "Medicine created");
    router.push("/admin/medicines");
    router.refresh();
  };

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Medicine Name" error={errors.name?.message} {...register("name")} />
            <Input label="Generic Name" error={errors.genericName?.message} {...register("genericName")} />
            <Input label="Manufacturer" error={errors.manufacturer?.message} {...register("manufacturer")} />
            <Input label="SKU" error={errors.sku?.message} {...register("sku")} />
            <Select
              label="Category"
              options={categories.map((c) => ({ label: c.name, value: c.id }))}
              error={errors.categoryId?.message}
              {...register("categoryId")}
            />
            <Select label="Unit Type" options={UNIT_OPTIONS} error={errors.unitType?.message} {...register("unitType")} />
            {unitType === "STRIP" && (
              <Input label="Pieces per Strip" type="number" min={1} max={100} error={errors.piecesPerStrip?.message} {...register("piecesPerStrip")} />
            )}
            <Input label="Selling Price (BDT)" type="number" step="0.01" error={errors.sellingPrice?.message} {...register("sellingPrice")} />
            <Input label="Low Stock Threshold" type="number" error={errors.lowStockThreshold?.message} {...register("lowStockThreshold")} />
          </div>
          <Textarea label="Description" error={errors.description?.message} {...register("description")} />
          <div className="grid gap-4 sm:grid-cols-2 items-end">
            <Input label="Image URL" placeholder="/uploads/medicines/..." error={errors.imageUrl?.message} {...register("imageUrl")} />
            <label className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-medium hover:bg-muted">
              <Upload className="h-4 w-4" />
              {uploading ? "Uploading..." : "Upload Image (Max 2MB)"}
              <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleImageUpload} disabled={uploading} />
            </label>
          </div>
          {imageUrl && <Image src={imageUrl} alt="Preview" width={80} height={80} unoptimized className="h-20 w-20 rounded-lg border border-border object-cover" />}
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input type="checkbox" className="h-4 w-4 rounded border-input accent-primary" {...register("isActive")} />
            Active in Catalog & Storefront
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => router.back()}>Cancel</Button>
            <Button type="submit" isLoading={isSubmitting}>
              {initialMedicine ? "Save Medicine" : "Create Medicine"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
