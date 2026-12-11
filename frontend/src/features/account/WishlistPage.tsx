import { Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { routes } from "@/app/config/routes";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { Skeleton } from "@/components/feedback/Skeleton";
import { Button } from "@/components/ui/Button";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { WishlistCard } from "./components/WishlistCard";
import { useMoveToCart, useRemoveFromWishlist, useWishlist } from "./hooks/useWishlist";

export function WishlistPage() {
  useDocumentTitle("Wishlist");
  const { data, error, refetch } = useWishlist();
  const remove = useRemoveFromWishlist();
  const move = useMoveToCart();

  if (error) return <ErrorState error={error} onRetry={() => refetch()} title="We couldn't load your wishlist" />;
  if (!data) {
    return (
      <div aria-busy="true" aria-label="Loading">
        <Skeleton className="mb-6 h-10 w-48" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map(n => <Skeleton key={n} className="h-80" />)}</div>
      </div>
    );
  }
  if (!data.length) {
    return <EmptyState icon={Heart} title="Your wishlist is empty" text="Tap the heart on any product to save it here for later."
      action={<Button asChild><Link to={routes.catalogue}>Browse products</Link></Button>} />;
  }
  return (
    <div className="space-y-6">
      <header className="flex items-end justify-between gap-4">
        <h1 className="text-3xl font-semibold sm:text-4xl">Wishlist <span className="ml-1 font-sans text-lg font-medium text-ink-faint">{data.length} {data.length === 1 ? "item" : "items"}</span></h1>
        <Button asChild variant="ghost" size="sm"><Link to={routes.cart}>Go to cart</Link></Button>
      </header>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {data.map(item => (
          <WishlistCard key={item.id} item={item} busy={remove.isPending || move.isPending} onMove={() => move.mutate(item.id)} onRemove={() => remove.mutate(item.id)} />
        ))}
      </div>
    </div>
  );
}

