import { Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { routes } from "@/app/config/routes";
import { CheckoutSteps } from "./CheckoutSteps";
import { Footer } from "./Footer";
import { Header } from "./Header";

const stepFor = (path: string) =>
  path.startsWith("/order-confirmation") ? 3 : path.startsWith(routes.payment) ? 2 : path.startsWith(routes.checkout) ? 1 : path.startsWith(routes.cart) ? 0 : -1;

export const Layout = () => {
  const { pathname } = useLocation();
  const step = stepFor(pathname);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [pathname]);
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow-pop">Skip to content</a>
      <Header />
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {step >= 0 && <CheckoutSteps current={step} />}
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

