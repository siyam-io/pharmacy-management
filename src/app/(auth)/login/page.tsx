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
import { loginSchema, type LoginInput } from "@/lib/validations/auth";
import type { SafeUser } from "@/types/auth";

export default function LoginPage() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginInput) => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = (await res.json()) as { user?: SafeUser; error?: string };

      if (!res.ok || !data.user) {
        toast.error(data.error ?? "Login failed");
        return;
      }

      toast.success(`Welcome back, ${data.user.name}`);
      if (data.user.role === "CUSTOMER") {
        router.push("/dashboard");
      } else {
        router.push("/admin");
      }
      router.refresh();
    } catch {
      toast.error("Network error. Please try again.");
    }
  };

  const fillDemo = (email: string, password: string) => {
    setValue("email", email);
    setValue("password", password);
  };

  return (
    <AuthCard
      title="Sign in to Account"
      description="Enter your credentials to access your account or pharmacy dashboard."
      footer={
        <>
          New customer?{" "}
          <Link href="/register" className="font-medium text-primary hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Email"
          type="email"
          placeholder="admin@pharma.local"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <Input
          label="Password"
          type="password"
          placeholder="••••••••"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password")}
        />
        <Button type="submit" className="w-full" isLoading={isSubmitting}>
          Sign In
        </Button>
      </form>

      <div className="rounded-lg border border-border bg-muted/50 p-3 text-xs text-muted-foreground">
        <p className="mb-1.5 font-semibold text-foreground">Demo Credentials:</p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => fillDemo("admin@pharma.local", "Admin@123")}
            className="rounded border border-border bg-card px-2 py-1 text-foreground hover:border-primary cursor-pointer"
          >
            Admin: admin@pharma.local / Admin@123
          </button>
          <button
            type="button"
            onClick={() => fillDemo("staff@pharma.local", "Staff@123")}
            className="rounded border border-border bg-card px-2 py-1 text-foreground hover:border-primary cursor-pointer"
          >
            Staff: staff@pharma.local / Staff@123
          </button>
          <button
            type="button"
            onClick={() => fillDemo("customer@pharma.local", "Customer@123")}
            className="rounded border border-border bg-card px-2 py-1 text-foreground hover:border-primary cursor-pointer"
          >
            User: customer@pharma.local / Customer@123
          </button>
        </div>
      </div>
    </AuthCard>
  );
}
