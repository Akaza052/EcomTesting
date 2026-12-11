import { ShoppingBag, X } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ProductImage } from "@/components/ui/product-image";
import type { WishlistItem } from "@/types/wishlist";
import { money } from "@/utils/money";

interface Props { item: WishlistItem; busy: boolean; onMove: () => void; onRemove: () => void }

export const WishlistCard = ({ item, busy, onMove, onRemove }: Props) => {
  const discount = item.compareAtPrice && item.compareAtPrice > item.price ? Math.round((1 - item.price / item.compareAtPrice) * 100) : 0;
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card transition-shadow hover:shadow-pop">
      <div className="relative">
        <ProductImage src={item.imageUrl} name={item.name} className="aspect-[16/10] w-full sm:aspect-[4/3] rounded-none text-6xl" />
        <button
          type="button" aria-label={`Remove ${item.name} from wishlist`} disabled={busy} onClick={onRemove}
          className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-ink-soft shadow-sm backdrop-blur transition hover:bg-white hover:text-danger-600 disabled:opacity-50"
        ><X className="h-4 w-4" /></button>
        {discount > 0 && <Badge tone="success" className="absolute left-3 top-3 bg-white/95">{discount}% off</Badge>}
        {!item.inStock && <div className="absolute inset-0 grid place-items-center bg-white/70"><Badge tone="neutral" className="bg-white">Out of stock</Badge></div>}
      </div>
      <div className="flex flex-1 flex-col gap-4 p-4">
        <div className="flex-1">
          <h2 className="font-sans text-base font-semibold leading-snug tracking-normal">{item.name}</h2>
          {item.variantName && <p className="mt-0.5 text-sm text-ink-soft">{item.variantName}</p>}
          <p className="mt-2 flex items-baseline gap-2 tabular">
            <span className="font-display text-xl font-semibold">{money(item.price)}</span>
            {discount > 0 && <span className="text-sm text-ink-faint line-through">{money(item.compareAtPrice!)}</span>}
          </p>
        </div>
        <Button className="w-full" disabled={busy || !item.inStock} onClick={onMove}><ShoppingBag className="h-4 w-4" />{item.inStock ? "Move to cart" : "Unavailable"}</Button>
      </div>
    </article>
  );
};

