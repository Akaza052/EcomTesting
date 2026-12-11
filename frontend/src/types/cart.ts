/** All money values are INR rupees as plain numbers (the API maps Prisma Decimal -> number). */
export interface CartItem {
  id: string; // CartItem id
  productId: string;
  variantId: string;
  name: string;
  slug?: string;
  variantName?: string | null;
  imageUrl?: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  stock?: number | null; // sellable quantity, if known
}

export interface Cart {
  id: string;
  items: CartItem[];
  couponCode?: string | null;
  subtotal: number;
  discountTotal: number;
  shippingTotal: number;
  taxTotal: number;
  grandTotal: number;
  freeShippingThreshold?: number | null;
}

