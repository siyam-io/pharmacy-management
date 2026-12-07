"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { BrandingUploadField } from "@/components/admin/settings/branding-upload-field";
import {
  systemSettingsSchema,
  type SystemSettingsDTO,
  type SystemSettingsInput,
} from "@/lib/validations/settings";

interface SettingsFormProps {
  initialSettings: SystemSettingsDTO;
}

function toFormValues(s: SystemSettingsDTO): SystemSettingsInput {
  return {
    pharmacyName: s.pharmacyName,
    tagline: s.tagline ?? "",
    phone: s.phone ?? "",
    email: s.email ?? "",
    address: s.address ?? "",
    logoUrl: s.logoUrl ?? "",
    faviconUrl: s.faviconUrl ?? "",
    operatingHours: s.operatingHours || "Sat - Thu, 9:00 AM - 10:00 PM",
    currency: s.currency,
    taxRate: s.taxRate,
    codChargeInsideDhaka: s.codChargeInsideDhaka,
    codChargeOutsideDhaka: s.codChargeOutsideDhaka,
  };
}

export function SettingsForm({ initialSettings }: SettingsFormProps) {
  const router = useRouter();
  const {
    register,
    control,
    setValue,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SystemSettingsInput>({
    resolver: zodResolver(systemSettingsSchema) as Resolver<SystemSettingsInput>,
    defaultValues: toFormValues(initialSettings),
  });

  const logoUrl = useWatch({ control, name: "logoUrl" }) ?? "";
  const faviconUrl = useWatch({ control, name: "faviconUrl" }) ?? "";

  const onSubmit = async (values: SystemSettingsInput) => {
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = (await res.json()) as { settings?: SystemSettingsDTO; error?: string };
    if (!res.ok) {
      toast.error(data.error ?? "Failed to update settings");
      return;
    }
    if (data.settings) reset(toFormValues(data.settings));
    toast.success("System settings saved");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Branding</CardTitle>
          <CardDescription>Upload your pharmacy logo and browser page icon (favicon).</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <BrandingUploadField label="Logo" value={logoUrl} onChange={(u) => setValue("logoUrl", u)} error={errors.logoUrl?.message} />
          <BrandingUploadField label="Page Icon (Favicon)" value={faviconUrl} onChange={(u) => setValue("faviconUrl", u)} error={errors.faviconUrl?.message} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Pharmacy Information</CardTitle>
          <CardDescription>Displayed on storefront pages, receipts, and customer communications.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Pharmacy Name" error={errors.pharmacyName?.message} {...register("pharmacyName")} />
            <Input label="Tagline" error={errors.tagline?.message} {...register("tagline")} />
            <Input label="Phone" error={errors.phone?.message} {...register("phone")} />
            <Input label="Email" type="email" error={errors.email?.message} {...register("email")} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Address" error={errors.address?.message} {...register("address")} />
            <Input label="Operating Hours" error={errors.operatingHours?.message} {...register("operatingHours")} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tax & Delivery Charges</CardTitle>
          <CardDescription>Server-enforced tax rate and zone-based Cash on Delivery fees.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Input label="Currency Code" error={errors.currency?.message} {...register("currency")} />
          <Input label="Default Tax Rate (%)" type="number" step="0.01" error={errors.taxRate?.message} {...register("taxRate")} />
          <Input label="COD Charge — Inside Dhaka (BDT)" type="number" step="0.01" error={errors.codChargeInsideDhaka?.message} {...register("codChargeInsideDhaka")} />
          <Input label="COD Charge — Outside Dhaka (BDT)" type="number" step="0.01" error={errors.codChargeOutsideDhaka?.message} {...register("codChargeOutsideDhaka")} />
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" isLoading={isSubmitting}>Save Settings</Button>
      </div>
    </form>
  );
}
