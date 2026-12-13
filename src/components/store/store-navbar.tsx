"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, ShoppingBag, X } from "lucide-react";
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
  const { items, setOpen } = useShopCartStore();
  const [mobileMenu, setMobileMenu] = React.useState(false);
  const mounted = React.useSyncExternalStore(() => () => {}, () => true, () => false);
  const count = mounted ? items.reduce((sum, i) => sum + i.quantity, 0) : 0;

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenu((v) => !v)}
            aria-label="Toggle menu"
            className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden cursor-pointer"
          >
            {mobileMenu ? <X className="h-4 w-4" strokeWidth={1.5} /> : <Menu className="h-4 w-4" strokeWidth={1.5} />}
          </button>
          <Link href="/" className="flex items-center gap-2.5 text-base font-semibold tracking-tight text-foreground sm:text-lg">
            {logoUrl ? (
              <Image src={logoUrl} alt={pharmacyName} width={28} height={28} unoptimized className="h-7 w-7 rounded object-contain" />
            ) : (
              <BrandIcon size={28} />
            )}
            <span>{pharmacyName}</span>
          </Link>
        </div>

        <nav className="hidden items-center gap-6 text-sm text-muted-foreground lg:flex">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-foreground transition-colors">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button variant="outline" size="sm" onClick={() => setOpen(true)} aria-label="Open shopping cart">
            <ShoppingBag className="h-4 w-4" strokeWidth={1.5} />
            <span className="hidden sm:inline">Cart</span>
            <span className="tabular-nums text-xs text-muted-foreground">({count})</span>
          </Button>
          {isAuthenticated && !isStaff && (
            <Link href="/dashboard"><Button variant="outline" size="sm">Dashboard</Button></Link>
          )}
          {isAuthenticated && (
            <Link href="/profile"><Button variant="outline" size="sm">Profile</Button></Link>
          )}
          {isStaff ? (
            <Link href="/admin"><Button size="sm">Admin Portal</Button></Link>
          ) : !isAuthenticated ? (
            <Link href="/login"><Button size="sm">Login</Button></Link>
          ) : null}
        </div>
      </div>

      {mobileMenu && (
        <nav className="border-t border-border bg-card px-4 py-3 lg:hidden">
          <div className="flex flex-col space-y-1 text-sm">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenu(false)}
                className="rounded-md px-3 py-2 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
