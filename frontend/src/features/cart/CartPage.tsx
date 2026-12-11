import { ArrowLeft, ArrowRight, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "@/components/feedback/Toaster";
import { routes } from "@/app/config/routes";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { PageSkeleton } from "@/components/feedback/Skeleton";
import { Button } from "@/components/ui/Button";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useSaveForLater } from "@/features/account/hooks/useWishlist";
import { CartItemRow } from "./components/CartItemRow";
import { CouponForm } from "./components/CouponForm";
import { FreeShippingProgress } from "./components/FreeShippingProgress";
import { OrderSummary } from "./components/OrderSummary";
import { useCart, useRemoveItem, useUpdateQuantity } from "./hooks/useCart";

export function CartPage() {
  useDocumentTitle("Shopping cart");
  const { data: cart, error, refetch } = useCart();
  const update = useUpdateQuantity();
  const remove = useRemoveItem();
  const save = useSaveForLater();
  const busy = update.isPending || remove.isPending || save.isPending;

  if (error) return <ErrorState error={error} onRetry={() => refetch()} title="We couldn't load your cart" />;
  if (!cart) return <PageSkeleton />;
  if (!cart.items.length) {
    return (
      <EmptyState icon={ShoppingBag} title="Your cart is empty" text="Items you add will wait here until you're ready to check out."
        action={<div className="flex flex-wrap justify-center gap-2"><Button asChild><Link to={routes.catalogue}>Start shopping</Link></Button><Button asChild variant="outline"><Link to={routes.wishlist}>View wishlist</Link></Button></div>} />
    );
  }
  const count = cart.items.reduce((n, i) => n + i.quantity, 0);
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_390px]">
      <section className="space-y-5">
        <header className="flex items-end justify-between gap-4">
          <h1 className="text-3xl font-semibold sm:text-4xl">Shopping cart</h1>
          <Button asChild variant="ghost" size="sm"><Link to={routes.catalogue}><ArrowLeft className="h-4 w-4" />Continue shopping</Link></Button>
        </header>
        {!!cart.freeShippingThreshold && <FreeShippingProgress subtotal={cart.subtotal - cart.discountTotal} threshold={cart.freeShippingThreshold} />}
        <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white shadow-card">
          {cart.items.map(item => (
            <CartItemRow
              key={item.id} item={item} busy={busy}
              onQuantity={q => (q < 1 ? remove.mutate(item.id) : update.mutate({ id: item.id, quantity: q }))}
              onRemove={() => remove.mutate(item.id)}
              onSave={() => save.mutate({ cartItemId: item.id, productId: item.productId, variantId: item.variantId }, { onSuccess: () => toast.success("Saved to wishlist") })}
            />
          ))}
        </div>
        <CouponForm appliedCode={cart.couponCode} saved={cart.discountTotal} />
      </section>
      <OrderSummary
        itemCount={count}
        totals={{ subtotal: cart.subtotal, discountTotal: cart.discountTotal, shippingTotal: null, taxTotal: null, grandTotal: cart.subtotal - cart.discountTotal, couponCode: cart.couponCode }}
        footer={<>
          <Button asChild size="lg" className="w-full"><Link to={routes.checkout}>Proceed to checkout<ArrowRight className="h-4 w-4" /></Link></Button>
          <p className="text-center text-xs text-ink-faint">Shipping and GST are added at checkout.</p>
        </>}
      />
    </div>
  );
}

