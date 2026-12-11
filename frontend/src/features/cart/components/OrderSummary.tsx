import type { ReactNode } from "react";
import { cn } from "@/utils/cn";
import { money } from "@/utils/money";

export interface SummaryTotals {
  subtotal: number;
  discountTotal: number;
  shippingTotal: number | null; // null = not known yet (shown on checkout)
  taxTotal: number | null;
  grandTotal: number;
  couponCode?: string | null;
}

const Row = ({ label, children, tone, muted }: { label: ReactNode; children: ReactNode; tone?: "good"; muted?: boolean }) => (
  <div className="flex items-baseline justify-between gap-4 text-sm">
    <dt className="text-ink-soft">{label}</dt>
    <dd className={cn("tabular font-semibold", tone === "good" && "text-success-700", muted && "font-medium text-ink-faint")}>{children}</dd>
  </div>
);

interface Props { totals: SummaryTotals; title?: string; itemCount?: number; children?: ReactNode; footer?: ReactNode; sticky?: boolean; busy?: boolean; totalLabel?: string }

/** Receipt-style order totals shared by Cart, Checkout and Payment. */
export const OrderSummary = ({ totals: t, title = "Order summary", itemCount, children, footer, sticky = true, busy, totalLabel }: Props) => (
  <aside aria-label={title} className={cn(sticky && "lg:sticky lg:top-24")}>
    <div className="receipt px-5 pt-5">
      <h2 className="mb-1 text-lg font-semibold">{title}</h2>
      {itemCount != null && <p className="mb-4 text-sm text-ink-faint">{itemCount} {itemCount === 1 ? "item" : "items"}</p>}
      {children}
      <dl className={cn("space-y-3 transition-opacity", busy && "opacity-50")}>
        <Row label="Subtotal">{money(t.subtotal)}</Row>
        {t.discountTotal > 0 && <Row label={t.couponCode ? `Discount (${t.couponCode})` : "Discount"} tone="good">−{money(t.discountTotal)}</Row>}
        <Row label="Shipping" tone={t.shippingTotal === 0 ? "good" : undefined} muted={t.shippingTotal == null}>
          {t.shippingTotal == null ? "Calculated at checkout" : t.shippingTotal === 0 ? "Free" : money(t.shippingTotal)}
        </Row>
        <Row label="GST" muted={t.taxTotal == null}>{t.taxTotal == null ? "Calculated at checkout" : money(t.taxTotal)}</Row>
      </dl>
      <div className="mt-4 flex items-baseline justify-between border-t border-dashed border-line-strong pt-4">
        <span className="font-semibold">{totalLabel ?? (t.shippingTotal == null ? "Subtotal after discount" : "Total to pay")}</span>
        <span className={cn("font-display text-3xl font-semibold tabular tracking-tight transition-opacity", busy && "opacity-50")}>{money(t.grandTotal)}</span>
      </div>
      {footer && <div className="mt-5 space-y-3">{footer}</div>}
    </div>
  </aside>
);

