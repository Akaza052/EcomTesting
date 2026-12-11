import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { RadioItem } from "@/components/ui/radio-group";
import { cn } from "@/utils/cn";

interface Props { value: string; selected: boolean; icon: LucideIcon; title: string; subtitle: string; children: ReactNode }

/** One selectable payment method. Its detail panel expands when selected. */
export const PaymentMethodOption = ({ value, selected, icon: Icon, title, subtitle, children }: Props) => (
  <div className={cn("overflow-hidden rounded-2xl border bg-white transition-all", selected ? "border-brand-600 shadow-pop ring-1 ring-brand-600" : "border-line-strong hover:border-ink-faint")}>
    <label htmlFor={`pm-${value}`} className="flex cursor-pointer items-center gap-4 p-4 sm:p-5">
      <RadioItem id={`pm-${value}`} value={value} />
      <span className={cn("grid h-10 w-10 place-items-center rounded-xl transition-colors", selected ? "bg-brand-600 text-white" : "bg-paper text-ink-soft")}><Icon className="h-5 w-5" /></span>
      <span className="flex-1"><span className="block font-semibold">{title}</span><span className="block text-sm text-ink-soft">{subtitle}</span></span>
    </label>
    {selected && <div className="border-t border-line bg-paper/60 p-4 sm:p-5">{children}</div>}
  </div>
);

