import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { routes } from "@/app/config/routes";
import { cartKey } from "@/features/cart/hooks/useCart";
import { checkoutService } from "@/services/checkout.service";
import { paymentService } from "@/services/payment.service";
import { useCheckoutStore } from "@/stores/checkout.store";
import type { PaymentChoice } from "@/types/payment";
import { openRazorpay, PaymentCancelledError } from "../lib/razorpay";

/**
 * Places the order (once), then either confirms COD or runs Razorpay and verifies the result on the server.
 * If payment is cancelled or fails, the created order is kept so "Try again" doesn't create a duplicate.
 */
export function usePayment() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const store = useCheckoutStore();

  return useMutation({
    mutationFn: async (choice: PaymentChoice) => {
      const { form, shippingMethodId, idempotencyKey } = store;
      if (!form || !shippingMethodId) throw new Error("Your checkout details expired. Please enter them again.");
      const toAddress = (a: typeof form.shipping) => ({ ...a, country: "India" });

      let orderId = store.orderId;
      if (!orderId) {
        const order = await checkoutService.placeOrder({
          email: form.email,
          shippingAddress: toAddress(form.shipping),
          billingAddress: toAddress(form.billingSameAsShipping ? form.shipping : (form.billing as typeof form.shipping)),
          shippingMethodId,
        }, idempotencyKey);
        orderId = order.id;
        store.setOrderId(orderId);
      }

      if (choice.kind === "cod") {
        await paymentService.confirmCod(orderId);
        return orderId;
      }
      const rzp = await paymentService.createRazorpayOrder(orderId);
      try {
        const result = await openRazorpay(rzp, choice, { name: form.shipping.fullName, email: form.email, phone: form.shipping.phone });
        await paymentService.verify(orderId, result);
      } catch (e) {
        if (!(e instanceof PaymentCancelledError)) void paymentService.reportFailure(orderId, (e as Error).message).catch(() => undefined);
        throw e;
      }
      return orderId;
    },
    onSuccess: orderId => {
      qc.invalidateQueries({ queryKey: cartKey });
      navigate(routes.orderConfirmation(orderId), { replace: true });
    },
  });
}

