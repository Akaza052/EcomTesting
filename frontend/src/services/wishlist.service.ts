import type { WishlistItem } from "@/types/wishlist";
import { api } from "./api";

export const wishlistService = {
  list: () => api<WishlistItem[]>("/wishlist"),
  add: (productId: string, variantId?: string | null) => api<WishlistItem>("/wishlist/items", "POST", { productId, variantId }),
  remove: (itemId: string) => api<void>(`/wishlist/items/${itemId}`, "DELETE"),
  moveToCart: (itemId: string) => api<void>(`/wishlist/items/${itemId}/move-to-cart`, "POST"),
};

