import type { CheckoutSummary, CheckoutSummaryRequest, PlaceOrderRequest } from "@/types/checkout";
import type { Order } from "@/types/order";
import { api } from "./api";

export const checkoutService = {
  /** Shipping options, shipping charge and tax for a destination. */
  summary: (req: CheckoutSummaryRequest) => api<CheckoutSummary>("/checkout/summary", "POST", req),
  /** Creates a PENDING order from the cart. Idempotent per key. */
  placeOrder: (req: PlaceOrderRequest, idempotencyKey: string) =>
    api<Order>("/checkout/orders", "POST", req, { "Idempotency-Key": idempotencyKey }),
};

