import { z } from "zod";

const phone = z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a 10-digit Indian mobile number");
const postalCode = z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit PIN code");

export const addressSchema = z.object({
  fullName: z.string().trim().min(2, "Enter the full name"),
  phone,
  line1: z.string().trim().min(5, "Enter the street address"),
  line2: z.string().trim().optional(),
  city: z.string().trim().min(2, "Enter the city"),
  state: z.string().trim().min(1, "Select a state"),
  postalCode,
});
export type AddressInput = z.infer<typeof addressSchema>;

/** Checkout form: contact email, shipping address, and optional separate billing address. */
export const checkoutFormSchema = z
  .object({
    email: z.string().trim().email("Enter a valid email address"),
    shipping: addressSchema,
    billingSameAsShipping: z.boolean(),
    // Loosely typed here; fully validated in superRefine only when billing differs from shipping.
    billing: z.object({ fullName: z.string(), phone: z.string(), line1: z.string(), line2: z.string(), city: z.string(), state: z.string(), postalCode: z.string() }).partial().optional(),
  })
  .superRefine((v, ctx) => {
    if (v.billingSameAsShipping) return;
    const res = addressSchema.safeParse(v.billing ?? {});
    if (!res.success) {
      for (const issue of res.error.issues) ctx.addIssue({ ...issue, path: ["billing", ...issue.path] });
    }
  });
export type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;

