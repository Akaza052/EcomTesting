import { AlertTriangle, Check, Clock } from "lucide-react";
import type { Order } from "@/types/order";
import { formatDate } from "@/utils/format";

export const OrderStatusHero = ({ order }: { order: Order }) => {
  const failed = order.paymentStatus === "FAILED" || order.status === "CANCELLED";
  const waiting = order.paymentMethod === "RAZORPAY" && order.paymentStatus === "PENDING";
  const v = failed
    ? { Icon: AlertTriangle, tint: "bg-danger-50 text-danger-600 ring-danger-600/10", title: "Payment didn't go through", text: "No order was placed and you weren't charged. If money left your account, it will be refunded in 5–7 working days." }
    : waiting
      ? { Icon: Clock, tint: "bg-warning-50 text-warning-600 ring-warning-600/10", title: "Confirming your payment", text: "Your bank is still confirming. This usually takes a few seconds and you can safely close this page." }
      : { Icon: Check, tint: "bg-success-50 text-success-600 ring-success-600/10", title: "Order confirmed", text: `Thank you. We've sent the details to ${order.email}.` };
  return (
    <header className="animate-settle text-center">
      <div className={`mx-auto mb-5 grid h-20 w-20 place-items-center rounded-full ring-8 ${v.tint}`}>
        {v.Icon === Check
          ? <svg viewBox="0 0 24 24" className="h-9 w-9" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m5 12.5 4.5 4.5L19 7.5" strokeDasharray="30" className="animate-draw" /></svg>
          : <v.Icon className="h-9 w-9" strokeWidth={2} />}
      </div>
      <h1 className="text-3xl font-semibold sm:text-4xl">{v.title}</h1>
      <p className="mx-auto mt-3 max-w-md text-ink-soft">{v.text}</p>
      <p className="mt-4 inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-full bg-white px-4 py-2 text-sm shadow-card">
        <span className="text-ink-soft">Order</span><span className="font-semibold tabular">{order.orderNumber}</span>
        <span className="text-line-strong" aria-hidden>|</span><span className="text-ink-soft">Placed {formatDate(order.placedAt)}</span>
      </p>
    </header>
  );
};

