import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Tag, X } from "lucide-react";
import { useForm } from "react-hook-form";
import { Alert } from "@/components/feedback/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/input";
import { couponSchema } from "@/schemas/coupon";
import { useApplyCoupon, useRemoveCoupon } from "../hooks/useCart";
import { money } from "@/utils/money";

export const CouponForm = ({ appliedCode, saved }: { appliedCode?: string | null; saved: number }) => {
  const apply = useApplyCoupon();
  const remove = useRemoveCoupon();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<{ code: string }>({ resolver: zodResolver(couponSchema) });

  return (
    <section aria-labelledby="coupon-title" className="rounded-2xl border border-line bg-white p-5 shadow-card">
      <h2 id="coupon-title" className="mb-3 flex items-center gap-2 text-base font-semibold"><Tag className="h-4 w-4 text-brand-600" />Coupon code</h2>
      {appliedCode ? (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-success-600/20 bg-success-50 px-4 py-3">
          <p className="flex items-center gap-2 text-sm font-semibold text-success-700">
            <Check className="h-4 w-4" />{appliedCode} applied{saved > 0 && <span className="font-medium"> · you save {money(saved)}</span>}
          </p>
          <Button variant="ghost" size="sm" aria-label={`Remove coupon ${appliedCode}`} disabled={remove.isPending} onClick={() => remove.mutate(undefined)}><X className="h-4 w-4" />Remove</Button>
        </div>
      ) : (
        <form noValidate onSubmit={handleSubmit(v => apply.mutate(v.code, { onSuccess: () => reset() }))} className="flex gap-2">
          <div className="flex-1">
            <Input aria-label="Coupon code" placeholder="Enter coupon code" autoCapitalize="characters" invalid={!!errors.code} {...register("code")} />
          </div>
          <Button type="submit" variant="dark" disabled={apply.isPending}>{apply.isPending ? "Applying…" : "Apply"}</Button>
        </form>
      )}
      {errors.code && <p className="mt-2 text-xs font-medium text-danger-600">{errors.code.message}</p>}
      {apply.error && <Alert className="mt-3">{apply.error.message}</Alert>}
    </section>
  );
};

