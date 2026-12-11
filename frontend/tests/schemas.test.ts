import { describe, expect, it } from "vitest";
import { checkoutFormSchema } from "@/schemas/address";
import { couponSchema } from "@/schemas/coupon";
import { upiIdSchema } from "@/schemas/payment";
import { money } from "@/utils/money";

const addr = { fullName: "Asha Nair", phone: "9876543210", line1: "12 MG Road", line2: "", city: "Kochi", state: "Kerala", postalCode: "682001" };

describe("checkout form", () => {
  it("accepts a valid form with billing same as shipping", () => {
    expect(checkoutFormSchema.safeParse({ email: "a@b.in", shipping: addr, billingSameAsShipping: true }).success).toBe(true);
  });
  it("rejects a bad PIN and phone", () => {
    const r = checkoutFormSchema.safeParse({ email: "a@b.in", shipping: { ...addr, postalCode: "0123", phone: "12345" }, billingSameAsShipping: true });
    expect(r.success).toBe(false);
  });
  it("requires a full billing address only when it differs", () => {
    expect(checkoutFormSchema.safeParse({ email: "a@b.in", shipping: addr, billingSameAsShipping: false, billing: { city: "X" } }).success).toBe(false);
    expect(checkoutFormSchema.safeParse({ email: "a@b.in", shipping: addr, billingSameAsShipping: false, billing: addr }).success).toBe(true);
  });
});

describe("payment inputs", () => {
  it("validates UPI IDs", () => {
    expect(upiIdSchema.safeParse("asha@okhdfcbank").success).toBe(true);
    expect(upiIdSchema.safeParse("asha@").success).toBe(false);
    expect(upiIdSchema.safeParse("no-at-sign").success).toBe(false);
  });
  it("uppercases coupon codes", () => {
    expect(couponSchema.parse({ code: " welcome10 " }).code).toBe("WELCOME10");
  });
  it("formats rupees", () => {
    expect(money(1299)).toContain("1,299");
    expect(money(1299.5)).toContain("1,299.50");
  });
});

describe("billing draft", () => {
  it("ignores blank billing fields when same as shipping", () => {
    const blank = { fullName: "", phone: "", line1: "", line2: "", city: "", state: "", postalCode: "" };
    expect(checkoutFormSchema.safeParse({ email: "a@b.in", shipping: addr, billingSameAsShipping: true, billing: blank }).success).toBe(true);
  });
});
