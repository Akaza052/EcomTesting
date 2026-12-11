import { z } from "zod";

export const orderStatusUpdateSchema = z.object({
  status: z.enum(["Pending", "Processing", "Shipped", "Delivered", "Cancelled"]),
  trackingNumber: z
    .string()
    .trim()
    .max(60, "Tracking number cannot exceed 60 characters"),
  note: z.string().trim().max(300, "Note cannot exceed 300 characters"),
});

export type OrderStatusUpdateValues = z.infer<typeof orderStatusUpdateSchema>;

export const stockAdjustmentSchema = z.object({
  inventoryId: z.string().min(1, "Select a product"),
  warehouse: z.string().min(1, "Select a warehouse"),
  adjustmentType: z.enum(["Increase", "Decrease", "Set Exact"]),
  quantity: z.coerce
    .number({ invalid_type_error: "Enter a valid quantity" })
    .int("Quantity must be a whole number")
    .min(0, "Quantity cannot be negative"),
  reason: z.string().trim().min(1, "Select or enter a reason"),
  notes: z.string().trim().max(300, "Notes cannot exceed 300 characters"),
}).superRefine((data, ctx) => {
  if (
    (data.adjustmentType === "Increase" || data.adjustmentType === "Decrease") &&
    data.quantity < 1
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Adjustment quantity must be at least 1",
      path: ["quantity"],
    });
  }
});

export type StockAdjustmentFormValues = z.infer<typeof stockAdjustmentSchema>;

