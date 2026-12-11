import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Alert } from "@/components/feedback/Alert";
import { ConfirmDialog } from "@/components/feedback/ConfirmDialog";
import { Modal } from "@/components/feedback/Modal";
import { FormField } from "@/components/forms/FormField";
import { SelectField } from "@/components/forms/SelectField";
import { TextareaField } from "@/components/forms/TextareaField";
import { TextInput } from "@/components/forms/TextInput";
import { Button } from "@/components/ui/Button";
import {
  stockAdjustmentSchema,
  type StockAdjustmentFormValues,
} from "@/schemas/operations.schema";
import {
  STOCK_ADJUSTMENT_REASONS,
  WAREHOUSE_LIST,
} from "@/services/mockOperationsData";
import { useAuthStore } from "@/stores/authStore";
import {
  MockOperationsError,
  useOperationsStore,
} from "@/stores/operationsStore";
import type { InventoryItem } from "@/types/operations.types";

interface StockAdjustmentFormModalProps {
  isOpen: boolean;
  preselectedItem: InventoryItem | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export function StockAdjustmentFormModal({
  isOpen,
  preselectedItem,
  onClose,
  onSuccess,
}: StockAdjustmentFormModalProps) {
  const adminUser = useAuthStore((state) => state.user);
  const inventory = useOperationsStore((state) => state.inventory);
  const adjustStock = useOperationsStore((state) => state.adjustStock);

  const [pendingValues, setPendingValues] =
    useState<StockAdjustmentFormValues | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<StockAdjustmentFormValues>({
    resolver: zodResolver(stockAdjustmentSchema),
    defaultValues: {
      inventoryId: preselectedItem?.id ?? inventory[0]?.id ?? "",
      warehouse: preselectedItem?.warehouse ?? WAREHOUSE_LIST[0],
      adjustmentType: "Increase",
      quantity: 10,
      reason: STOCK_ADJUSTMENT_REASONS[0],
      notes: "",
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    setSubmitError(null);
    setPendingValues(null);
    const initialItem = preselectedItem ?? inventory[0];
    reset({
      inventoryId: initialItem?.id ?? "",
      warehouse: initialItem?.warehouse ?? WAREHOUSE_LIST[0],
      adjustmentType: "Increase",
      quantity: 10,
      reason: STOCK_ADJUSTMENT_REASONS[0],
      notes: "",
    });
  }, [isOpen, preselectedItem, inventory, reset]);

  const selectedInventoryId = watch("inventoryId");
  const selectedType = watch("adjustmentType");
  const watchedQuantity = Number(watch("quantity") || 0);

  const selectedItem = inventory.find((item) => item.id === selectedInventoryId);

  const projectedAvailable = (() => {
    if (!selectedItem) return 0;
    if (selectedType === "Increase") {
      return selectedItem.availableStock + watchedQuantity;
    }
    if (selectedType === "Decrease") {
      return selectedItem.availableStock - watchedQuantity;
    }
    return watchedQuantity;
  })();

  function handleFormValidated(values: StockAdjustmentFormValues) {
    setSubmitError(null);
    if (
      selectedItem &&
      values.adjustmentType === "Decrease" &&
      values.quantity > selectedItem.availableStock
    ) {
      setSubmitError(
        `Cannot decrease by ${values.quantity} units when only ${selectedItem.availableStock} units are available.`,
      );
      return;
    }
    setPendingValues(values);
  }

  async function handleConfirmAdjustment() {
    if (!pendingValues) return;
    setIsConfirming(true);
    setSubmitError(null);

    try {
      const result = await adjustStock({
        inventoryId: pendingValues.inventoryId,
        warehouse: pendingValues.warehouse,
        adjustmentType: pendingValues.adjustmentType,
        quantity: pendingValues.quantity,
        reason: pendingValues.reason,
        notes: pendingValues.notes,
        performedBy: adminUser?.name ?? "Admin",
      });

      const deltaText =
        result.movement.quantityDelta > 0
          ? `+${result.movement.quantityDelta}`
          : `${result.movement.quantityDelta}`;

      onSuccess(
        `Stock adjusted for "${result.item.productName}" (${deltaText} units → ${result.item.availableStock} available at ${result.item.warehouse}).`,
      );
      setPendingValues(null);
      onClose();
    } catch (error) {
      if (error instanceof MockOperationsError) {
        setSubmitError(error.message);
      } else {
        setSubmitError("Unable to apply stock adjustment. Please try again.");
      }
      setPendingValues(null);
    } finally {
      setIsConfirming(false);
    }
  }

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title="Stock Adjustment"
        description="Update available inventory for a product and record an immutable stock movement."
      >
        <form
          onSubmit={handleSubmit(handleFormValidated)}
          noValidate
          className="space-y-4"
        >
          {submitError && (
            <Alert variant="error" title="Adjustment error">
              {submitError}
            </Alert>
          )}

          <FormField
            id="stock-product-select"
            label="Product"
            required
            error={errors.inventoryId?.message}
          >
            <SelectField
              id="stock-product-select"
              options={inventory.map((item) => ({
                value: item.id,
                label: `${item.productName} (${item.sku})`,
              }))}
              hasError={Boolean(errors.inventoryId)}
              {...register("inventoryId", {
                onChange: (event) => {
                  const found = inventory.find(
                    (i) => i.id === event.target.value,
                  );
                  if (found) {
                    setValue("warehouse", found.warehouse, {
                      shouldValidate: true,
                    });
                  }
                },
              })}
            />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              id="stock-warehouse-select"
              label="Warehouse"
              required
              error={errors.warehouse?.message}
            >
              <SelectField
                id="stock-warehouse-select"
                options={WAREHOUSE_LIST.map((wh) => ({
                  value: wh,
                  label: wh,
                }))}
                hasError={Boolean(errors.warehouse)}
                {...register("warehouse")}
              />
            </FormField>

            <FormField
              id="stock-adjustment-type"
              label="Adjustment type"
              required
              error={errors.adjustmentType?.message}
            >
              <SelectField
                id="stock-adjustment-type"
                options={[
                  { value: "Increase", label: "Increase (+)" },
                  { value: "Decrease", label: "Decrease (-)" },
                  { value: "Set Exact", label: "Set Exact Count" },
                ]}
                hasError={Boolean(errors.adjustmentType)}
                {...register("adjustmentType")}
              />
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              id="stock-quantity-input"
              label="Quantity"
              required
              error={errors.quantity?.message}
            >
              <TextInput
                id="stock-quantity-input"
                type="number"
                min={0}
                step="1"
                hasError={Boolean(errors.quantity)}
                {...register("quantity", { valueAsNumber: true })}
              />
            </FormField>

            <FormField
              id="stock-reason-select"
              label="Reason"
              required
              error={errors.reason?.message}
            >
              <SelectField
                id="stock-reason-select"
                options={STOCK_ADJUSTMENT_REASONS.map((reason) => ({
                  value: reason,
                  label: reason,
                }))}
                hasError={Boolean(errors.reason)}
                {...register("reason")}
              />
            </FormField>
          </div>

          {selectedItem && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
              Current available:{" "}
              <span className="font-semibold text-slate-900">
                {selectedItem.availableStock}
              </span>{" "}
              · Reserved:{" "}
              <span className="font-semibold text-slate-900">
                {selectedItem.reservedStock}
              </span>{" "}
              · Projected available:{" "}
              <span
                className={
                  projectedAvailable < 0
                    ? "font-semibold text-red-600"
                    : "font-semibold text-blue-700"
                }
              >
                {projectedAvailable}
              </span>
            </div>
          )}

          <FormField
            id="stock-notes-input"
            label="Notes"
            error={errors.notes?.message}
          >
            <TextareaField
              id="stock-notes-input"
              rows={2}
              placeholder="Optional reference PO #, inspection note, or transfer ID..."
              hasError={Boolean(errors.notes)}
              {...register("notes")}
            />
          </FormField>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Review & Confirm
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(pendingValues)}
        variant="primary"
        title="Confirm stock adjustment"
        description={
          selectedItem && pendingValues
            ? `${pendingValues.adjustmentType} "${selectedItem.productName}" (${selectedItem.sku}) at ${pendingValues.warehouse} (${selectedItem.availableStock} → ${projectedAvailable} available). Reason: ${pendingValues.reason}.`
            : ""
        }
        confirmLabel="Confirm adjustment"
        isLoading={isConfirming}
        onConfirm={handleConfirmAdjustment}
        onClose={() => setPendingValues(null)}
      />
    </>
  );
}

