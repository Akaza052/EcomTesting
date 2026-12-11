import { env } from "@/app/config/env";
import type { PaymentChoice, RazorpayOrder, RazorpayPaymentResult } from "@/types/payment";

/**
 * Razorpay Standard Checkout wrapper.
 * Card number, expiry and CVV are typed into Razorpay's own secure window, so they never reach this app or our backend.
 */
interface RazorpayInstance { open(): void; on(event: "payment.failed", cb: (r: { error: { description?: string } }) => void): void }
declare global { interface Window { Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance } }

export class PaymentCancelledError extends Error {
  constructor() { super("Payment cancelled. You haven't been charged. You can try again."); this.name = "PaymentCancelledError"; }
}
export class PaymentFailedError extends Error {
  constructor(message: string) { super(message); this.name = "PaymentFailedError"; }
}

let loading: Promise<void> | null = null;
const loadScript = () => {
  if (window.Razorpay) return Promise.resolve();
  loading ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => { s.remove(); loading = null; reject(new Error("We couldn't load the secure payment window. Check your connection and try again.")); };
    document.body.appendChild(s);
  });
  return loading;
};

interface Customer { name: string; email: string; phone: string }

export async function openRazorpay(order: RazorpayOrder, choice: Exclude<PaymentChoice, { kind: "cod" }>, customer: Customer): Promise<RazorpayPaymentResult> {
  // Mock API mode has no real gateway key, so simulate a successful payment.
  if (env.useMockApi) {
    await new Promise(r => setTimeout(r, 1400));
    return { razorpay_payment_id: `pay_mock_${Date.now()}`, razorpay_order_id: order.razorpayOrderId, razorpay_signature: "mock_signature" };
  }
  await loadScript();
  const prefill: Record<string, string> = {
    name: choice.kind === "card" && choice.cardholderName ? choice.cardholderName : customer.name,
    email: customer.email,
    contact: customer.phone,
    method: choice.kind === "card" ? "card" : "upi",
  };
  if (choice.kind === "upi-id") prefill.vpa = choice.vpa;

  const options: Record<string, unknown> = {
    key: order.keyId,
    order_id: order.razorpayOrderId,
    amount: order.amount,
    currency: order.currency,
    name: "Zecser Store",
    description: "Order payment",
    prefill,
    // Only UPI and cards. Whether each is actually available depends on the Razorpay account configuration.
    method: { upi: true, card: true, netbanking: false, wallet: false, emi: false, paylater: false },
    theme: { color: "#3f4fdc" },
    modal: { confirm_close: true },
  };
  if (choice.kind === "upi-app") {
    options.config = {
      display: {
        blocks: { upi: { name: "Pay with UPI", instruments: [{ method: "upi", apps: [choice.app] }] } },
        sequence: ["block.upi"],
        preferences: { show_default_blocks: false },
      },
    };
  }

  return new Promise<RazorpayPaymentResult>((resolve, reject) => {
    const rzp = new window.Razorpay!({
      ...options,
      handler: (r: RazorpayPaymentResult) => resolve(r),
      modal: { ...(options.modal as object), ondismiss: () => reject(new PaymentCancelledError()) },
    });
    rzp.on("payment.failed", r => reject(new PaymentFailedError(r.error.description ?? "The payment didn't go through. Try again or use a different method.")));
    rzp.open();
  });
}

