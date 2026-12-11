/**
 * In-browser stand-in for the Express API, used when VITE_USE_MOCK_API=true.
 * It follows the same endpoints and response shapes as src/services/*.service.ts so the UI can be built and
 * demoed before the backend exists. State lives in localStorage ("zecser-mock-db"); delete that key to reset.
 *
 * Demo coupons: WELCOME10 (10%, max ₹500, min ₹999), FLAT200 (₹200 off, min ₹1,500), FREESHIP (free shipping).
 * PIN 999999 is "not deliverable" so you can see that state.
 */
import { ApiError } from "../api";
import type { Cart } from "@/types/cart";
import type { CheckoutSummary, PlaceOrderRequest, ShippingOption } from "@/types/checkout";
import type { Order } from "@/types/order";
import type { WishlistItem } from "@/types/wishlist";

interface Product { id: string; variantId: string; name: string; variantName?: string; price: number; compareAt?: number; taxRate: number; stock: number }
interface DbOrder extends Order { _key?: string }
interface Db {
  cart: { id: string; productId: string; qty: number }[];
  couponCode: string | null;
  wishlist: { id: string; productId: string }[];
  orders: DbOrder[];
  seq: number;
}

const PRODUCTS: Product[] = [
  { id: "p1", variantId: "v1", name: "Aero Wireless Headphones", variantName: "Graphite", price: 4999, compareAt: 6999, taxRate: 18, stock: 12 },
  { id: "p2", variantId: "v2", name: "Linen Overshirt", variantName: "Olive · M", price: 2499, taxRate: 12, stock: 8 },
  { id: "p3", variantId: "v3", name: "Steel Insulated Bottle 750 ml", variantName: "Matte black", price: 899, compareAt: 1199, taxRate: 18, stock: 40 },
  { id: "p4", variantId: "v4", name: "Canvas Weekender Bag", variantName: "Sand", price: 3299, taxRate: 12, stock: 6 },
  { id: "p5", variantId: "v5", name: "Ceramic Pour-over Set", variantName: "Set of 2", price: 1799, taxRate: 18, stock: 3 },
  { id: "p6", variantId: "v6", name: "Halo Desk Lamp", variantName: "Warm white", price: 2199, taxRate: 18, stock: 0 },
];
const byId = (id: string) => PRODUCTS.find(p => p.id === id)!;
const FREE_SHIPPING_ABOVE = 2999;
const KEY = "zecser-mock-db";

const seed = (): Db => ({
  cart: [{ id: "ci1", productId: "p1", qty: 1 }, { id: "ci2", productId: "p2", qty: 2 }, { id: "ci3", productId: "p5", qty: 1 }],
  couponCode: null,
  wishlist: [{ id: "wi1", productId: "p3" }, { id: "wi2", productId: "p4" }, { id: "wi3", productId: "p6" }],
  orders: [],
  seq: 1000,
});
const load = (): Db => { try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw) as Db; } catch { /* ignore */ } return seed(); };
const save = (db: Db) => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* ignore */ } };

const r2 = (n: number) => Math.round(n * 100) / 100;
const uid = (p: string) => `${p}_${Math.random().toString(36).slice(2, 10)}`;

const COUPONS: Record<string, { min: number; calc: (sub: number) => number; freeShip?: boolean }> = {
  WELCOME10: { min: 999, calc: s => Math.min(500, s * 0.1) },
  FLAT200: { min: 1500, calc: () => 200 },
  FREESHIP: { min: 0, calc: () => 0, freeShip: true },
};

function totals(db: Db) {
  const lines = db.cart.map(c => ({ c, p: byId(c.productId), total: byId(c.productId).price * c.qty }));
  const subtotal = r2(lines.reduce((n, l) => n + l.total, 0));
  const coupon = db.couponCode ? COUPONS[db.couponCode] : undefined;
  const discount = subtotal === 0 ? 0 : r2(coupon ? Math.min(subtotal, coupon.calc(subtotal)) : 0);
  const ratio = subtotal ? discount / subtotal : 0;
  const tax = r2(lines.reduce((n, l) => n + (l.total * (1 - ratio) * l.p.taxRate) / 100, 0));
  return { lines, subtotal, discount, tax, freeShip: !!coupon?.freeShip };
}

const toCart = (db: Db): Cart => {
  const t = totals(db);
  return {
    id: "cart1",
    items: t.lines.map(({ c, p, total }) => ({ id: c.id, productId: p.id, variantId: p.variantId, name: p.name, variantName: p.variantName, imageUrl: null, unitPrice: p.price, quantity: c.qty, lineTotal: total, stock: p.stock })),
    couponCode: db.couponCode,
    subtotal: t.subtotal, discountTotal: t.discount, shippingTotal: 0, taxTotal: t.tax, grandTotal: r2(t.subtotal - t.discount),
    freeShippingThreshold: FREE_SHIPPING_ABOVE,
  };
};

const toWish = (w: Db["wishlist"][number]): WishlistItem => {
  const p = byId(w.productId);
  return { id: w.id, productId: p.id, variantId: p.variantId, name: p.name, variantName: p.variantName, imageUrl: null, price: p.price, compareAtPrice: p.compareAt ?? null, inStock: p.stock > 0 };
};

function shippingOptions(afterDiscount: number, freeShip: boolean): ShippingOption[] {
  const standard = freeShip || afterDiscount >= FREE_SHIPPING_ABOVE ? 0 : 99;
  return [
    { id: "sm_standard", name: "Standard delivery", price: standard, estimatedDays: 5 },
    { id: "sm_express", name: "Express delivery", price: 199, estimatedDays: 2 },
  ];
}

const delay = (ms: number) => new Promise(r => setTimeout(r, ms));
const bad = (status: number, message: string, code?: string): never => { throw new ApiError(message, status, code); };

export async function mockRequest<T>(rawPath: string, method: string, body?: unknown, headers?: Record<string, string>): Promise<T> {
  await delay(220);
  const path = rawPath.split("?")[0];
  const db = load();
  const b = (body ?? {}) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  let m: RegExpMatchArray | null;
  const out = (v: unknown): T => { save(db); return v as T; };

  // ---- Cart -------------------------------------------------------------
  if (path === "/cart" && method === "GET") return out(toCart(db));
  if ((m = path.match(/^\/cart\/items\/([^/]+)$/))) {
    const item = db.cart.find(c => c.id === m![1]);
    if (!item) bad(404, "That item is no longer in your cart.");
    if (method === "DELETE") db.cart = db.cart.filter(c => c.id !== m![1]);
    else {
      const q = Number(b.quantity);
      const stock = byId(item!.productId).stock;
      if (q > stock) bad(409, `Only ${stock} in stock.`, "INSUFFICIENT_STOCK");
      if (q < 1) db.cart = db.cart.filter(c => c.id !== m![1]); else item!.qty = q;
    }
    if (db.couponCode && totals(db).subtotal < COUPONS[db.couponCode].min) db.couponCode = null;
    return out(toCart(db));
  }
  if (path === "/cart/coupon" && method === "POST") {
    const code = String(b.code ?? "").trim().toUpperCase();
    const c = COUPONS[code];
    if (!c) bad(404, "That coupon code isn't valid.", "COUPON_INVALID");
    const sub = totals(db).subtotal;
    if (sub < c.min) bad(422, `Add ₹${Math.ceil(c.min - sub)} more to use ${code}.`, "COUPON_MIN_NOT_MET");
    db.couponCode = code;
    return out(toCart(db));
  }
  if (path === "/cart/coupon" && method === "DELETE") { db.couponCode = null; return out(toCart(db)); }

  // ---- Checkout ---------------------------------------------------------
  if (path === "/checkout/summary" && method === "POST") {
    const t = totals(db);
    const after = r2(t.subtotal - t.discount);
    if (b.postalCode === "999999") {
      return out({ subtotal: t.subtotal, discountTotal: t.discount, shippingTotal: 0, taxTotal: t.tax, grandTotal: after + t.tax, couponCode: db.couponCode, shippingOptions: [], selectedShippingMethodId: null, serviceable: false } satisfies CheckoutSummary);
    }
    const opts = shippingOptions(after, t.freeShip);
    const sel = opts.find(o => o.id === b.shippingMethodId) ?? opts[0];
    return out({ subtotal: t.subtotal, discountTotal: t.discount, shippingTotal: sel.price, taxTotal: t.tax, grandTotal: r2(after + sel.price + t.tax), couponCode: db.couponCode, shippingOptions: opts, selectedShippingMethodId: sel.id, serviceable: true } satisfies CheckoutSummary);
  }
  if (path === "/checkout/orders" && method === "POST") {
    const key = headers?.["Idempotency-Key"];
    const existing = key ? db.orders.find(o => o._key === key) : undefined;
    if (existing) return out(existing);
    const req = body as PlaceOrderRequest;
    const t = totals(db);
    if (!t.lines.length) bad(422, "Your cart is empty.");
    const after = r2(t.subtotal - t.discount);
    const ship = shippingOptions(after, t.freeShip).find(o => o.id === req.shippingMethodId) ?? bad(422, "Choose a shipping method.");
    const order: DbOrder = {
      id: uid("ord"), orderNumber: `ZEC-${new Date().getFullYear()}-${String(++db.seq).padStart(6, "0")}`, status: "PENDING", paymentStatus: "PENDING", paymentMethod: null,
      email: req.email,
      items: t.lines.map(({ c, p, total }) => ({ id: uid("oi"), productId: p.id, productName: p.name, variantName: p.variantName, imageUrl: null, quantity: c.qty, unitPrice: p.price, lineTotal: total })),
      subtotal: t.subtotal, discountTotal: t.discount, shippingTotal: ship.price, taxTotal: t.tax, grandTotal: r2(after + ship.price + t.tax),
      couponCode: db.couponCode, shippingMethodName: ship.name, shippingAddress: req.shippingAddress, billingAddress: req.billingAddress, placedAt: new Date().toISOString(), _key: key,
    };
    db.orders.push(order);
    return out(order);
  }

  // ---- Payments ---------------------------------------------------------
  const order = (id: string) => db.orders.find(o => o.id === id) ?? bad(404, "We couldn't find that order.");
  const convertCart = () => { db.cart = []; db.couponCode = null; };
  if (path === "/payments/razorpay/orders" && method === "POST") {
    const o = order(b.orderId); o.paymentMethod = "RAZORPAY";
    return out({ keyId: "rzp_test_mock", razorpayOrderId: uid("order"), amount: Math.round(o.grandTotal * 100), currency: "INR" });
  }
  if (path === "/payments/razorpay/verify" && method === "POST") {
    const o = order(b.orderId); o.paymentMethod = "RAZORPAY"; o.paymentStatus = "PAID"; o.status = "CONFIRMED"; convertCart();
    return out(o);
  }
  if (path === "/payments/razorpay/failure" && method === "POST") return out(undefined);
  if (path === "/payments/cod" && method === "POST") {
    const o = order(b.orderId); o.paymentMethod = "CASH_ON_DELIVERY"; o.paymentStatus = "PENDING"; o.status = "CONFIRMED"; convertCart();
    return out(o);
  }
  if ((m = path.match(/^\/orders\/([^/]+)$/)) && method === "GET") return out(order(m[1]));

  // ---- Wishlist ---------------------------------------------------------
  if (path === "/wishlist" && method === "GET") return out(db.wishlist.map(toWish));
  if (path === "/wishlist/items" && method === "POST") {
    let w = db.wishlist.find(x => x.productId === b.productId);
    if (!w) { w = { id: uid("wi"), productId: b.productId }; db.wishlist.push(w); }
    return out(toWish(w));
  }
  if ((m = path.match(/^\/wishlist\/items\/([^/]+)\/move-to-cart$/)) && method === "POST") {
    const w = db.wishlist.find(x => x.id === m![1]) ?? bad(404, "That item isn't in your wishlist.");
    const p = byId(w.productId);
    if (p.stock < 1) bad(409, `${p.name} is out of stock.`, "INSUFFICIENT_STOCK");
    const line = db.cart.find(c => c.productId === p.id);
    if (line) line.qty = Math.min(p.stock, line.qty + 1); else db.cart.push({ id: uid("ci"), productId: p.id, qty: 1 });
    db.wishlist = db.wishlist.filter(x => x.id !== w.id);
    return out(undefined);
  }
  if ((m = path.match(/^\/wishlist\/items\/([^/]+)$/)) && method === "DELETE") { db.wishlist = db.wishlist.filter(x => x.id !== m![1]); return out(undefined); }

  return bad(404, `Mock API: ${method} ${path} isn't implemented.`);
}

