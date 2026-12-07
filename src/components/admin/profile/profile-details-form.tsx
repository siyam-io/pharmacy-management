"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  profileUpdateSchema,
  type ProfileUpdateInput,
} from "@/lib/validations/auth";
import type { SafeUser } from "@/types/auth";

interface ProfileDetailsFormProps {
  user: SafeUser;
}

export function ProfileDetailsForm({ user }: ProfileDetailsFormProps) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileUpdateInput>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      name: user.name,
      phone: user.phone ?? "",
      address: user.address ?? "",
    },
  });

  const onSubmit = async (values: ProfileUpdateInput) => {
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "profile", ...values }),
    });
    const data = (await res.json()) as { error?: string };

    if (!res.ok) {
      toast.error(data.error ?? "Failed to update profile");
      return;
    }

    toast.success("Profile updated");
    router.refresh();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Personal Details</CardTitle>
        <CardDescription>
          Update your display name, contact number, and address.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Email" value={user.email} disabled />
          <Input
            label="Full Name"
            error={errors.name?.message}
            {...register("name")}
          />
          <Input
            label="Phone"
            error={errors.phone?.message}
            {...register("phone")}
          />
          <Input
            label="Address"
            error={errors.address?.message}
            {...register("address")}
          />
          <div className="flex justify-end">
            <Button type="submit" isLoading={isSubmitting}>
              Save Profile
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
