import * as React from "react";
import { cn } from "@/lib/utils";

interface BrandIconProps {
  size?: number;
  className?: string;
}

export function BrandIcon({ size = 28, className }: BrandIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0 text-primary", className)}
    >
      <rect width="32" height="32" rx="8" fill="currentColor" />
      <rect x="13" y="6" width="6" height="20" rx="3" className="fill-primary-foreground" />
      <rect x="6" y="13" width="20" height="6" rx="3" className="fill-primary-foreground" />
      <rect x="14.5" y="14.5" width="3" height="3" rx="0.75" fill="currentColor" />
    </svg>
  );
}
