
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/utils/cn";

type BadgeVariant = "neutral" | "info" | "success" | "warning" | "danger";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  tone?: BadgeVariant;
  children: ReactNode;
}

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  neutral: "bg-slate-100 text-slate-700 border-slate-200",
  info: "bg-blue-50 text-blue-700 border-blue-200",
  success: "bg-emerald-50 text-emerald-700 border-emerald-200",
  warning: "bg-amber-50 text-amber-800 border-amber-200",
  danger: "bg-red-50 text-red-700 border-red-200",
};

export function Badge({
  variant,
  tone,
  className,
  children,
  ...props
}: BadgeProps) {
  const selectedVariant = variant ?? tone ?? "neutral";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        BADGE_CLASSES[selectedVariant],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}

