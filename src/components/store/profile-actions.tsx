"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LayoutDashboard, LogOut } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

interface ProfileActionsProps {
  isStaff: boolean;
}

export function ProfileActions({ isStaff }: ProfileActionsProps) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = React.useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    toast.success("Signed out");
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link href={isStaff ? "/admin" : "/dashboard"}>
        <Button variant="outline" size="sm">
          <LayoutDashboard className="h-4 w-4" strokeWidth={1.5} />
          {isStaff ? "Admin Portal" : "My Dashboard"}
        </Button>
      </Link>
      <Button
        variant="outline"
        size="sm"
        onClick={handleLogout}
        isLoading={loggingOut}
      >
        <LogOut className="h-4 w-4" strokeWidth={1.5} />
        Logout
      </Button>
    </div>
  );
}
