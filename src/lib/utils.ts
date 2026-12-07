import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(
  amount: number | string | { toString(): string } | null | undefined,
  currency = "BDT"
): string {
  if (amount === null || amount === undefined) {
    return currency === "BDT" ? "৳0.00" : `${currency} 0.00`;
  }
  const numericAmount =
    typeof amount === "number" ? amount : Number(amount.toString());

  if (Number.isNaN(numericAmount)) {
    return currency === "BDT" ? "৳0.00" : `${currency} 0.00`;
  }

  const formatted = new Intl.NumberFormat("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numericAmount);

  if (currency === "BDT") {
    return `৳${formatted}`;
  }

  return `${currency} ${formatted}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

