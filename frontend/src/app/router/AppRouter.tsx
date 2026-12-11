import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { StorefrontLayout } from "@/App";
import { ProtectedAdminRoute } from "@/app/router/ProtectedAdminRoute";
import { PublicOnlyRoute } from "@/app/router/PublicOnlyRoute";
import { routes } from "@/app/config/routes";
import BrandManagement from "@/components/brands/BrandManagement";
import { CartPage } from "@/features/cart/CartPage";
import { CustomerAuthPage } from "@/features/account/CustomerAuthPage";
import { CheckoutPage } from "@/features/checkout/CheckoutPage";
import { OrderConfirmationPage } from "@/features/checkout/OrderConfirmationPage";
import { PaymentPage } from "@/features/checkout/PaymentPage";
import { WishlistPage } from "@/features/account/WishlistPage";
import HomePage from "@/features/catalogue/pages/HomePage";
import ProductsPage from "@/features/catalogue/pages/ProductsPage";
import ProductDetailsPage from "@/features/product-details/pages/ProductDetailsPage";
import { AdminLayout } from "@/portals/admin/layout/AdminLayout";
import { AdminActivityLogsPage } from "@/portals/admin/pages/AdminActivityLogsPage";
import { AdminCategoriesPage } from "@/portals/admin/pages/AdminCategoriesPage";
import { AdminCmsPage } from "@/portals/admin/pages/AdminCmsPage";
import { AdminCouponsPage } from "@/portals/admin/pages/AdminCouponsPage";
import { AdminCustomerDetailsPage } from "@/portals/admin/pages/AdminCustomerDetailsPage";
import { AdminCustomersPage } from "@/portals/admin/pages/AdminCustomersPage";
import { AdminDashboardPage } from "@/portals/admin/pages/AdminDashboardPage";
import { AdminInventoryPage } from "@/portals/admin/pages/AdminInventoryPage";
import { AdminLoginPage } from "@/portals/admin/pages/AdminLoginPage";
import { AdminNotFoundPage } from "@/portals/admin/pages/AdminNotFoundPage";
import { AdminOrderDetailsPage } from "@/portals/admin/pages/AdminOrderDetailsPage";
import { AdminOrdersPage } from "@/portals/admin/pages/AdminOrdersPage";
import { AdminProductCreatePage } from "@/portals/admin/pages/AdminProductCreatePage";
import { AdminProductDetailsPage } from "@/portals/admin/pages/AdminProductDetailsPage";
import { AdminProductEditPage } from "@/portals/admin/pages/AdminProductEditPage";
import { AdminProductsPage } from "@/portals/admin/pages/AdminProductsPage";
import { AdminReportsPage } from "@/portals/admin/pages/AdminReportsPage";
import { AdminSettingsPage } from "@/portals/admin/pages/AdminSettingsPage";
import { AdminUsersPermissionsPage } from "@/portals/admin/pages/AdminUsersPermissionsPage";

const BulkProductUpload = lazy(
  () => import("@/components/bulk-upload/BulkProductUpload"),
);

export function AppRoutes() {
  return (
    <Routes>
      {/* Storefront */}
      <Route element={<StorefrontLayout />}>
        <Route index element={<HomePage />} />
        <Route path={routes.products.slice(1)} element={<ProductsPage />} />
        <Route
          path={routes.productDetails.slice(1)}
          element={<ProductDetailsPage />}
        />
        <Route path={routes.cart.slice(1)} element={<CartPage />} />
        <Route path={routes.checkout.slice(1)} element={<CheckoutPage />} />
        <Route path={routes.payment.slice(1)} element={<PaymentPage />} />
        <Route
          path={routes.orderConfirmation(":orderId").slice(1)}
          element={<OrderConfirmationPage />}
        />
        <Route path={routes.wishlist.slice(1)} element={<WishlistPage />} />
        <Route
          path={routes.login.slice(1)}
          element={<CustomerAuthPage mode="login" />}
        />
        <Route
          path={routes.register.slice(1)}
          element={<CustomerAuthPage mode="register" />}
        />
      </Route>

      {/* Public auth route */}
      <Route element={<PublicOnlyRoute />}>
        <Route path="/admin/login" element={<AdminLoginPage />} />
      </Route>

      {/* Protected admin portal */}
      <Route element={<ProtectedAdminRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboardPage />} />

          {/* Product & Category management */}
          <Route path="products" element={<AdminProductsPage />} />
          <Route path="products/new" element={<AdminProductCreatePage />} />
          <Route path="products/:id" element={<AdminProductDetailsPage />} />
          <Route path="products/:id/edit" element={<AdminProductEditPage />} />
          <Route path="categories" element={<AdminCategoriesPage />} />
          <Route path="brands" element={<BrandManagement />} />
          <Route
            path="bulk-upload"
            element={
              <Suspense
                fallback={
                  <div className="p-6 text-sm text-slate-500" role="status">
                    Loading bulk uploader...
                  </div>
                }
              >
                <BulkProductUpload />
              </Suspense>
            }
          />

          {/* Orders, Customers & Inventory */}
          <Route path="orders" element={<AdminOrdersPage />} />
          <Route path="orders/:id" element={<AdminOrderDetailsPage />} />
          <Route path="customers" element={<AdminCustomersPage />} />
          <Route path="customers/:id" element={<AdminCustomerDetailsPage />} />
          <Route path="inventory" element={<AdminInventoryPage />} />

          {/* Coupons, Reports, CMS, Settings, Users & Permissions, Activity Logs */}
          <Route path="coupons" element={<AdminCouponsPage />} />
          <Route path="reports" element={<AdminReportsPage />} />
          <Route path="cms" element={<AdminCmsPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
          <Route
            path="users-permissions"
            element={<AdminUsersPermissionsPage />}
          />
          <Route path="activity-logs" element={<AdminActivityLogsPage />} />
        </Route>
      </Route>

      {/* 404 fallback */}
      <Route path="*" element={<AdminNotFoundPage />} />
    </Routes>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

