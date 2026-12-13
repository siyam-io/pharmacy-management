"use client";

import * as React from "react";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { AdminTopbar } from "@/components/admin/admin-topbar";
import type { SafeUser } from "@/types/auth";

interface AdminShellProps {
  user: SafeUser;
  pharmacyName: string;
  logoUrl: string | null;
  children: React.ReactNode;
}

export function AdminShell({ user, pharmacyName, logoUrl, children }: AdminShellProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [collapsed, setCollapsed] = React.useState(false);

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <AdminSidebar
        userRole={user.role}
        pharmacyName={pharmacyName}
        logoUrl={logoUrl}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((v) => !v)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopbar user={user} onOpenMobile={() => setMobileOpen(true)} />
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
