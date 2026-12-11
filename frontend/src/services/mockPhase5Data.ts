import { PRESET_PRODUCT_IMAGES } from "@/services/mockCatalogueData";
import type {
  AdminActivityLog,
  AdminModuleKey,
  AdminRoleDefinition,
  CmsBanner,
  CmsBlogCategory,
  CmsBlogPost,
  CmsFaq,
  CmsPage,
  Coupon,
  GeneralSettings,
  ManagedAdminUser,
  NotificationSettings,
  PermissionAction,
  SecuritySettings,
  StoreInfoSettings,
} from "@/types/phase5.types";

export const INITIAL_COUPONS: Coupon[] = [
  {
    id: "cpn_1",
    code: "FESTIVE15",
    description: "15% off storefront-wide seasonal sale (max ₹1,500)",
    discountType: "Percentage",
    discountValue: 15,
    minOrderAmount: 1999,
    maxDiscount: 1500,
    usageLimit: 500,
    usedCount: 214,
    startDate: "2026-12-01",
    expiryDate: "2026-12-31",
    status: "Active",
    applicableCategoryIds: [],
    applicableProductIds: [],
    createdAt: "2026-11-28",
    updatedAt: "2026-12-08",
  },
  {
    id: "cpn_2",
    code: "AUDIO500",
    description: "Flat ₹500 off on Audio & Headphones",
    discountType: "Fixed Amount",
    discountValue: 500,
    minOrderAmount: 2999,
    maxDiscount: null,
    usageLimit: 200,
    usedCount: 86,
    startDate: "2026-12-05",
    expiryDate: "2026-12-25",
    status: "Active",
    applicableCategoryIds: ["cat_audio"],
    applicableProductIds: ["prod_1"],
    createdAt: "2026-12-01",
    updatedAt: "2026-12-06",
  },
  {
    id: "cpn_3",
    code: "NEWYEAR20",
    description: "20% New Year preview for VIP & Fashion collections",
    discountType: "Percentage",
    discountValue: 20,
    minOrderAmount: 2500,
    maxDiscount: 2000,
    usageLimit: 1000,
    usedCount: 0,
    startDate: "2027-01-01",
    expiryDate: "2027-01-15",
    status: "Scheduled",
    applicableCategoryIds: ["cat_fashion", "cat_menswear"],
    applicableProductIds: [],
    createdAt: "2026-12-05",
    updatedAt: "2026-12-07",
  },
  {
    id: "cpn_4",
    code: "BREW100",
    description: "₹100 off Artisan Arabica & Pour-Over Sets",
    discountType: "Fixed Amount",
    discountValue: 100,
    minOrderAmount: 999,
    maxDiscount: null,
    usageLimit: 150,
    usedCount: 150,
    startDate: "2026-11-01",
    expiryDate: "2026-11-30",
    status: "Expired",
    applicableCategoryIds: ["cat_grocery", "cat_home"],
    applicableProductIds: ["prod_3", "prod_4"],
    createdAt: "2026-10-28",
    updatedAt: "2026-11-30",
  },
];

export const INITIAL_CMS_PAGES: CmsPage[] = [
  {
    id: "pg_1",
    title: "About ZECser Commerce",
    slug: "about-us",
    metaDescription:
      "Learn about ZECser Commerce, our curated brands, and nationwide fulfillment network.",
    content:
      "# About ZECser Commerce\n\nWe connect modern shoppers and B2B buyers with curated electronics, contemporary apparel, homeware, and specialty pantry essentials.\n\n## Our Fulfillment Promise\n- Same-day dispatch from 4 regional hubs\n- Verified warranty & hassle-free 14-day returns",
    status: "Published",
    updatedBy: "Aarav Menon",
    updatedAt: "2026-12-04",
  },
  {
    id: "pg_2",
    title: "Shipping & Delivery Policy",
    slug: "shipping-policy",
    metaDescription:
      "Delivery timelines, express shipping eligibility, and tracking instructions.",
    content:
      "# Shipping & Delivery\n\nOrders placed before 2:00 PM IST ship the same business day.\n\n- Standard Ground: 3–5 business days\n- Express Air: 1–2 business days (Free for VIP accounts)",
    status: "Published",
    updatedBy: "Priya Nair",
    updatedAt: "2026-12-02",
  },
  {
    id: "pg_3",
    title: "Winter Editorial Lookbook",
    slug: "winter-lookbook-2026",
    metaDescription:
      "Preview of upcoming merino knitwear and workspace setups for Winter 2026.",
    content:
      "# Winter 2026 Lookbook\n\nDraft editorial copy featuring our merino knitwear and ergonomic home-office essentials.",
    status: "Draft",
    updatedBy: "Aarav Menon",
    updatedAt: "2026-12-08",
  },
];

export const INITIAL_CMS_BANNERS: CmsBanner[] = [
  {
    id: "bnr_1",
    title: "Year-End Tech & Audio Event",
    subtitle: "Up to 20% off AeroPulse ANC & workspace accessories",
    placement: "Homepage Hero",
    ctaText: "Shop Electronics",
    ctaUrl: "/shop/electronics",
    image: PRESET_PRODUCT_IMAGES[0].url,
    active: true,
    updatedAt: "2026-12-07",
  },
  {
    id: "bnr_2",
    title: "Use code FESTIVE15 at checkout",
    subtitle: "Extra 15% savings on orders above ₹1,999",
    placement: "Promo Strip",
    ctaText: "View Offers",
    ctaUrl: "/offers",
    image: PRESET_PRODUCT_IMAGES[1].url,
    active: true,
    updatedAt: "2026-12-05",
  },
  {
    id: "bnr_3",
    title: "Fresh Chikmagalur Roast Drop",
    subtitle: "Small-batch AA Arabica roasted weekly",
    placement: "Category Top",
    ctaText: "Explore Coffee",
    ctaUrl: "/shop/grocery",
    image: PRESET_PRODUCT_IMAGES[3].url,
    active: false,
    updatedAt: "2026-12-01",
  },
];

export const INITIAL_CMS_FAQS: CmsFaq[] = [
  {
    id: "faq_1",
    question: "How long does express delivery take?",
    answer:
      "Express Air orders arrive within 1–2 business days across metro cities and 2–3 business days in tier-2 hubs.",
    category: "Shipping",
    sortOrder: 1,
    status: "Published",
    updatedAt: "2026-12-03",
  },
  {
    id: "faq_2",
    question: "What is your return and exchange window?",
    answer:
      "Eligible items can be returned or exchanged within 14 days of delivery in unused condition with original tags.",
    category: "Returns",
    sortOrder: 2,
    status: "Published",
    updatedAt: "2026-12-02",
  },
  {
    id: "faq_3",
    question: "How do B2B accounts request GST invoices?",
    answer:
      "Add your verified GSTIN in account settings before checkout to receive itemized GST tax invoices automatically.",
    category: "Billing & Tax",
    sortOrder: 3,
    status: "Draft",
    updatedAt: "2026-12-06",
  },
];

export const INITIAL_BLOG_CATEGORIES: CmsBlogCategory[] = [
  { id: "bcat_1", name: "Buying Guides", slug: "buying-guides" },
  { id: "bcat_2", name: "Coffee & Living", slug: "coffee-living" },
  { id: "bcat_3", name: "Product Updates", slug: "product-updates" },
];

export const INITIAL_BLOG_POSTS: CmsBlogPost[] = [
  {
    id: "blog_1",
    title: "Setting Up an Ergonomic Desk for Deep Work",
    slug: "ergonomic-desk-deep-work",
    categoryId: "bcat_1",
    excerpt:
      "How laptop elevation, ANC audio, and single-cable USB-C docks reduce daily fatigue.",
    content:
      "An ergonomic workspace starts with eye-level screen placement using a ventilated aluminum stand and clutter-free USB-C connectivity...",
    status: "Published",
    author: "Aarav Menon",
    updatedAt: "2026-12-05",
  },
  {
    id: "blog_2",
    title: "Pour-Over Brewing Ratios for Single-Origin Arabica",
    slug: "pour-over-brewing-ratios",
    categoryId: "bcat_2",
    excerpt:
      "Dial in water temperature, grind size, and bloom timing with ceramic drippers.",
    content:
      "Start with a 1:16 coffee-to-water ratio and 93°C filtered water for balanced sweetness and clean body...",
    status: "Draft",
    author: "Priya Nair",
    updatedAt: "2026-12-08",
  },
];

export const INITIAL_GENERAL_SETTINGS: GeneralSettings = {
  platformName: "ZECser Commerce",
  defaultCurrency: "INR",
  timezone: "Asia/Kolkata",
  lowStockAlertThreshold: 10,
  maintenanceMode: false,
};

export const INITIAL_STORE_INFO: StoreInfoSettings = {
  storeName: "ZECser Flagship Store",
  legalEntity: "Zecser Business LLP",
  supportEmail: "support@zecser.com",
  supportPhone: "+91 80 4123 9000",
  gstin: "29AAACZ1234F1Z5",
  address: "Level 7, Indiranagar Tech Park, 100 Feet Road, Bengaluru 560038",
};

export const INITIAL_NOTIFICATION_SETTINGS: NotificationSettings = {
  newOrderAlerts: true,
  lowStockAlerts: true,
  dailyRevenueDigest: true,
  securityAuditAlerts: true,
};

export const INITIAL_SECURITY_SETTINGS: SecuritySettings = {
  enforceMfa: true,
  sessionTimeoutMinutes: 60,
  passwordMinLength: 10,
  ipAllowlistEnabled: false,
};

export const ADMIN_MODULES_META: Array<{
  key: AdminModuleKey;
  label: string;
}> = [
  { key: "dashboard", label: "Dashboard" },
  { key: "products", label: "Products" },
  { key: "categories", label: "Categories" },
  { key: "orders", label: "Orders" },
  { key: "customers", label: "Customers" },
  { key: "inventory", label: "Inventory" },
  { key: "coupons", label: "Coupons" },
  { key: "reports", label: "Reports & Analytics" },
  { key: "cms", label: "CMS" },
  { key: "settings", label: "Settings" },
  { key: "usersPermissions", label: "Users & Permissions" },
  { key: "activityLogs", label: "Activity Logs" },
];

export const ALL_PERMISSION_ACTIONS: PermissionAction[] = [
  "view",
  "create",
  "edit",
  "delete",
];

function buildFullPermissions(): Record<AdminModuleKey, PermissionAction[]> {
  return {
    dashboard: ["view"],
    products: ["view", "create", "edit", "delete"],
    categories: ["view", "create", "edit", "delete"],
    orders: ["view", "create", "edit", "delete"],
    customers: ["view", "create", "edit", "delete"],
    inventory: ["view", "create", "edit", "delete"],
    coupons: ["view", "create", "edit", "delete"],
    reports: ["view", "create"],
    cms: ["view", "create", "edit", "delete"],
    settings: ["view", "edit"],
    usersPermissions: ["view", "create", "edit", "delete"],
    activityLogs: ["view"],
  };
}

export const INITIAL_ROLES: AdminRoleDefinition[] = [
  {
    id: "role_super_admin",
    name: "Super Admin",
    description: "Unrestricted administrative access across all modules and security policies.",
    isSystem: true,
    permissions: buildFullPermissions(),
    updatedAt: "2026-11-01",
  },
  {
    id: "role_ops_manager",
    name: "Operations Manager",
    description: "Manages orders, inventory adjustments, customers, and catalogue updates.",
    isSystem: false,
    permissions: {
      dashboard: ["view"],
      products: ["view", "create", "edit"],
      categories: ["view", "edit"],
      orders: ["view", "edit"],
      customers: ["view", "edit"],
      inventory: ["view", "create", "edit"],
      coupons: ["view", "create", "edit"],
      reports: ["view"],
      cms: ["view"],
      settings: ["view"],
      usersPermissions: [],
      activityLogs: ["view"],
    },
    updatedAt: "2026-12-01",
  },
  {
    id: "role_content_editor",
    name: "Content & Marketing Editor",
    description: "Manages CMS pages, banners, FAQs, blog posts, and promotional coupons.",
    isSystem: false,
    permissions: {
      dashboard: ["view"],
      products: ["view"],
      categories: ["view"],
      orders: [],
      customers: ["view"],
      inventory: [],
      coupons: ["view", "create", "edit"],
      reports: ["view"],
      cms: ["view", "create", "edit", "delete"],
      settings: [],
      usersPermissions: [],
      activityLogs: [],
    },
    updatedAt: "2026-12-03",
  },
];

export const INITIAL_MANAGED_ADMINS: ManagedAdminUser[] = [
  {
    id: "adm_01",
    name: "Aarav Menon",
    email: "admin@zecser.com",
    roleId: "role_super_admin",
    department: "Platform Administration",
    status: "Active",
    lastLoginAt: "2026-12-09 09:42",
    createdAt: "2026-06-01",
  },
  {
    id: "adm_02",
    name: "Priya Nair",
    email: "operations@zecser.com",
    roleId: "role_ops_manager",
    department: "Commerce Operations",
    status: "Active",
    lastLoginAt: "2026-12-08 18:15",
    createdAt: "2026-07-12",
  },
  {
    id: "adm_03",
    name: "Riya Sen",
    email: "riya.sen@zecser.com",
    roleId: "role_content_editor",
    department: "Brand & Content",
    status: "Active",
    lastLoginAt: "2026-12-07 14:30",
    createdAt: "2026-09-18",
  },
  {
    id: "adm_04",
    name: "Karthik Rao",
    email: "karthik.rao@zecser.com",
    roleId: "role_ops_manager",
    department: "Warehouse Ops",
    status: "Suspended",
    lastLoginAt: "2026-11-19 11:04",
    createdAt: "2026-08-05",
  },
];

export const INITIAL_ACTIVITY_LOGS: AdminActivityLog[] = [
  {
    id: "log_1",
    actorName: "Aarav Menon",
    actorEmail: "admin@zecser.com",
    roleName: "Super Admin",
    module: "Coupons",
    action: "Published coupon FESTIVE15 (15% off)",
    target: "FESTIVE15",
    severity: "Info",
    ipAddress: "103.24.112.18",
    timestamp: "2026-12-09 09:55",
  },
  {
    id: "log_2",
    actorName: "Priya Nair",
    actorEmail: "operations@zecser.com",
    roleName: "Operations Manager",
    module: "Inventory",
    action: "Adjusted stock for AeroPulse ANC Headphones (-12 units)",
    target: "AUD-1042",
    severity: "Warning",
    ipAddress: "103.24.112.42",
    timestamp: "2026-12-08 16:40",
  },
  {
    id: "log_3",
    actorName: "Aarav Menon",
    actorEmail: "admin@zecser.com",
    roleName: "Super Admin",
    module: "Settings",
    action: "Enabled mandatory MFA for all administrator accounts",
    target: "Security Policy",
    severity: "Critical",
    ipAddress: "103.24.112.18",
    timestamp: "2026-12-08 11:20",
  },
  {
    id: "log_4",
    actorName: "Riya Sen",
    actorEmail: "riya.sen@zecser.com",
    roleName: "Content & Marketing Editor",
    module: "CMS",
    action: "Updated Homepage Hero banner CTA to Shop Electronics",
    target: "Year-End Tech & Audio Event",
    severity: "Info",
    ipAddress: "49.36.88.91",
    timestamp: "2026-12-07 15:08",
  },
  {
    id: "log_5",
    actorName: "Aarav Menon",
    actorEmail: "admin@zecser.com",
    roleName: "Super Admin",
    module: "Users & Permissions",
    action: "Suspended administrator account karthik.rao@zecser.com",
    target: "Karthik Rao",
    severity: "Critical",
    ipAddress: "103.24.112.18",
    timestamp: "2026-12-06 17:45",
  },
];

