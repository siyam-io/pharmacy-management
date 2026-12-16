import * as React from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getSystemSettings } from "@/services/settings.service";
import { AdminShell } from "@/components/admin/admin-shell";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

async function AdminAuthGate({ children }: { children: React.ReactNode }) {
  const [user, settings] = await Promise.all([
    getCurrentUser(),
    getSystemSettings(),
  ]);

  if (!user) {
    redirect("/login");
  }

  if (user.role === "CUSTOMER") {
    redirect("/");
  }

  return (
    <AdminShell
      user={user}
      pharmacyName={settings.pharmacyName}
      logoUrl={settings.logoUrl}
    >
      {children}
    </AdminShell>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <React.Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
          Loading admin console...
        </div>
      }
    >
      <AdminAuthGate>{children}</AdminAuthGate>
    </React.Suspense>
  );
}
