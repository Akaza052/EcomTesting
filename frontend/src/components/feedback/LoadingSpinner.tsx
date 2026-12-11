import { Loader2 } from "lucide-react";
import { cn } from "@/utils/cn";

interface LoadingSpinnerProps {
  label?: string;
  className?: string;
}

export function LoadingSpinner({
  label = "Loading...",
  className,
}: LoadingSpinnerProps) {
  return (
    <div
      role="status"
      className={cn(
        "inline-flex items-center gap-2 text-sm text-slate-600",
        className,
      )}
    >
      <Loader2 className="h-4 w-4 animate-spin text-blue-600" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function FullPageLoader({ label = "Checking session..." }: LoadingSpinnerProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="flex flex-col items-center gap-3 rounded-xl border border-slate-200 bg-white px-8 py-6 shadow-xs">
        <Loader2 className="h-7 w-7 animate-spin text-blue-600" aria-hidden="true" />
        <p className="text-sm font-medium text-slate-700">{label}</p>
      </div>
    </div>
  );
}

