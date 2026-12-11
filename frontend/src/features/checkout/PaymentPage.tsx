import { Banknote, CreditCard, Lock, Pencil, Smartphone } from "lucide-react";
import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { routes } from "@/app/config/routes";
import { Alert } from "@/components/feedback/Alert";
import { PageSkeleton } from "@/components/feedback/Skeleton";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/card";
import { RadioGroup } from "@/components/ui/radio-group";
import { OrderSummary } from "@/features/cart/components/OrderSummary";
import { useCart } from "@/features/cart/hooks/useCart";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { cardholderNameSchema, upiIdSchema } from "@/schemas/payment";
import { useCheckoutStore } from "@/stores/checkout.store";
import type { PaymentChoice } from "@/types/payment";
import { formatAddressLines } from "@/utils/format";
import { money } from "@/utils/money";
import { CardPanel } from "./components/CardPanel";
import { CodPanel } from "./components/CodPanel";
import { PaymentMethodOption } from "./components/PaymentMethodOption";
import { SummaryItems } from "./components/SummaryItems";
import { UpiPanel } from "./components/UpiPanel";
import { useCheckoutSummary } from "./hooks/useCheckoutSummary";
import { usePayment } from "./hooks/usePayment";

type Method = "upi" | "card" | "cod";

export function PaymentPage() {
  useDocumentTitle("Payment");
  const { form, shippingMethodId } = useCheckoutStore();
  const { data: cart } = useCart();
  const summary = useCheckoutSummary(form?.shipping.postalCode ?? "", form?.shipping.state ?? "", shippingMethodId);
  const pay = usePayment();

  const [method, setMethod] = useState<Method>("upi");
  const [upiApp, setUpiApp] = useState("google_pay");
  const [vpa, setVpa] = useState("");
  const [holder, setHolder] = useState("");
  const [errs, setErrs] = useState<{ vpa?: string; holder?: string }>({});

  if (!form || !shippingMethodId) return <Navigate to={routes.checkout} replace />;
  const s = summary.data;
  if (!cart || !s) return summary.error ? <Alert>{summary.error.message}</Alert> : <PageSkeleton />;
  if (!cart.items.length && !pay.isPending && !pay.isSuccess) return <Navigate to={routes.cart} replace />;

  const total = s.grandTotal;
  const submit = () => {
    let choice: PaymentChoice;
    if (method === "cod") choice = { kind: "cod" };
    else if (method === "card") {
      const r = cardholderNameSchema.safeParse(holder);
      if (!r.success) return setErrs({ holder: r.error.issues[0].message });
      choice = { kind: "card", cardholderName: r.data || undefined };
    } else if (upiApp === "vpa") {
      const r = upiIdSchema.safeParse(vpa);
      if (!r.success) return setErrs({ vpa: r.error.issues[0].message });
      choice = { kind: "upi-id", vpa: r.data };
    } else choice = { kind: "upi-app", app: upiApp };
    setErrs({});
    pay.mutate(choice);
  };

  const addr = formatAddressLines(form.shipping);
  const label = method === "cod" ? "Place order" : `Pay ${money(total)}`;

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_390px]">
      <div className="space-y-5">
        <h1 className="text-3xl font-semibold sm:text-4xl">Payment</h1>

        <Card className="flex items-start justify-between gap-4 p-5">
          <div className="text-sm">
            <p className="mb-1 font-semibold">Delivering to</p>
            <p className="text-ink-soft">{addr[0]} · {addr[1]}, {addr[2]}</p>
            <p className="text-ink-soft">{form.email}</p>
          </div>
          <Button asChild variant="ghost" size="sm"><Link to={routes.checkout}><Pencil className="h-4 w-4" />Edit</Link></Button>
        </Card>

        <RadioGroup value={method} onValueChange={v => { setMethod(v as Method); setErrs({}); pay.reset(); }} aria-label="Payment method">
          <PaymentMethodOption value="upi" selected={method === "upi"} icon={Smartphone} title="UPI" subtitle="Google Pay, PhonePe, Paytm or any UPI ID">
            <UpiPanel app={upiApp} onApp={setUpiApp} vpa={vpa} onVpa={setVpa} vpaError={errs.vpa} />
          </PaymentMethodOption>
          <PaymentMethodOption value="card" selected={method === "card"} icon={CreditCard} title="Credit / Debit card" subtitle="Visa, Mastercard, RuPay">
            <CardPanel name={holder} onName={setHolder} nameError={errs.holder} />
          </PaymentMethodOption>
          <PaymentMethodOption value="cod" selected={method === "cod"} icon={Banknote} title="Cash on delivery" subtitle="Pay when your order arrives">
            <CodPanel total={total} />
          </PaymentMethodOption>
        </RadioGroup>

        {pay.error && <Alert>{pay.error.message}</Alert>}
      </div>

      <OrderSummary
        title="Order summary"
        itemCount={cart.items.reduce((n, i) => n + i.quantity, 0)}
        totals={{ subtotal: s.subtotal, discountTotal: s.discountTotal, shippingTotal: s.shippingTotal, taxTotal: s.taxTotal, grandTotal: s.grandTotal, couponCode: s.couponCode }}
        footer={<>
          <Button size="lg" className="w-full" disabled={pay.isPending} onClick={submit}>
            {pay.isPending ? (method === "cod" ? "Placing your order…" : "Waiting for payment…") : <><Lock className="h-4 w-4" />{pay.error ? "Try again" : label}</>}
          </Button>
          <p className="text-center text-xs text-ink-faint">{method === "cod" ? "No payment needed today." : "Encrypted and processed by Razorpay."}</p>
        </>}
      >
        <SummaryItems items={cart.items} />
      </OrderSummary>
    </div>
  );
}

