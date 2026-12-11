import { CreditCard, Lock } from "lucide-react";
import { FormField } from "@/components/forms/FormField";
import { Alert } from "@/components/feedback/Alert";

interface Props { name: string; onName: (v: string) => void; nameError?: string }

/**
 * Card details are deliberately NOT collected on this page. Razorpay's secure window asks for the
 * card number, expiry and CVV, so raw card data never touches our app, state or backend.
 */
export const CardPanel = ({ name, onName, nameError }: Props) => (
  <div className="space-y-4">
    <FormField label="Cardholder name (optional)" autoComplete="cc-name" placeholder="Name as printed on card" value={name} onChange={e => onName(e.target.value)} error={nameError} />
    <ul className="grid gap-2 text-sm text-ink-soft sm:grid-cols-2">
      {["Card number", "Expiry date", "CVV", "OTP from your bank"].map(t => <li key={t} className="flex items-center gap-2"><CreditCard className="h-4 w-4 text-ink-faint" />{t}</li>)}
    </ul>
    <Alert tone="info"><span className="flex items-start gap-1.5"><Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />You'll enter these in Razorpay's secure window after you click Pay. We never see or store your card details.</span></Alert>
  </div>
);

