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
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        Skip to main content
      </a>
      <StoreNavbar
        pharmacyName={settings.pharmacyName}
        logoUrl={settings.logoUrl}
        isStaff={isStaff}
        isAuthenticated={Boolean(user)}
      />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">{children}</main>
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
