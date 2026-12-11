export type OrderStatus =
  | "Pending"
  | "Processing"
  | "Shipped"
  | "Delivered"
  | "Cancelled";

export type PaymentStatus = "Paid" | "Pending" | "Refunded" | "Failed";
export type PaymentMethod = "Razorpay UPI" | "Credit Card" | "NetBanking" | "Cash on Delivery";

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  variantName: string;
  image: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderPaymentInfo {
  method: PaymentMethod;
  transactionId: string;
  status: PaymentStatus;
  paidAmount: number;
  paidAt: string | null;
}

export interface OrderShippingInfo {
  recipientName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  postalCode: string;
  carrier: string;
  trackingNumber: string;
  method: string;
  estimatedDelivery: string;
}

export interface OrderStatusHistoryEntry {
  status: OrderStatus;
  note: string;
  updatedBy: string;
  updatedAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: OrderItem[];
  subtotal: number;
  taxAmount: number;
  shippingFee: number;
  discountAmount: number;
  totalAmount: number;
  status: OrderStatus;
  payment: OrderPaymentInfo;
  shipping: OrderShippingInfo;
  statusHistory: OrderStatusHistoryEntry[];
  placedAt: string;
  updatedAt: string;
}

export type CustomerStatus = "Active" | "Inactive" | "Blocked";
export type CustomerSegment = "Retail" | "VIP" | "B2B";

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  segment: CustomerSegment;
  status: CustomerStatus;
  addressLine: string;
  city: string;
  state: string;
  postalCode: string;
  marketingConsent: boolean;
  joinedAt: string;
  lastOrderAt: string | null;
}

export type StockAdjustmentType = "Increase" | "Decrease" | "Set Exact";

export interface InventoryItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  categoryName: string;
  image: string;
  warehouse: string;
  binLocation: string;
  availableStock: number;
  reservedStock: number;
  reorderThreshold: number;
  updatedAt: string;
}

export interface StockMovement {
  id: string;
  inventoryId: string;
  productId: string;
  productName: string;
  sku: string;
  warehouse: string;
  adjustmentType: StockAdjustmentType;
  quantityDelta: number;
  previousAvailable: number;
  newAvailable: number;
  reason: string;
  notes: string;
  performedBy: string;
  timestamp: string;
}

export interface StockAdjustmentInput {
  inventoryId: string;
  warehouse: string;
  adjustmentType: StockAdjustmentType;
  quantity: number;
  reason: string;
  notes: string;
  performedBy: string;
}

