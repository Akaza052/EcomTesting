import { Heart, Trash2 } from "lucide-react";
import { ProductImage } from "@/components/ui/product-image";
import { Button } from "@/components/ui/Button";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import type { CartItem } from "@/types/cart";
import { money } from "@/utils/money";

interface Props { item: CartItem; busy: boolean; onQuantity: (q: number) => void; onRemove: () => void; onSave: () => void }

export const CartItemRow = ({ item, busy, onQuantity, onRemove, onSave }: Props) => (
  <article className="grid grid-cols-[88px_1fr] gap-x-4 gap-y-3 p-4 sm:grid-cols-[104px_1fr_auto] sm:p-5">
    <ProductImage src={item.imageUrl} name={item.name} className="h-[88px] w-[88px] sm:h-[104px] sm:w-[104px]" />
    <div className="min-w-0">
      <h3 className="font-sans text-base font-semibold leading-snug tracking-normal">{item.name}</h3>
      {item.variantName && <p className="mt-0.5 text-sm text-ink-soft">{item.variantName}</p>}
      <p className="mt-1 text-sm text-ink-soft tabular">{money(item.unitPrice)} each</p>
      {item.stock != null && item.stock > 0 && item.stock <= 5 && <p className="mt-1 text-xs font-semibold text-warning-600">Only {item.stock} left</p>}
      <div className="mt-2 hidden gap-1 sm:flex">
        <Button variant="ghost" size="sm" className="-ml-3" disabled={busy} onClick={onSave}><Heart className="h-4 w-4" />Save for later</Button>
        <Button variant="danger" size="sm" disabled={busy} onClick={onRemove}><Trash2 className="h-4 w-4" />Remove</Button>
      </div>
    </div>
    <div className="col-span-2 flex items-center justify-between sm:col-span-1 sm:flex-col sm:items-end sm:justify-between">
      <QuantityStepper value={item.quantity} label={item.name} max={item.stock} disabled={busy} onChange={onQuantity} />
      <p className="font-display text-lg font-semibold tabular">{money(item.lineTotal)}</p>
    </div>
    <div className="col-span-2 flex gap-1 sm:hidden">
      <Button variant="ghost" size="sm" className="-ml-3" disabled={busy} onClick={onSave}><Heart className="h-4 w-4" />Save for later</Button>
      <Button variant="danger" size="sm" disabled={busy} onClick={onRemove}><Trash2 className="h-4 w-4" />Remove</Button>
    </div>
  </article>
);

