"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { AuthCard } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { registerSchema, type RegisterInput } from "@/lib/validations/auth";
import type { SafeUser } from "@/types/auth";

export default function RegisterPage() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterInput) => {
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = (await res.json()) as { user?: SafeUser; error?: string };

      if (!res.ok || !data.user) {
        toast.error(data.error ?? "Registration failed");
        return;
      }

      toast.success("Account created successfully");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Network error. Please try again.");
    }
  };

  return (
    <AuthCard
      title="Create Customer Account"
      description="Register to order medicines online and track your prescriptions."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Full Name"
          placeholder="Rahim Uddin"
          error={errors.name?.message}
          {...register("name")}
        />
        <Input
          label="Email"
          type="email"
          placeholder="rahim@example.com"
          error={errors.email?.message}
          {...register("email")}
        />
        <Input
          label="Phone (Optional)"
          placeholder="+8801712345678"
          error={errors.phone?.message}
          {...register("phone")}
        />
        <Input
          label="Delivery Address (Optional)"
          placeholder="House 10, Road 4, Dhaka"
          error={errors.address?.message}
          {...register("address")}
        />
        <Input
          label="Password"
          type="password"
          placeholder="Minimum 6 characters"
          error={errors.password?.message}
          {...register("password")}
        />
        <Button type="submit" className="w-full" isLoading={isSubmitting}>
          Create Account
        </Button>
      </form>
    </AuthCard>
  );
}
