import { Heart, Lock, ShoppingBag } from "lucide-react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { routes } from "@/app/config/routes";
import { useCart } from "@/features/cart/hooks/useCart";
import { cn } from "@/utils/cn";

const navLink = ({ isActive }: { isActive: boolean }) =>
  cn("relative flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-colors", isActive ? "bg-brand-50 text-brand-700" : "text-ink-soft hover:bg-ink/5 hover:text-ink");

export const Header = () => {
  const { data } = useCart();
  const { pathname } = useLocation();
  const count = data?.items.reduce((n, i) => n + i.quantity, 0) ?? 0;
  const inCheckout = pathname.startsWith(routes.checkout) || pathname.startsWith(routes.payment);
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/85 backdrop-blur-md">
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to={routes.catalogue} className="flex items-center gap-2.5 font-display text-xl font-semibold tracking-tight">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-ink text-sm font-bold text-white">Z</span>Zecser
        </Link>
        <div className="flex items-center gap-1">
          <NavLink to={routes.catalogue} end className={navLink}>Home</NavLink>
          <NavLink to={routes.products} className={navLink}>Products</NavLink>
          <NavLink to={routes.manageProducts} className={navLink}>Manage</NavLink>
        </div>
        {inCheckout ? (
          <p className="flex items-center gap-1.5 text-sm font-semibold text-success-700"><Lock className="h-4 w-4" />Secure checkout</p>
        ) : (
          <div className="flex items-center gap-1">
            <NavLink to={routes.wishlist} className={navLink}><Heart className="h-[18px] w-[18px]" /><span className="hidden sm:inline">Wishlist</span></NavLink>
            <NavLink to={routes.cart} className={navLink}>
              <ShoppingBag className="h-[18px] w-[18px]" /><span className="hidden sm:inline">Cart</span>
              {count > 0 && <span aria-label={`${count} items in cart`} className="grid h-5 min-w-5 place-items-center rounded-full bg-brand-600 px-1 text-[11px] font-bold text-white">{count}</span>}
            </NavLink>
          </div>
        )}
      </nav>
    </header>
  );
};

