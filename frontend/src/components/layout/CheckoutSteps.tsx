import { Check } from "lucide-react";
import { cn } from "@/utils/cn";

const steps = ["Cart", "Checkout", "Payment", "Confirmation"];

export const CheckoutSteps = ({ current }: { current: number }) => (
  <ol aria-label="Checkout progress" className="mb-8 flex items-center text-sm">
    {steps.map((label, i) => {
      const done = i < current;
      return (
        <li key={label} aria-current={i === current ? "step" : undefined} className={cn("flex items-center", i < steps.length - 1 && "flex-1")}>
          <span className="flex items-center gap-2.5">
            <span className={cn(
              "grid h-7 w-7 place-items-center rounded-full text-xs font-bold transition-colors",
              done && "bg-brand-600 text-white",
              i === current && "bg-ink text-white ring-4 ring-ink/10",
              i > current && "border border-line-strong bg-white text-ink-faint",
            )}>{done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : i + 1}</span>
            <span className={cn("hidden font-semibold sm:inline", i === current ? "text-ink" : done ? "text-ink-soft" : "text-ink-faint")}>{label}</span>
          </span>
          {i < steps.length - 1 && <span aria-hidden className={cn("mx-3 h-px flex-1 transition-colors", done ? "bg-brand-600" : "bg-line-strong")} />}
        </li>
      );
    })}
  </ol>
);

