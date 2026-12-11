import type { Order } from "@/types/order";
import type { RazorpayOrder, RazorpayPaymentResult } from "@/types/payment";
import { api } from "./api";

export const paymentService = {
  createRazorpayOrder: (orderId: string) => api<RazorpayOrder>("/payments/razorpay/orders", "POST", { orderId }),
  /** Server checks the signature; never trust the browser result alone. */
  verify: (orderId: string, result: RazorpayPaymentResult) => api<Order>("/payments/razorpay/verify", "POST", { orderId, ...result }),
  reportFailure: (orderId: string, reason: string) => api<void>("/payments/razorpay/failure", "POST", { orderId, reason }),
  confirmCod: (orderId: string) => api<Order>("/payments/cod", "POST", { orderId }),
};

