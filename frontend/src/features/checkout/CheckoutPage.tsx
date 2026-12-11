import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { routes } from "@/app/config/routes";
import { AddressFields } from "@/components/forms/AddressFields";
import { FormField } from "@/components/forms/FormField";
import { Alert } from "@/components/feedback/Alert";
import { ErrorState } from "@/components/feedback/ErrorState";
import { PageSkeleton } from "@/components/feedback/Skeleton";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { useCart } from "@/features/cart/hooks/useCart";
import { OrderSummary } from "@/features/cart/components/OrderSummary";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { checkoutFormSchema, type CheckoutFormValues } from "@/schemas/address";
import { useCheckoutStore } from "@/stores/checkout.store";
import { ShippingMethodPicker } from "./components/ShippingMethodPicker";
import { SummaryItems } from "./components/SummaryItems";
import { useCheckoutSummary } from "./hooks/useCheckoutSummary";

const blank = { fullName: "", phone: "", line1: "", line2: "", city: "", state: "", postalCode: "" };

const Section = ({ title, children, aside }: { title: string; children: React.ReactNode; aside?: React.ReactNode }) => (
  <Card className="p-5 sm:p-6">
    <div className="mb-5 flex items-center justify-between gap-3"><h2 className="text-xl font-semibold">{title}</h2>{aside}</div>
    {children}
  </Card>
);

export function CheckoutPage() {
  useDocumentTitle("Checkout");
  const navigate = useNavigate();
  const { data: cart, error, refetch } = useCart();
  const { form: saved, shippingMethodId: savedMethod, saveDraft } = useCheckoutStore();
  const [methodId, setMethodId] = useState<string | null>(savedMethod);

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: saved ?? { email: "", shipping: blank, billingSameAsShipping: true, billing: blank },
  });

  const pin = watch("shipping.postalCode") ?? "";
  const state = watch("shipping.state") ?? "";
  const sameBilling = watch("billingSameAsShipping");
  const debouncedPin = useDebouncedValue(pin.trim(), 350);
  const summary = useCheckoutSummary(debouncedPin, state, methodId);
  const s = summary.data;

  // Keep the picked shipping method valid when the destination (and so the options) change.
  useEffect(() => {
    if (!s) return;
    if (!methodId || !s.shippingOptions.some(o => o.id === methodId)) setMethodId(s.selectedShippingMethodId);
  }, [s, methodId]);

  if (error) return <ErrorState error={error} onRetry={() => refetch()} title="We couldn't load checkout" />;
  if (!cart) return <PageSkeleton />;
  if (!cart.items.length) return <Navigate to={routes.cart} replace />;

  const totals = s
    ? { subtotal: s.subtotal, discountTotal: s.discountTotal, shippingTotal: s.shippingTotal, taxTotal: s.taxTotal, grandTotal: s.grandTotal, couponCode: s.couponCode }
    : { subtotal: cart.subtotal, discountTotal: cart.discountTotal, shippingTotal: null, taxTotal: null, grandTotal: cart.subtotal - cart.discountTotal, couponCode: cart.couponCode };
  const blocked = !!s && !s.serviceable;

  const onSubmit = handleSubmit(values => {
    if (!methodId || blocked) return;
    saveDraft(values, methodId);
    navigate(routes.payment);
  });

  return (
    <form onSubmit={onSubmit} noValidate className="grid items-start gap-8 lg:grid-cols-[1fr_390px]">
      <div className="space-y-5">
        <h1 className="text-3xl font-semibold sm:text-4xl">Checkout</h1>

        <Section title="Contact">
          <FormField label="Email" type="email" inputMode="email" autoComplete="email" hint="We'll send your order confirmation here." error={errors.email?.message} {...register("email")} />
        </Section>

        <Section title="Shipping address">
          <AddressFields prefix="shipping" autoCompletePrefix="shipping" register={register} errors={errors} />
        </Section>

        <Section title="Delivery">
          {s && s.serviceable ? (
            <ShippingMethodPicker options={s.shippingOptions} value={methodId} onChange={setMethodId} />
          ) : s && !s.serviceable ? (
            <Alert>We don't deliver to PIN code {debouncedPin} yet. Try a different address.</Alert>
          ) : (
            <p className="rounded-xl bg-paper px-4 py-3.5 text-sm text-ink-soft">Enter your PIN code and state to see delivery options and shipping charges.</p>
          )}
          {summary.error && <Alert className="mt-3">{summary.error.message}</Alert>}
        </Section>

        <Section title="Billing address">
          <label className="flex cursor-pointer items-center gap-3 text-sm font-medium">
            <Checkbox checked={sameBilling} onCheckedChange={v => setValue("billingSameAsShipping", v === true, { shouldValidate: false })} aria-label="Billing address is the same as shipping" />
            Same as shipping address
          </label>
          {!sameBilling && <div className="mt-5 border-t border-line pt-5"><AddressFields prefix="billing" autoCompletePrefix="billing" register={register} errors={errors} /></div>}
        </Section>
      </div>

      <OrderSummary
        itemCount={cart.items.reduce((n, i) => n + i.quantity, 0)}
        busy={summary.isFetching}
        totals={totals}
        footer={<>
          <Button type="submit" size="lg" className="w-full" disabled={blocked || (!!s && !methodId)}>Continue to payment<ArrowRight className="h-4 w-4" /></Button>
          <Button asChild variant="ghost" size="sm" className="w-full"><Link to={routes.cart}><ArrowLeft className="h-4 w-4" />Back to cart</Link></Button>
        </>}
      >
        <SummaryItems items={cart.items} />
      </OrderSummary>
    </form>
  );
}

