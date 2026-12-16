"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, LogOut, Menu, ShoppingBag, User, X } from "lucide-react";
import { toast } from "sonner";
import { BrandIcon } from "@/components/ui/brand-icon";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useShopCartStore } from "@/store/shop-cart.store";

interface StoreNavbarProps {
  pharmacyName: string;
  logoUrl: string | null;
  isStaff: boolean;
  isAuthenticated: boolean;
}

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Services", href: "/services" },
  { label: "Health Guides", href: "/health-blog" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function StoreNavbar({ pharmacyName, logoUrl, isStaff, isAuthenticated }: StoreNavbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { items, setOpen } = useShopCartStore();
  const [mobileMenu, setMobileMenu] = React.useState(false);
  const mounted = React.useSyncExternalStore(() => () => {}, () => true, () => false);
  const count = mounted ? items.reduce((sum, i) => sum + i.quantity, 0) : 0;

  const handleLogout = async () => {
    setMobileMenu(false);
    await fetch("/api/auth/logout", { method: "POST" });
    toast.success("Signed out");
    router.push("/login");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur-xs">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:h-16 sm:px-6">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setMobileMenu((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={mobileMenu}
            aria-controls="mobile-store-nav"
            className="shrink-0 rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden cursor-pointer"
          >
            {mobileMenu ? <X className="h-5 w-5" strokeWidth={1.5} /> : <Menu className="h-5 w-5" strokeWidth={1.5} />}
          </button>
          <Link href="/" className="flex min-w-0 items-center gap-2 text-sm font-semibold tracking-tight text-foreground sm:gap-2.5 sm:text-lg">
            {logoUrl ? (
              <Image src={logoUrl} alt={pharmacyName} width={26} height={26} unoptimized className="h-6 w-6 shrink-0 rounded object-contain sm:h-7 sm:w-7" />
            ) : (
              <BrandIcon size={24} className="shrink-0" />
            )}
            <span className="truncate">{pharmacyName}</span>
          </Link>
        </div>

        <nav aria-label="Main navigation" className="hidden items-center gap-6 text-sm text-muted-foreground lg:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
              className="hover:text-foreground transition-colors aria-[current=page]:font-medium aria-[current=page]:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <ThemeToggle />
          <Button variant="outline" size="sm" onClick={() => setOpen(true)} aria-label="Open shopping cart" className="px-2.5 sm:px-3">
            <ShoppingBag className="h-4 w-4" strokeWidth={1.5} />
            <span className="hidden sm:inline">Cart</span>
            <span className="tabular-nums text-xs text-muted-foreground">({count})</span>
          </Button>
          {isAuthenticated && (
            <Link href="/profile" aria-label="Profile">
              <Button variant="outline" size="sm" className="px-2.5 sm:px-3">
                <User className="h-4 w-4" strokeWidth={1.5} />
                <span className="hidden sm:inline">Profile</span>
              </Button>
            </Link>
          )}
          {isAuthenticated && (
            <Button variant="ghost" size="sm" onClick={handleLogout} aria-label="Logout" className="hidden sm:inline-flex text-muted-foreground hover:text-foreground">
              <LogOut className="h-4 w-4" strokeWidth={1.5} />
              <span className="hidden md:inline">Logout</span>
            </Button>
          )}
          {isStaff ? (
            <Link href="/admin" className="hidden sm:inline-flex"><Button size="sm">Admin</Button></Link>
          ) : !isAuthenticated ? (
            <Link href="/login"><Button size="sm">Login</Button></Link>
          ) : null}
        </div>
      </div>

      {mobileMenu && (
        <nav id="mobile-store-nav" aria-label="Mobile navigation" className="border-t border-border bg-card px-4 py-3 lg:hidden">
          <div className="flex flex-col space-y-1 text-sm">
            {NAV_LINKS.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setMobileMenu(false)} className="rounded-md px-3 py-2 text-muted-foreground hover:bg-muted hover:text-foreground">
                {link.label}
              </Link>
            ))}
            <div className="my-2 border-t border-border pt-2">
              {isAuthenticated ? (
                <>
                  <Link href="/profile" onClick={() => setMobileMenu(false)} className="flex items-center gap-2 rounded-md px-3 py-2 text-foreground hover:bg-muted">
                    <User className="h-4 w-4" strokeWidth={1.5} /> Profile
                  </Link>
                  <Link href={isStaff ? "/admin" : "/dashboard"} onClick={() => setMobileMenu(false)} className="flex items-center gap-2 rounded-md px-3 py-2 text-foreground hover:bg-muted">
                    <LayoutDashboard className="h-4 w-4" strokeWidth={1.5} /> {isStaff ? "Admin Portal" : "My Dashboard"}
                  </Link>
                  <button type="button" onClick={handleLogout} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-destructive hover:bg-muted cursor-pointer">
                    <LogOut className="h-4 w-4" strokeWidth={1.5} /> Logout
                  </button>
                </>
              ) : (
                <Link href="/login" onClick={() => setMobileMenu(false)} className="block rounded-md px-3 py-2 font-medium text-primary hover:bg-muted">
                  Sign In / Register
                </Link>
              )}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
