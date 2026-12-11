# Zecser Commerce Frontend – Storefront & Admin

React 19 · TypeScript · Vite · Tailwind CSS 4 · React Router · TanStack Query · React Hook Form + Zod · Zustand

The single frontend includes the customer storefront and protected admin portal. Storefront pages: `/`, `/products`, `/products/:id`, `/cart`, `/checkout`, `/payment`, `/order-confirmation/:orderId`, `/wishlist`. Admin pages live under `/admin`, including dashboard, products, categories, brands, bulk upload, orders, customers, inventory and settings.

## Run
```bash
npm install
cp .env.example .env.local   # set VITE_USE_MOCK_API=true to run without the backend
npm run dev                  # http://localhost:5173
npm run typecheck && npm test && npm run build
```
Run these commands from the `frontend` folder.
Mock mode uses an in-browser fake API (`src/services/mock`). Demo coupons: `WELCOME10`, `FLAT200`, `FREESHIP`. PIN `999999` is non-deliverable. Reset with `localStorage.removeItem("zecser-mock-db")`.

## Payments
Only UPI (Google Pay, PhonePe, Paytm, UPI ID), Credit/Debit card and Cash on Delivery. Card number, expiry and CVV are entered in Razorpay's secure window, never in this app or sent to our API. Real availability of each option depends on the Razorpay account configuration.

## API contract the backend must provide (base `VITE_API_URL`, cookies included)
Money = INR rupees as numbers (except Razorpay `amount` in paise). Errors: `{ "error": { "code", "message" } }`; 401 sends the user to `/login`.

| Method | Path | Body → Response |
|---|---|---|
| GET | /cart | → Cart |
| PATCH / DELETE | /cart/items/:itemId | `{quantity}` → Cart |
| POST / DELETE | /cart/coupon | `{code}` → Cart |
| POST | /checkout/summary | `{postalCode,state,shippingMethodId?}` → CheckoutSummary (shipping options, shipping, GST, totals, `serviceable`) |
| POST | /checkout/orders | `{email,shippingAddress,billingAddress,shippingMethodId}` + `Idempotency-Key` → Order (PENDING) |
| POST | /payments/razorpay/orders | `{orderId}` → `{keyId,razorpayOrderId,amount(paise),currency}` |
| POST | /payments/razorpay/verify | `{orderId,razorpay_payment_id,razorpay_order_id,razorpay_signature}` → Order (server verifies signature) |
| POST | /payments/razorpay/failure | `{orderId,reason}` → 204 |
| POST | /payments/cod | `{orderId}` → Order (paymentMethod CASH_ON_DELIVERY, paymentStatus PENDING) |
| GET | /orders/:id | → Order |
| GET | /wishlist | → WishlistItem[] |
| POST | /wishlist/items | `{productId,variantId?}` → WishlistItem |
| DELETE | /wishlist/items/:id | → 204 |
| POST | /wishlist/items/:id/move-to-cart | → 204 |

Types are in `src/types` and follow the unified Prisma schema field names (`grandTotal`, `discountTotal`, `PaymentStatus`, `PaymentMethod`…). The cart should be converted when payment is verified or COD is confirmed.

## Reusing in the full app
`WishlistButton` (`features/account/components`) is a ready heart toggle for product cards. Route paths live in `src/app/config/routes.ts`.
