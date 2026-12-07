import * as React from "react";
import { getCurrentUser } from "@/lib/auth";
import { getPublicSettings } from "@/services/storefront.service";
import { CartDrawer } from "@/components/store/cart-drawer";
import { StoreFooter } from "@/components/store/store-footer";
import { StoreNavbar } from "@/components/store/store-navbar";

async function StoreShell({ children }: { children: React.ReactNode }) {
  const [settings, user] = await Promise.all([
    getPublicSettings(),
    getCurrentUser(),
  ]);

  const isStaff = Boolean(user && user.role !== "CUSTOMER");

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <StoreNavbar
        pharmacyName={settings.pharmacyName}
        logoUrl={settings.logoUrl}
        isStaff={isStaff}
        isAuthenticated={Boolean(user)}
      />
      <main className="flex-1">{children}</main>
      <StoreFooter settings={settings} />
      <CartDrawer />
    </div>
  );
}

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <React.Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
          Loading storefront...
        </div>
      }
    >
      <StoreShell>{children}</StoreShell>
    </React.Suspense>
  );
}
