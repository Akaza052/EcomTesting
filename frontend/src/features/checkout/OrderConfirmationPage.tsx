import { ShoppingBag } from "lucide-react";
import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { routes } from "@/app/config/routes";
import { ErrorState } from "@/components/feedback/ErrorState";
import { Skeleton } from "@/components/feedback/Skeleton";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/card";
import { ProductImage } from "@/components/ui/product-image";
import { OrderSummary } from "@/features/cart/components/OrderSummary";
import { cartKey } from "@/features/cart/hooks/useCart";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useCheckoutStore } from "@/stores/checkout.store";
import type { PaymentStatus } from "@/types/order";
import { formatAddressLines } from "@/utils/format";
import { money } from "@/utils/money";
import { OrderStatusHero } from "./components/OrderStatusHero";
import { useOrder } from "./hooks/useOrder";

const payTone: Record<PaymentStatus, "success" | "warning" | "danger" | "neutral"> = {
  PAID: "success", AUTHORIZED: "success", PENDING: "warning", FAILED: "danger", PARTIALLY_REFUNDED: "neutral", REFUNDED: "neutral",
};
const payLabel: Record<PaymentStatus, string> = {
  PAID: "Paid", AUTHORIZED: "Authorised", PENDING: "Pending", FAILED: "Failed", PARTIALLY_REFUNDED: "Partially refunded", REFUNDED: "Refunded",
};

const AddressBlock = ({ title, a }: { title: string; a: Parameters<typeof formatAddressLines>[0] }) => (
  <div>
    <h3 className="mb-2 font-sans text-sm font-semibold tracking-normal">{title}</h3>
    <address className="space-y-0.5 text-sm not-italic text-ink-soft">{formatAddressLines(a).map((l, i) => <p key={i} className={i === 0 ? "font-medium text-ink" : undefined}>{l}</p>)}</address>
  </div>
);

export function OrderConfirmationPage() {
  useDocumentTitle("Order confirmation");
  const { orderId = "" } = useParams();
  const { data: order, error, refetch } = useOrder(orderId);
  const qc = useQueryClient();
  const reset = useCheckoutStore(s => s.reset);

  // The order is placed: the checkout draft is no longer needed and the cart badge must refresh.
  useEffect(() => { if (order && order.paymentStatus !== "FAILED") { reset(); qc.invalidateQueries({ queryKey: cartKey }); } }, [order?.id, order?.paymentStatus]); // eslint-disable-line react-hooks/exhaustive-deps

  if (error) return <ErrorState error={error} onRetry={() => refetch()} title="We couldn't load your order" />;
  if (!order) return <div className="mx-auto max-w-3xl space-y-4" aria-busy="true"><Skeleton className="mx-auto h-20 w-20 rounded-full" /><Skeleton className="mx-auto h-10 w-72" /><Skeleton className="h-64" /></div>;

  const failed = order.paymentStatus === "FAILED" || order.status === "CANCELLED";
  const cod = order.paymentMethod === "CASH_ON_DELIVERY";
  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <OrderStatusHero order={order} />

      <div className="grid items-start gap-8 md:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          <Card className="divide-y divide-line">
            <h2 className="px-5 py-4 text-lg font-semibold sm:px-6">Items in this order</h2>
            {order.items.map(i => (
              <div key={i.id} className="flex items-center gap-4 px-5 py-4 sm:px-6">
                <ProductImage src={i.imageUrl} name={i.productName} className="h-16 w-16 text-xl" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold leading-snug">{i.productName}</p>
                  <p className="text-sm text-ink-soft">{i.variantName ? `${i.variantName} · ` : ""}Qty {i.quantity} · {money(i.unitPrice)} each</p>
                </div>
                <p className="font-semibold tabular">{money(i.lineTotal)}</p>
              </div>
            ))}
          </Card>

          <Card className="grid gap-6 p-5 sm:grid-cols-2 sm:p-6">
            <AddressBlock title="Shipping address" a={order.shippingAddress} />
            <AddressBlock title="Billing address" a={order.billingAddress} />
            <div className="sm:col-span-2 grid gap-4 border-t border-line pt-5 sm:grid-cols-2">
              <div><h3 className="mb-2 font-sans text-sm font-semibold tracking-normal">Payment method</h3><p className="text-sm text-ink-soft">{cod ? "Cash on delivery" : order.paymentMethod === "RAZORPAY" ? "UPI / Card via Razorpay" : "Not selected"}</p></div>
              <div><h3 className="mb-2 font-sans text-sm font-semibold tracking-normal">Payment status</h3>
                <Badge tone={payTone[order.paymentStatus]}>{payLabel[order.paymentStatus]}</Badge>
                {cod && order.paymentStatus === "PENDING" && <p className="mt-1.5 text-xs text-ink-faint">Pay {money(order.grandTotal)} on delivery.</p>}
              </div>
            </div>
          </Card>
        </div>

        <OrderSummary sticky={false} title="Order total" totalLabel={failed ? "Total" : cod ? "Due on delivery" : order.paymentStatus === "PAID" ? "Total paid" : "Total"}
          totals={{ subtotal: order.subtotal, discountTotal: order.discountTotal, shippingTotal: order.shippingTotal, taxTotal: order.taxTotal, grandTotal: order.grandTotal, couponCode: order.couponCode }}
          footer={failed
            ? <Button asChild size="lg" className="w-full"><Link to={routes.cart}>Back to cart</Link></Button>
            : <Button asChild size="lg" className="w-full"><Link to={routes.catalogue}><ShoppingBag className="h-4 w-4" />Continue shopping</Link></Button>}
        />
      </div>
    </div>
  );
}

