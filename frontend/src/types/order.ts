import type { Address } from "./address";

export type PaymentMethod = "RAZORPAY" | "CASH_ON_DELIVERY";
export type PaymentStatus = "PENDING" | "AUTHORIZED" | "PAID" | "FAILED" | "PARTIALLY_REFUNDED" | "REFUNDED";
export type OrderStatus = "PENDING" | "CONFIRMED" | "PROCESSING" | "PACKED" | "SHIPPED" | "DELIVERED" | "CANCELLED";

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  variantName?: string | null;
  imageUrl?: string | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod | null;
  email: string;
  items: OrderItem[];
  subtotal: number;
  discountTotal: number;
  shippingTotal: number;
  taxTotal: number;
  grandTotal: number;
  couponCode?: string | null;
  shippingMethodName?: string | null;
  shippingAddress: Address;
  billingAddress: Address;
  placedAt: string;
}

