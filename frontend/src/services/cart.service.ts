import type { Cart } from "@/types/cart";
import { api } from "./api";

export const cartService = {
  get: () => api<Cart>("/cart"),
  setQuantity: (itemId: string, quantity: number) => api<Cart>(`/cart/items/${itemId}`, "PATCH", { quantity }),
  remove: (itemId: string) => api<Cart>(`/cart/items/${itemId}`, "DELETE"),
  applyCoupon: (code: string) => api<Cart>("/cart/coupon", "POST", { code }),
  removeCoupon: () => api<Cart>("/cart/coupon", "DELETE"),
};

