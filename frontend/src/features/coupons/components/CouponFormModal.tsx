import { zodResolver } from "@hookform/resolvers/zod";
import { Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { APP_CONFIG } from "@/app/config/appConfig";
import { Alert } from "@/components/feedback/Alert";
import { Modal } from "@/components/feedback/Modal";
import { FormField } from "@/components/forms/FormField";
import { SelectField } from "@/components/forms/SelectField";
import { TextareaField } from "@/components/forms/TextareaField";
import { TextInput } from "@/components/forms/TextInput";
import { Button } from "@/components/ui/Button";
import { useActorMeta } from "@/hooks/useActorMeta";
import {
  couponFormSchema,
  type CouponFormValues,
} from "@/schemas/phase5.schema";
import { useCatalogueStore } from "@/stores/catalogueStore";
import { MockPhase5Error, usePhase5Store } from "@/stores/phase5Store";
import type { Coupon } from "@/types/phase5.types";
import { getOffsetIsoDate, getTodayIsoDate } from "@/utils/formatters";

interface CouponFormModalProps {
  isOpen: boolean;
  editingCoupon: Coupon | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

export function CouponFormModal({
  isOpen,
  editingCoupon,
  onClose,
  onSaved,
}: CouponFormModalProps) {
  const actor = useActorMeta();
  const categories = useCatalogueStore((state) => state.categories);
  const products = useCatalogueStore((state) => state.products);
  const createCoupon = usePhase5Store((state) => state.createCoupon);
  const updateCoupon = usePhase5Store((state) => state.updateCoupon);

  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CouponFormValues>({
    resolver: zodResolver(couponFormSchema),
    defaultValues: {
      code: "",
      description: "",
      discountType: "Percentage",
      discountValue: 10,
      minOrderAmount: 999,
      maxDiscount: 500,
      usageLimit: 100,
      startDate: getTodayIsoDate(),
      expiryDate: getOffsetIsoDate(-14),
      status: "Active",
      applicableCategoryIds: [],
      applicableProductIds: [],
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    setSubmitError(null);
    if (editingCoupon) {
      reset({
        code: editingCoupon.code,
        description: editingCoupon.description,
        discountType: editingCoupon.discountType,
        discountValue: editingCoupon.discountValue,
        minOrderAmount: editingCoupon.minOrderAmount,
        maxDiscount: editingCoupon.maxDiscount,
        usageLimit: editingCoupon.usageLimit,
        startDate: editingCoupon.startDate,
        expiryDate: editingCoupon.expiryDate,
        status: editingCoupon.status,
        applicableCategoryIds: editingCoupon.applicableCategoryIds,
        applicableProductIds: editingCoupon.applicableProductIds,
      });
    } else {
      reset({
        code: "",
        description: "",
        discountType: "Percentage",
        discountValue: 10,
        minOrderAmount: 999,
        maxDiscount: 500,
        usageLimit: 100,
        startDate: getTodayIsoDate(),
        expiryDate: getOffsetIsoDate(-14),
        status: "Active",
        applicableCategoryIds: [],
        applicableProductIds: [],
      });
    }
  }, [isOpen, editingCoupon, reset]);

  const selectedCategoryIds = watch("applicableCategoryIds");
  const selectedProductIds = watch("applicableProductIds");

  function toggleSelection(
    field: "applicableCategoryIds" | "applicableProductIds",
    id: string,
  ) {
    const current = field === "applicableCategoryIds"
      ? selectedCategoryIds
      : selectedProductIds;
    const next = current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id];
    setValue(field, next, { shouldValidate: true });
  }

  function handleGenerateCode() {
    const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
    setValue("code", `${APP_CONFIG.couponCodePrefix}${suffix}`, {
      shouldValidate: true,
    });
  }

  async function onSubmit(values: CouponFormValues) {
    setSubmitError(null);
    try {
      if (editingCoupon) {
        const updated = await updateCoupon(editingCoupon.id, values, actor);
        onSaved(`Coupon "${updated.code}" updated successfully.`);
      } else {
        const created = await createCoupon(values, actor);
        onSaved(`Coupon "${created.code}" created successfully.`);
      }
      onClose();
    } catch (error) {
      if (error instanceof MockPhase5Error) {
        setSubmitError(error.message);
      } else {
        setSubmitError("Unable to save coupon. Please try again.");
      }
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingCoupon ? "Edit Coupon" : "Create Coupon"}
      description="Configure discount rules, usage caps, validity dates, and product/category restrictions."
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="max-h-[75vh] space-y-4 overflow-y-auto pr-1"
      >
        {submitError && (
          <Alert variant="error" title="Could not save coupon">
            {submitError}
          </Alert>
        )}

        <FormField
          id="coupon-code"
          label="Coupon code"
          required
          error={errors.code?.message}
          labelRight={
            <button
              type="button"
              onClick={handleGenerateCode}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
            >
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Generate
            </button>
          }
        >
          <TextInput
            id="coupon-code"
            placeholder="e.g. FESTIVE20"
            className="uppercase"
            hasError={Boolean(errors.code)}
            disabled={isSubmitting}
            {...register("code")}
          />
        </FormField>

        <FormField
          id="coupon-description"
          label="Description"
          required
          error={errors.description?.message}
        >
          <TextareaField
            id="coupon-description"
            rows={2}
            placeholder="Short summary of eligibility and offer..."
            hasError={Boolean(errors.description)}
            disabled={isSubmitting}
            {...register("description")}
          />
        </FormField>

        <div className="grid gap-3 sm:grid-cols-2">
          <FormField
            id="coupon-discount-type"
            label="Discount type"
            required
            error={errors.discountType?.message}
          >
            <SelectField
              id="coupon-discount-type"
              options={[
                { value: "Percentage", label: "Percentage (%)" },
                { value: "Fixed Amount", label: "Fixed Amount (₹)" },
              ]}
              hasError={Boolean(errors.discountType)}
              disabled={isSubmitting}
              {...register("discountType")}
            />
          </FormField>

          <FormField
            id="coupon-discount-value"
            label="Discount value"
            required
            error={errors.discountValue?.message}
          >
            <TextInput
              id="coupon-discount-value"
              type="number"
              min={1}
              step="1"
              hasError={Boolean(errors.discountValue)}
              disabled={isSubmitting}
              {...register("discountValue", { valueAsNumber: true })}
            />
          </FormField>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <FormField
            id="coupon-min-order"
            label="Min order (₹)"
            required
            error={errors.minOrderAmount?.message}
          >
            <TextInput
              id="coupon-min-order"
              type="number"
              min={0}
              hasError={Boolean(errors.minOrderAmount)}
              disabled={isSubmitting}
              {...register("minOrderAmount", { valueAsNumber: true })}
            />
          </FormField>

          <FormField
            id="coupon-max-discount"
            label="Max discount (₹)"
            error={errors.maxDiscount?.message}
          >
            <TextInput
              id="coupon-max-discount"
              type="number"
              min={0}
              placeholder="No cap"
              hasError={Boolean(errors.maxDiscount)}
              disabled={isSubmitting}
              {...register("maxDiscount", {
                setValueAs: (v: string) =>
                  v === "" || v === null || v === undefined ? null : Number(v),
              })}
            />
          </FormField>

          <FormField
            id="coupon-usage-limit"
            label="Usage limit"
            error={errors.usageLimit?.message}
          >
            <TextInput
              id="coupon-usage-limit"
              type="number"
              min={1}
              placeholder="Unlimited"
              hasError={Boolean(errors.usageLimit)}
              disabled={isSubmitting}
              {...register("usageLimit", {
                setValueAs: (v: string) =>
                  v === "" || v === null || v === undefined ? null : Number(v),
              })}
            />
          </FormField>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <FormField
            id="coupon-start-date"
            label="Start date"
            required
            error={errors.startDate?.message}
          >
            <TextInput
              id="coupon-start-date"
              type="date"
              hasError={Boolean(errors.startDate)}
              disabled={isSubmitting}
              {...register("startDate")}
            />
          </FormField>

          <FormField
            id="coupon-expiry-date"
            label="Expiry date"
            required
            error={errors.expiryDate?.message}
          >
            <TextInput
              id="coupon-expiry-date"
              type="date"
              hasError={Boolean(errors.expiryDate)}
              disabled={isSubmitting}
              {...register("expiryDate")}
            />
          </FormField>

          <FormField
            id="coupon-status"
            label="Status"
            required
            error={errors.status?.message}
          >
            <SelectField
              id="coupon-status"
              options={[
                { value: "Active", label: "Active" },
                { value: "Scheduled", label: "Scheduled" },
                { value: "Inactive", label: "Inactive" },
                { value: "Expired", label: "Expired" },
              ]}
              hasError={Boolean(errors.status)}
              disabled={isSubmitting}
              {...register("status")}
            />
          </FormField>
        </div>

        {/* Restrictions */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <p className="mb-1.5 text-xs font-medium text-slate-700">
              Category restrictions ({selectedCategoryIds.length || "All"})
            </p>
            <div className="max-h-28 space-y-1.5 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-2.5">
              {categories.map((cat) => (
                <label
                  key={cat.id}
                  className="flex cursor-pointer items-center gap-2 text-xs text-slate-700"
                >
                  <input
                    type="checkbox"
                    checked={selectedCategoryIds.includes(cat.id)}
                    onChange={() =>
                      toggleSelection("applicableCategoryIds", cat.id)
                    }
                    className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
                  />
                  <span className="truncate">{cat.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-xs font-medium text-slate-700">
              Product restrictions ({selectedProductIds.length || "All"})
            </p>
            <div className="max-h-28 space-y-1.5 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-2.5">
              {products.map((prod) => (
                <label
                  key={prod.id}
                  className="flex cursor-pointer items-center gap-2 text-xs text-slate-700"
                >
                  <input
                    type="checkbox"
                    checked={selectedProductIds.includes(prod.id)}
                    onChange={() =>
                      toggleSelection("applicableProductIds", prod.id)
                    }
                    className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
                  />
                  <span className="truncate">
                    {prod.name} ({prod.sku})
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={isSubmitting}
            loadingText={editingCoupon ? "Saving..." : "Creating..."}
          >
            {editingCoupon ? "Save changes" : "Create coupon"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

