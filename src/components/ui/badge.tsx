import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "success" | "warning" | "danger" | "info";
}

const variantClasses: Record<NonNullable<BadgeProps["variant"]>, string> = {
  default: "border-border bg-transparent text-muted-foreground",
  success: "border-border bg-transparent text-foreground",
  warning: "border-border bg-transparent text-amber-700 dark:text-amber-400",
  danger: "border-border bg-transparent text-destructive",
  info: "border-border bg-transparent text-foreground",
};

export function Badge({
  className,
  variant = "default",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium tracking-tight tabular-nums",
        variantClasses[variant],
        className
      )}
      {...props}
    />
  );
}
