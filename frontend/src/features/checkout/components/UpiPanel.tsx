import { Check } from "lucide-react";
import { UPI_APPS } from "@/app/config/payment";
import { FormField } from "@/components/forms/FormField";
import { cn } from "@/utils/cn";

interface Props { app: string; onApp: (id: string) => void; vpa: string; onVpa: (v: string) => void; vpaError?: string }

/** `app` is a UPI app id, or "vpa" when the customer wants to type a UPI ID. */
export const UpiPanel = ({ app, onApp, vpa, onVpa, vpaError }: Props) => (
  <div className="space-y-4">
    <div role="radiogroup" aria-label="Choose a UPI app" className="grid grid-cols-3 gap-3">
      {UPI_APPS.map(a => {
        const on = app === a.id;
        return (
          <button key={a.id} type="button" role="radio" aria-checked={on} onClick={() => onApp(a.id)}
            className={cn("relative flex flex-col items-center gap-2 rounded-xl border bg-white px-2 py-3.5 text-sm font-semibold transition", on ? "border-brand-600 ring-1 ring-brand-600" : "border-line-strong hover:border-ink-faint")}>
            <span className={cn("grid h-10 w-10 place-items-center rounded-full font-display text-sm font-bold", a.tint)}>{a.initials}</span>
            {a.label}
            {on && <Check className="absolute right-2 top-2 h-4 w-4 text-brand-600" strokeWidth={3} />}
          </button>
        );
      })}
    </div>
    <div className="flex items-center gap-3 text-xs font-medium text-ink-faint"><span className="h-px flex-1 bg-line-strong" />or<span className="h-px flex-1 bg-line-strong" /></div>
    <div>
      <button type="button" onClick={() => onApp("vpa")} className={cn("mb-2 text-sm font-semibold", app === "vpa" ? "text-brand-700" : "text-ink-soft hover:text-ink")}>Enter UPI ID</button>
      <FormField label="UPI ID" placeholder="name@okhdfcbank" autoComplete="off" spellCheck={false} autoCapitalize="none"
        value={vpa} onChange={e => { onVpa(e.target.value); onApp("vpa"); }} error={app === "vpa" ? vpaError : undefined}
        hint="You'll get a payment request in your UPI app." />
    </div>
  </div>
);

