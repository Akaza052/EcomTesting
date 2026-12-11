import type { Address } from "./address";

export interface ShippingOption {
  id: string; // ShippingMethod id
  name: string;
  description?: string | null;
  price: number;
  estimatedDays?: number | null;
}

export interface CheckoutSummaryRequest {
  postalCode: string;
  state: string;
  shippingMethodId?: string;
}

export interface CheckoutSummary {
  subtotal: number;
  discountTotal: number;
  shippingTotal: number;
  taxTotal: number;
  grandTotal: number;
  couponCode?: string | null;
  shippingOptions: ShippingOption[];
  selectedShippingMethodId: string | null;
  serviceable: boolean;
}

export interface PlaceOrderRequest {
  email: string;
  shippingAddress: Address;
  billingAddress: Address;
  shippingMethodId: string;
}

