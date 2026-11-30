import * as React from "react";
import { cn } from "@/lib/utils";

type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "danger";

interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: "sm" | "md" | "lg";
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-lg font-medium transition-colors",
        "focus:outline-none focus:ring-2 focus:ring-offset-2",
        "disabled:pointer-events-none disabled:opacity-50",

        variant === "primary" &&
          "bg-[var(--usus-primary)] text-[var(--usus-on-primary)] hover:bg-[var(--usus-primary-hover)]",

        variant === "secondary" &&
          "bg-[var(--usus-surface-soft)] text-[var(--usus-text)] hover:bg-[var(--usus-border)]",

        variant === "outline" &&
          "border border-[var(--usus-border)] bg-[var(--usus-surface)] text-[var(--usus-text)] hover:bg-[var(--usus-surface-soft)]",

        variant === "ghost" &&
          "text-[var(--usus-text-muted)] hover:bg-[var(--usus-surface-soft)] hover:text-[var(--usus-text)]",

        variant === "danger" &&
          "bg-[var(--usus-danger)] text-[var(--usus-on-danger)] hover:opacity-90",

        size === "sm" && "h-9 px-3 text-sm",
        size === "md" && "h-10 px-4 text-sm",
        size === "lg" && "h-12 px-6 text-base",

        className
      )}
      {...props}
    />
  );
}
