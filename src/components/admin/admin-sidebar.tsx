"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import type { Role } from "@prisma/client";
import { BrandIcon } from "@/components/ui/brand-icon";
import { ADMIN_NAV_GROUPS } from "@/config/admin-nav";
import { cn } from "@/lib/utils";

interface AdminSidebarProps {
  userRole: Role;
  pharmacyName: string;
  logoUrl: string | null;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function AdminSidebar({
  userRole,
  pharmacyName,
  logoUrl,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: AdminSidebarProps) {
  const pathname = usePathname();

  const allHrefs = ADMIN_NAV_GROUPS.flatMap((g) => g.items.map((i) => i.href));
  const isRouteActive = (href: string) => {
    if (pathname === href) return true;
    if (href === "/admin" || href === "/") return false;
    if (!pathname.startsWith(`${href}/`)) return false;
    return !allHrefs.some(
      (other) => other !== href && other.length > href.length && (pathname === other || pathname.startsWith(`${other}/`))
    );
  };

  const navContent = (
    <div className="flex h-full flex-col border-r border-border bg-card">
      <div className="flex h-14 items-center justify-between border-b border-border px-3">
        <Link href="/admin" className={cn("flex items-center gap-2 truncate text-sm font-semibold tracking-tight text-foreground", collapsed && "lg:justify-center lg:w-full")}>
          {logoUrl ? (
            <Image src={logoUrl} alt={pharmacyName} width={22} height={22} unoptimized className="h-5 w-5 shrink-0 rounded object-contain" />
          ) : (
            <BrandIcon size={22} />
          )}
          {!collapsed && <span className="truncate">{pharmacyName}</span>}
        </Link>
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden rounded-md p-1 text-muted-foreground hover:bg-muted lg:inline-flex cursor-pointer"
        >
          {collapsed ? <PanelLeftOpen className="h-4 w-4" strokeWidth={1.5} /> : <PanelLeftClose className="h-4 w-4" strokeWidth={1.5} />}
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="rounded-md p-1 text-muted-foreground hover:bg-muted lg:hidden cursor-pointer"
        >
          <X className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-2.5 py-4">
        {ADMIN_NAV_GROUPS.map((group) => {
          const visibleItems = group.items.filter(
            (item) => !item.roles || item.roles.includes(userRole)
          );
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.title} className="space-y-0.5">
              {!collapsed && (
                <p className="px-2.5 pb-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  {group.title}
                </p>
              )}
              {visibleItems.map((item) => {
                const Icon = item.icon;
                const isActive = isRouteActive(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onCloseMobile}
                    title={collapsed ? item.label : undefined}
                    className={cn(
                      "flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm transition-colors",
                      collapsed && "lg:justify-center lg:px-0",
                      isActive
                        ? "bg-primary/10 font-medium text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                    {!collapsed && <span>{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      <aside className={cn("hidden shrink-0 transition-all duration-200 lg:sticky lg:top-0 lg:block lg:h-screen", collapsed ? "w-16" : "w-60")}>{navContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-60 max-w-[80vw]">{navContent}</aside>
        </div>
      )}
    </>
  );
}
