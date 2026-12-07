"use client";

import * as React from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  systemSettingsSchema,
  type SystemSettingsDTO,
  type SystemSettingsInput,
} from "@/lib/validations/settings";

interface SettingsFormProps {
  initialSettings: SystemSettingsDTO;
}

export function SettingsForm({ initialSettings }: SettingsFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SystemSettingsInput>({
    resolver: zodResolver(systemSettingsSchema) as Resolver<SystemSettingsInput>,
    defaultValues: {
      pharmacyName: initialSettings.pharmacyName,
      tagline: initialSettings.tagline ?? "",
      phone: initialSettings.phone ?? "",
      email: initialSettings.email ?? "",
      address: initialSettings.address ?? "",
      currency: initialSettings.currency,
      taxRate: initialSettings.taxRate,
    },
  });

  const onSubmit = async (values: SystemSettingsInput) => {
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = (await res.json()) as { error?: string };

    if (!res.ok) {
      toast.error(data.error ?? "Failed to update settings");
      return;
    }

    toast.success("System settings saved");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pharmacy Information</CardTitle>
        <CardDescription>
          These details appear on POS receipts, invoices, and the online storefront.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Pharmacy Name"
              error={errors.pharmacyName?.message}
              {...register("pharmacyName")}
            />
            <Input
              label="Tagline"
              error={errors.tagline?.message}
              {...register("tagline")}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Phone"
              error={errors.phone?.message}
              {...register("phone")}
            />
            <Input
              label="Email"
              type="email"
              error={errors.email?.message}
              {...register("email")}
            />
          </div>
          <Input
            label="Address"
            error={errors.address?.message}
            {...register("address")}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Currency Code"
              error={errors.currency?.message}
              {...register("currency")}
            />
            <Input
              label="Default Tax Rate (%)"
              type="number"
              step="0.01"
              error={errors.taxRate?.message}
              {...register("taxRate")}
            />
          </div>
          <div className="flex justify-end pt-2">
            <Button type="submit" isLoading={isSubmitting}>
              Save Settings
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
