import { Inbox } from "lucide-react";
import { isValidElement, type ComponentType, type ReactNode } from "react";
import { cn } from "@/utils/cn";

type EmptyStateIcon = ReactNode | ComponentType<{ className?: string }>;

interface EmptyStateProps {
  title: string;
  description?: string;
  text?: string;
  icon?: EmptyStateIcon;
  action?: ReactNode;
  className?: string;
}

function renderEmptyIcon(icon: EmptyStateIcon | undefined): ReactNode {
  if (!icon) {
    return <Inbox className="h-5 w-5" aria-hidden="true" />;
  }
  if (isValidElement(icon)) {
    return icon;
  }
  if (
    typeof icon === "function" ||
    (typeof icon === "object" && "$$typeof" in icon)
  ) {
    const IconComponent = icon as ComponentType<{ className?: string }>;
    return <IconComponent className="h-5 w-5" aria-hidden="true" />;
  }
  return icon;
}

export function EmptyState({
  title,
  description,
  text,
  icon,
  action,
  className,
}: EmptyStateProps) {
  const body = description ?? text ?? "";

  return (
    <div
      role="status"
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-10 text-center",
        className,
      )}
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-white text-slate-400 shadow-xs ring-1 ring-slate-200">
        {renderEmptyIcon(icon)}
      </div>
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      {body && (
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
          {body}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
