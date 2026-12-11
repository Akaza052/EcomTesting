import { z } from "zod";

/** UPI ID (VPA) such as name@okbank. */
export const upiIdSchema = z
  .string()
  .trim()
  .regex(/^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/, "Enter a valid UPI ID, for example name@okhdfcbank");

export const cardholderNameSchema = z
  .string()
  .trim()
  .max(60)
  .regex(/^[A-Za-z][A-Za-z .'-]*$/, "Use letters only")
  .optional()
  .or(z.literal(""));

