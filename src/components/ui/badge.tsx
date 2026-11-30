import * as React from "react";
import { cn } from "@/lib/utils";

type BadgeVariant =
  | "default"
  | "success"
  | "warning"
  | "danger"
  | "info";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({
  className,
  variant = "default",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",

        variant === "default" && "bg-[var(--usus-surface-soft)] text-[var(--usus-text)]",
        variant === "success" && "bg-[var(--usus-success-soft)] text-[var(--usus-success)]",
        variant === "warning" && "bg-[var(--usus-warning-soft)] text-[var(--usus-warning)]",
        variant === "danger" && "bg-[var(--usus-danger-soft)] text-[var(--usus-danger)]",
        variant === "info" && "bg-[var(--usus-primary-soft)] text-blue-700",

        className
      )}
      {...props}
    />
  );
}
