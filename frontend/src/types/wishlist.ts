export interface WishlistItem {
  id: string; // WishlistItem id
  productId: string;
  variantId?: string | null;
  name: string;
  slug?: string;
  variantName?: string | null;
  imageUrl?: string | null;
  price: number;
  compareAtPrice?: number | null;
  inStock: boolean;
}

