import { PartyPopper, Truck } from "lucide-react";
import { money } from "@/utils/money";

export const FreeShippingProgress = ({ subtotal, threshold }: { subtotal: number; threshold: number }) => {
  const away = threshold - subtotal;
  const pct = Math.min(100, (subtotal / threshold) * 100);
  const unlocked = away <= 0;
  return (
    <div className="rounded-2xl border border-line bg-white p-4 shadow-card">
      <div className="flex items-center gap-3">
        <span className={`grid h-9 w-9 place-items-center rounded-full ${unlocked ? "bg-success-50 text-success-700" : "bg-brand-50 text-brand-600"}`}>
          {unlocked ? <PartyPopper className="h-[18px] w-[18px]" /> : <Truck className="h-[18px] w-[18px]" />}
        </span>
        <p className="text-sm font-semibold">{unlocked ? "Free shipping unlocked on this order" : <>Add <span className="tabular text-brand-700">{money(away)}</span> more for free shipping</>}</p>
      </div>
      <div role="progressbar" aria-label="Progress to free shipping" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)} className="mt-3 h-1.5 overflow-hidden rounded-full bg-line">
        <div className={`h-full rounded-full transition-all duration-500 ${unlocked ? "bg-success-600" : "bg-brand-600"}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

