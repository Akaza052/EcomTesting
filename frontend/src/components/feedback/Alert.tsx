import type { ReactNode } from "react";
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from "lucide-react";
import { cn } from "@/utils/cn";

type AlertVariant = "error" | "success" | "warning" | "info";

interface AlertProps {
  variant?: AlertVariant;
  tone?: AlertVariant;
  title?: string;
  children: ReactNode;
  className?: string;
}

const ALERT_STYLES: Record<
  AlertVariant,
  { container: string; iconColor: string; Icon: typeof Info }
> = {
  error: {
    container: "border-red-200 bg-red-50 text-red-900",
    iconColor: "text-red-600",
    Icon: AlertCircle,
  },
  success: {
    container: "border-emerald-200 bg-emerald-50 text-emerald-900",
    iconColor: "text-emerald-600",
    Icon: CheckCircle2,
  },
  warning: {
    container: "border-amber-200 bg-amber-50 text-amber-900",
    iconColor: "text-amber-600",
    Icon: AlertTriangle,
  },
  info: {
    container: "border-blue-200 bg-blue-50 text-blue-900",
    iconColor: "text-blue-600",
    Icon: Info,
  },
};

export function Alert({
  variant,
  tone,
  title,
  children,
  className,
}: AlertProps) {
  const resolvedVariant = variant ?? tone ?? "error";
  const { container, iconColor, Icon } = ALERT_STYLES[resolvedVariant];

  return (
    <div
      role={resolvedVariant === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-3 rounded-lg border px-4 py-3 text-sm",
        container,
        className,
      )}
    >
      <Icon
        className={cn("mt-0.5 h-4 w-4 shrink-0", iconColor)}
        aria-hidden="true"
      />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        <div className={cn(title && "mt-0.5")}>{children}</div>
      </div>
    </div>
  );
}

