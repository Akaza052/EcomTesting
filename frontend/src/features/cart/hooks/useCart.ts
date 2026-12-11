import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/components/feedback/Toaster";
import { cartService } from "@/services/cart.service";
import { ApiError } from "@/services/api";
import type { Cart } from "@/types/cart";

export const cartKey = ["cart"] as const;

export const useCart = () =>
  useQuery({
    queryKey: cartKey,
    queryFn: cartService.get,
    retry: (n, e) => !(e instanceof ApiError && e.status === 401) && n < 2,
  });

/** All cart mutations return the fresh cart, so we write it straight into the cache. */
function useCartMutation<V>(fn: (v: V) => Promise<Cart>, success?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: cart => { qc.setQueryData(cartKey, cart); qc.invalidateQueries({ queryKey: ["checkout-summary"] }); if (success) toast.success(success); },
    onError: e => toast.error(e.message),
  });
}

export const useUpdateQuantity = () => useCartMutation(({ id, quantity }: { id: string; quantity: number }) => cartService.setQuantity(id, quantity));
export const useRemoveItem = () => useCartMutation((id: string) => cartService.remove(id), "Removed from cart");
export const useRemoveCoupon = () => useCartMutation(() => cartService.removeCoupon(), "Coupon removed");

/** Coupon errors (expired, below minimum…) are shown inline by the form, so no toast here. */
export function useApplyCoupon() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: cartService.applyCoupon,
    onSuccess: cart => { qc.setQueryData(cartKey, cart); qc.invalidateQueries({ queryKey: ["checkout-summary"] }); },
  });
}

