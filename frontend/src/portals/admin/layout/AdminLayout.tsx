import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { findNavItemByPath } from "@/app/config/navigation";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { INITIAL_ADMIN_NOTIFICATIONS } from "@/services/mockAuthService";
import { useAuthStore } from "@/stores/authStore";
import type { BreadcrumbItem } from "@/types/navigation.types";

function buildBreadcrumbs(pathname: string): {
  pageTitle: string;
  items: BreadcrumbItem[];
} {
  const activeNav = findNavItemByPath(pathname);
  if (!activeNav) {
    return {
      pageTitle: "Admin Portal",
      items: [{ label: "Dashboard", path: "/admin/dashboard" }, { label: "Page" }],
    };
  }

  if (activeNav.id === "dashboard") {
    return {
      pageTitle: activeNav.label,
      items: [{ label: "Dashboard" }],
    };
  }

  if (activeNav.id === "products") {
    if (pathname === "/admin/products/new") {
      return {
        pageTitle: "Add Product",
        items: [
          { label: "Dashboard", path: "/admin/dashboard" },
          { label: "Products", path: "/admin/products" },
          { label: "Add Product" },
        ],
      };
    }
    if (/^\/admin\/products\/[^/]+\/edit$/.test(pathname)) {
      return {
        pageTitle: "Edit Product",
        items: [
          { label: "Dashboard", path: "/admin/dashboard" },
          { label: "Products", path: "/admin/products" },
          { label: "Edit Product" },
        ],
      };
    }
    if (/^\/admin\/products\/[^/]+$/.test(pathname)) {
      return {
        pageTitle: "Product Details",
        items: [
          { label: "Dashboard", path: "/admin/dashboard" },
          { label: "Products", path: "/admin/products" },
          { label: "Product Details" },
        ],
      };
    }
  }

  if (activeNav.id === "orders" && /^\/admin\/orders\/[^/]+$/.test(pathname)) {
    return {
      pageTitle: "Order Details",
      items: [
        { label: "Dashboard", path: "/admin/dashboard" },
        { label: "Orders", path: "/admin/orders" },
        { label: "Order Details" },
      ],
    };
  }

  if (
    activeNav.id === "customers" &&
    /^\/admin\/customers\/[^/]+$/.test(pathname)
  ) {
    return {
      pageTitle: "Customer Details",
      items: [
        { label: "Dashboard", path: "/admin/dashboard" },
        { label: "Customers", path: "/admin/customers" },
        { label: "Customer Details" },
      ],
    };
  }

  return {
    pageTitle: activeNav.label,
    items: [
      { label: "Dashboard", path: "/admin/dashboard" },
      { label: activeNav.label },
    ],
  };
}

export function AdminLayout() {
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState(INITIAL_ADMIN_NOTIFICATIONS);

  if (!user) return null;

  const { pageTitle, items: breadcrumbItems } = buildBreadcrumbs(
    location.pathname,
  );

  function handleMarkAllRead() {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          user={user}
          pageTitle={pageTitle}
          notifications={notifications}
          onMarkAllRead={handleMarkAllRead}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onLogout={logout}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl space-y-6">
            <Breadcrumbs items={breadcrumbItems} />
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

