import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { CheckoutFormValues } from "@/schemas/address";

/**
 * Checkout draft kept in sessionStorage so a refresh on the payment step doesn't lose the address.
 * Only contact + address + chosen shipping method are stored. Never card data.
 */
interface CheckoutState {
  form: CheckoutFormValues | null;
  shippingMethodId: string | null;
  /** Order already created for this draft (lets "Try again" reuse it instead of creating another). */
  orderId: string | null;
  idempotencyKey: string;
  saveDraft: (form: CheckoutFormValues, shippingMethodId: string) => void;
  setOrderId: (id: string) => void;
  reset: () => void;
}

const newKey = () => crypto.randomUUID();

export const useCheckoutStore = create<CheckoutState>()(
  persist(
    (set, get) => ({
      form: null,
      shippingMethodId: null,
      orderId: null,
      idempotencyKey: newKey(),
      saveDraft: (form, shippingMethodId) => {
        const prev = get();
        const changed = JSON.stringify(prev.form) !== JSON.stringify(form) || prev.shippingMethodId !== shippingMethodId;
        // A changed draft means a different order, so start a fresh one.
        set(changed ? { form, shippingMethodId, orderId: null, idempotencyKey: newKey() } : { form, shippingMethodId });
      },
      setOrderId: orderId => set({ orderId }),
      reset: () => set({ form: null, shippingMethodId: null, orderId: null, idempotencyKey: newKey() }),
    }),
    { name: "zecser-checkout", storage: createJSONStorage(() => sessionStorage) },
  ),
);

