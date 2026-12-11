import { Heart } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/utils/cn";
import { useAddToWishlist, useRemoveFromWishlist, useWishlist } from "../hooks/useWishlist";

/** Heart toggle other modules (catalogue, product details) can drop onto a product card. */
export const WishlistButton = ({ productId, variantId, className }: { productId: string; variantId?: string | null; className?: string }) => {
  const { data } = useWishlist();
  const add = useAddToWishlist();
  const remove = useRemoveFromWishlist();
  const existing = data?.find(i => i.productId === productId && (i.variantId ?? null) === (variantId ?? null));
  return (
    <Button
      variant="outline" size="icon" aria-pressed={!!existing} aria-label={existing ? "Remove from wishlist" : "Add to wishlist"}
      className={cn("rounded-full", className)} disabled={add.isPending || remove.isPending}
      onClick={() => (existing ? remove.mutate(existing.id) : add.mutate({ productId, variantId }))}
    >
      <Heart className={cn("h-4 w-4 transition", existing && "fill-danger-600 text-danger-600")} />
    </Button>
  );
};

