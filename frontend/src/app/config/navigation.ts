import {
  Activity,
  BarChart3,
  Boxes,
  FileText,
  FolderTree,
  LayoutDashboard,
  Package,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Tags,
  TicketPercent,
  Upload,
  Users,
} from "lucide-react";
import type { AdminNavGroup, AdminNavItem } from "@/types/navigation.types";

export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  { id: "overview", label: "Overview" },
  { id: "catalogue", label: "Catalogue" },
  { id: "operations", label: "Orders & Inventory" },
  { id: "marketing", label: "Marketing & Insights" },
  { id: "administration", label: "Administration" },
];

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    path: "/admin/dashboard",
    icon: LayoutDashboard,
    group: "overview",
    description: "Executive overview, store health, and quick navigation across modules.",
  },
  {
    id: "products",
    label: "Products",
    path: "/admin/products",
    icon: Package,
    group: "catalogue",
    description: "Manage SKU catalogue, variants, pricing, media, and product status.",
  },
  {
    id: "categories",
    label: "Categories",
    path: "/admin/categories",
    icon: FolderTree,
    group: "catalogue",
    description: "Organize category hierarchies, attributes, and storefront collections.",
  },
  {
    id: "brands",
    label: "Brands",
    path: "/admin/brands",
    icon: Tags,
    group: "catalogue",
    description: "Manage the brands available across the product catalogue.",
  },
  {
    id: "bulk-upload",
    label: "Bulk Upload",
    path: "/admin/bulk-upload",
    icon: Upload,
    group: "catalogue",
    description: "Validate and import products from spreadsheet files.",
  },
  {
    id: "orders",
    label: "Orders",
    path: "/admin/orders",
    icon: ShoppingCart,
    group: "operations",
    description: "Process customer orders, fulfillment, cancellations, returns, and refunds.",
  },
  {
    id: "customers",
    label: "Customers",
    path: "/admin/customers",
    icon: Users,
    group: "operations",
    description: "View customer profiles, segments, purchase history, and consent settings.",
  },
  {
    id: "inventory",
    label: "Inventory",
    path: "/admin/inventory",
    icon: Boxes,
    group: "operations",
    description: "Track warehouse stock levels, reorder alerts, suppliers, and movements.",
  },
  {
    id: "coupons",
    label: "Coupons",
    path: "/admin/coupons",
    icon: TicketPercent,
    group: "marketing",
    description: "Configure promotional codes, discount rules, offers, and validity windows.",
  },
  {
    id: "reports",
    label: "Reports & Analytics",
    path: "/admin/reports",
    icon: BarChart3,
    group: "marketing",
    description: "Analyze revenue trends, conversion funnels, and AI-assisted insights.",
  },
  {
    id: "cms",
    label: "CMS",
    path: "/admin/cms",
    icon: FileText,
    group: "marketing",
    description: "Manage storefront banners, blogs, FAQs, landing pages, and templates.",
  },
  {
    id: "settings",
    label: "Settings",
    path: "/admin/settings",
    icon: Settings,
    group: "administration",
    description: "Configure tax rules, shipping zones, payment gateways, and store modes.",
  },
  {
    id: "users-permissions",
    label: "Admin Users & Permissions",
    path: "/admin/users-permissions",
    icon: ShieldCheck,
    group: "administration",
    description: "Manage administrator accounts, RBAC roles, and granular access policies.",
  },
  {
    id: "activity-logs",
    label: "Activity Logs",
    path: "/admin/activity-logs",
    icon: Activity,
    group: "administration",
    description: "Inspect immutable audit trails of administrative actions and system events.",
  },
];

export function findNavItemByPath(pathname: string): AdminNavItem | undefined {
  return ADMIN_NAV_ITEMS.find(
    (item) => pathname === item.path || pathname.startsWith(`${item.path}/`),
  );
}

