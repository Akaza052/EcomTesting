import { Minus, Plus } from "lucide-react";
import { cn } from "@/utils/cn";

interface Props { value: number; onChange: (n: number) => void; label: string; max?: number | null; disabled?: boolean; className?: string }

export const QuantityStepper = ({ value, onChange, label, max, disabled, className }: Props) => {
  const atMax = max != null && value >= max;
  const btn = "grid h-9 w-9 place-items-center text-ink-soft transition hover:bg-ink/5 hover:text-ink disabled:opacity-40 disabled:hover:bg-transparent";
  return (
    <div role="group" aria-label={`Quantity for ${label}`} className={cn("inline-flex items-center rounded-xl border border-line-strong bg-white", className)}>
      <button type="button" className={cn(btn, "rounded-l-xl")} aria-label={value <= 1 ? `Remove ${label}` : `Decrease quantity of ${label}`} disabled={disabled} onClick={() => onChange(value - 1)}>
        <Minus className="h-4 w-4" />
      </button>
      <span aria-live="polite" className="w-9 text-center text-sm font-semibold tabular">{value}</span>
      <button type="button" className={cn(btn, "rounded-r-xl")} aria-label={`Increase quantity of ${label}`} disabled={disabled || atMax} onClick={() => onChange(value + 1)}>
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
};

