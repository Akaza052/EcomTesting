import { z } from "zod";
export const couponSchema = z.object({
  code: z.string().trim().min(3, "Enter a coupon code").max(32).transform(v => v.toUpperCase()),
});

