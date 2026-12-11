import { Truck } from "lucide-react";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioItem } from "@/components/ui/radio-group";
import type { ShippingOption } from "@/types/checkout";
import { cn } from "@/utils/cn";
import { deliveryEstimate } from "@/utils/format";
import { money } from "@/utils/money";

interface Props { options: ShippingOption[]; value: string | null; onChange: (id: string) => void }

export const ShippingMethodPicker = ({ options, value, onChange }: Props) => (
  <RadioGroup value={value ?? ""} onValueChange={onChange} aria-label="Shipping method">
    {options.map(o => {
      const eta = deliveryEstimate(o.estimatedDays);
      return (
        <Label key={o.id} htmlFor={`ship-${o.id}`} className={cn("mb-0 flex cursor-pointer items-center gap-3.5 rounded-xl border p-4 transition", value === o.id ? "border-brand-600 bg-brand-50/60 ring-1 ring-brand-600" : "border-line-strong hover:border-ink-faint")}>
          <RadioItem id={`ship-${o.id}`} value={o.id} />
          <Truck className="h-5 w-5 shrink-0 text-ink-soft" />
          <span className="flex-1">
            <span className="block font-semibold">{o.name}</span>
            <span className="block text-sm font-normal text-ink-soft">{eta ? `Arrives by ${eta}` : o.description}</span>
          </span>
          <span className={cn("font-semibold tabular", o.price === 0 && "text-success-700")}>{o.price === 0 ? "Free" : money(o.price)}</span>
        </Label>
      );
    })}
  </RadioGroup>
);

