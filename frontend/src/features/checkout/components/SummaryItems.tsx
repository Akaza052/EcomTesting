import { ProductImage } from "@/components/ui/product-image";
import type { CartItem } from "@/types/cart";
import { money } from "@/utils/money";

export const SummaryItems = ({ items }: { items: CartItem[] }) => (
  <ul className="mb-5 max-h-64 space-y-3 overflow-y-auto border-b border-dashed border-line-strong pb-5">
    {items.map(i => (
      <li key={i.id} className="flex items-center gap-3">
        <div className="relative">
          <ProductImage src={i.imageUrl} name={i.name} className="h-12 w-12 text-base" />
          <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[11px] font-bold text-white">{i.quantity}</span>
        </div>
        <p className="min-w-0 flex-1 truncate text-sm font-medium">{i.name}{i.variantName && <span className="block truncate text-xs font-normal text-ink-soft">{i.variantName}</span>}</p>
        <p className="text-sm font-semibold tabular">{money(i.lineTotal)}</p>
      </li>
    ))}
  </ul>
);

