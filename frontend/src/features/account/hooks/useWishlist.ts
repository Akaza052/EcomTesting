import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/components/feedback/Toaster";
import { cartKey } from "@/features/cart/hooks/useCart";
import { ApiError } from "@/services/api";
import { cartService } from "@/services/cart.service";
import { wishlistService } from "@/services/wishlist.service";
import type { WishlistItem } from "@/types/wishlist";

export const wishlistKey = ["wishlist"] as const;

export const useWishlist = () =>
  useQuery({ queryKey: wishlistKey, queryFn: wishlistService.list, retry: (n, e) => !(e instanceof ApiError && e.status === 401) && n < 2 });

export function useRemoveFromWishlist() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: wishlistService.remove,
    // Optimistic: drop the card immediately, restore on failure.
    onMutate: async (id: string) => {
      await qc.cancelQueries({ queryKey: wishlistKey });
      const prev = qc.getQueryData<WishlistItem[]>(wishlistKey);
      qc.setQueryData<WishlistItem[]>(wishlistKey, old => old?.filter(i => i.id !== id));
      return { prev };
    },
    onError: (e, _id, ctx) => { qc.setQueryData(wishlistKey, ctx?.prev); toast.error(e.message); },
    onSuccess: () => toast.success("Removed from wishlist"),
    onSettled: () => qc.invalidateQueries({ queryKey: wishlistKey }),
  });
}

export function useMoveToCart() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: wishlistService.moveToCart,
    onSuccess: () => { qc.invalidateQueries({ queryKey: wishlistKey }); qc.invalidateQueries({ queryKey: cartKey }); toast.success("Moved to cart"); },
    onError: e => toast.error(e.message),
  });
}

/** Add a product to the wishlist (used by product cards in other modules). */
export function useAddToWishlist() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { productId: string; variantId?: string | null }) => wishlistService.add(v.productId, v.variantId),
    onSuccess: () => { qc.invalidateQueries({ queryKey: wishlistKey }); toast.success("Added to wishlist"); },
    onError: e => toast.error(e.message),
  });
}

/** Cart "Save for later": add to wishlist, then remove from cart. */
export function useSaveForLater() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { cartItemId: string; productId: string; variantId?: string | null }) => {
      await wishlistService.add(v.productId, v.variantId);
      return cartService.remove(v.cartItemId);
    },
    onSuccess: cart => { qc.setQueryData(cartKey, cart); qc.invalidateQueries({ queryKey: wishlistKey }); },
    onError: e => toast.error(e.message),
  });
}

