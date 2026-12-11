/** Returned by the backend after it creates a Razorpay order. `amount` is in paise (gateway unit). */
export interface RazorpayOrder {
  keyId: string;
  razorpayOrderId: string;
  amount: number;
  currency: string;
}

/** Sent back by Razorpay Checkout after the customer pays. Contains no card data. */
export interface RazorpayPaymentResult {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export type PaymentChoice =
  | { kind: "upi-app"; app: string }
  | { kind: "upi-id"; vpa: string }
  | { kind: "card"; cardholderName?: string }
  | { kind: "cod" };

