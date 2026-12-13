"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { LogOut, Menu } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import type { SafeUser } from "@/types/auth";

interface AdminTopbarProps {
  user: SafeUser;
  onOpenMobile: () => void;
}

export function AdminTopbar({ user, onOpenMobile }: AdminTopbarProps) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = React.useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      toast.success("Signed out");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Failed to sign out");
      setLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-card/95 px-4 backdrop-blur-xs sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open navigation"
          className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden cursor-pointer"
        >
          <Menu className="h-4 w-4" strokeWidth={1.5} />
        </button>
        <span className="hidden text-xs font-medium uppercase tracking-wider text-muted-foreground sm:inline">
          Operations Console
        </span>
      </div>

      <div className="flex items-center gap-4">
        <ThemeToggle />
        <div className="hidden items-center gap-3.5 border-l border-border pl-4 sm:flex">
          <div className="space-y-1 text-right">
            <p className="text-xs font-medium leading-none text-foreground">{user.name}</p>
            <p className="text-[11px] leading-none text-muted-foreground">{user.email}</p>
          </div>
          <Badge variant="default" className="px-2.5 py-0.5 tracking-wide">{user.role}</Badge>
        </div>
        <Button variant="outline" size="sm" onClick={handleLogout} isLoading={loggingOut}>
          <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span className="hidden sm:inline">Logout</span>
        </Button>
      </div>
    </header>
  );
}
