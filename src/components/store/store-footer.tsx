import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { BrandIcon } from "@/components/ui/brand-icon";
import type { SystemSettingsDTO } from "@/lib/validations/settings";

interface StoreFooterProps {
  settings: SystemSettingsDTO;
}

const QUICK_LINKS = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Services", href: "/services" },
  { label: "Health Guides", href: "/health-blog" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const POLICY_LINKS = [
  { label: "FAQ", href: "/faq" },
  { label: "Delivery Policy", href: "/delivery-policy" },
  { label: "Return Policy", href: "/return-policy" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms" },
];

export function StoreFooter({ settings }: StoreFooterProps) {
  return (
    <footer className="mt-auto border-t border-border bg-card">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4 sm:px-6">
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            {settings.logoUrl ? (
              <Image src={settings.logoUrl} alt={settings.pharmacyName} width={24} height={24} unoptimized className="h-6 w-6 rounded object-contain" />
            ) : (
              <BrandIcon size={24} />
            )}
            <p className="font-semibold tracking-tight text-foreground">
              {settings.pharmacyName}
            </p>
          </div>
          {settings.tagline && <p className="text-muted-foreground">{settings.tagline}</p>}
          {settings.address && <p className="pt-1 text-xs text-muted-foreground">{settings.address}</p>}
          {settings.phone && <p className="text-xs text-muted-foreground tabular-nums">{settings.phone}</p>}
          {settings.email && <p className="text-xs text-muted-foreground">{settings.email}</p>}
          <p className="text-xs text-muted-foreground">{settings.operatingHours}</p>
        </div>

        <div className="space-y-2.5 text-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Navigation</p>
          <ul className="space-y-1.5 text-muted-foreground">
            {QUICK_LINKS.map((l) => (
              <li key={l.href}><Link href={l.href} className="hover:text-foreground transition-colors">{l.label}</Link></li>
            ))}
          </ul>
        </div>

        <div className="space-y-2.5 text-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Policies & Help</p>
          <ul className="space-y-1.5 text-muted-foreground">
            {POLICY_LINKS.map((l) => (
              <li key={l.href}><Link href={l.href} className="hover:text-foreground transition-colors">{l.label}</Link></li>
            ))}
          </ul>
        </div>

        <div className="space-y-2.5 text-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Payments & Portal</p>
          <p className="text-xs text-muted-foreground">Accepted: Cash on Delivery, SSLCommerz (Cards, bKash, Nagad).</p>
          <p className="text-xs text-muted-foreground">FEFO batch-verified pharmaceutical inventory.</p>
          <Link href="/admin" className="inline-block pt-1 text-xs font-medium text-primary hover:underline">
            Staff & Admin Portal
          </Link>
        </div>
      </div>
    </footer>
  );
}
