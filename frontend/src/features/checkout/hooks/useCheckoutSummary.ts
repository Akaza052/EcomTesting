import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { checkoutService } from "@/services/checkout.service";

const PIN = /^[1-9]\d{5}$/;

/** Shipping options, shipping charge and GST for a destination. Only runs once the PIN code and state are valid. */
export function useCheckoutSummary(postalCode: string, state: string, shippingMethodId?: string | null) {
  const enabled = PIN.test(postalCode) && state.length > 0;
  return useQuery({
    queryKey: ["checkout-summary", postalCode, state, shippingMethodId ?? null],
    queryFn: () => checkoutService.summary({ postalCode, state, shippingMethodId: shippingMethodId ?? undefined }),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}

