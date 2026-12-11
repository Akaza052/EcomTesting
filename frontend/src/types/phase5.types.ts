export type CouponDiscountType = "Percentage" | "Fixed Amount";
export type CouponStatus = "Active" | "Scheduled" | "Expired" | "Inactive";

export interface Coupon {
  id: string;
  code: string;
  description: string;
  discountType: CouponDiscountType;
  discountValue: number;
  minOrderAmount: number;
  maxDiscount: number | null;
  usageLimit: number | null;
  usedCount: number;
  startDate: string;
  expiryDate: string;
  status: CouponStatus;
  applicableCategoryIds: string[];
  applicableProductIds: string[];
  createdAt: string;
  updatedAt: string;
}

export type CouponInput = Omit<Coupon, "id" | "usedCount" | "createdAt" | "updatedAt">;

export type ReportTabId =
  | "sales"
  | "revenue"
  | "orders"
  | "products"
  | "inventory"
  | "customers";

export type ReportExportFormat = "CSV" | "JSON" | "PDF Summary";

export type CmsPublishStatus = "Published" | "Draft";

export interface CmsPage {
  id: string;
  title: string;
  slug: string;
  content: string;
  metaDescription: string;
  status: CmsPublishStatus;
  updatedBy: string;
  updatedAt: string;
}

export type CmsPageInput = Omit<CmsPage, "id" | "updatedBy" | "updatedAt">;

export interface CmsBanner {
  id: string;
  title: string;
  subtitle: string;
  placement: "Homepage Hero" | "Promo Strip" | "Category Top";
  ctaText: string;
  ctaUrl: string;
  image: string;
  active: boolean;
  updatedAt: string;
}

export type CmsBannerInput = Omit<CmsBanner, "id" | "updatedAt">;

export interface CmsFaq {
  id: string;
  question: string;
  answer: string;
  category: string;
  sortOrder: number;
  status: CmsPublishStatus;
  updatedAt: string;
}

export type CmsFaqInput = Omit<CmsFaq, "id" | "updatedAt">;

export interface CmsBlogCategory {
  id: string;
  name: string;
  slug: string;
}

export interface CmsBlogPost {
  id: string;
  title: string;
  slug: string;
  categoryId: string;
  excerpt: string;
  content: string;
  status: CmsPublishStatus;
  author: string;
  updatedAt: string;
}

export type CmsBlogPostInput = Omit<CmsBlogPost, "id" | "author" | "updatedAt">;

export interface GeneralSettings {
  platformName: string;
  defaultCurrency: string;
  timezone: string;
  lowStockAlertThreshold: number;
  maintenanceMode: boolean;
}

export interface StoreInfoSettings {
  storeName: string;
  legalEntity: string;
  supportEmail: string;
  supportPhone: string;
  gstin: string;
  address: string;
}

export interface NotificationSettings {
  newOrderAlerts: boolean;
  lowStockAlerts: boolean;
  dailyRevenueDigest: boolean;
  securityAuditAlerts: boolean;
}

export interface SecuritySettings {
  enforceMfa: boolean;
  sessionTimeoutMinutes: number;
  passwordMinLength: number;
  ipAllowlistEnabled: boolean;
}

export type PermissionAction = "view" | "create" | "edit" | "delete";

export type AdminModuleKey =
  | "dashboard"
  | "products"
  | "categories"
  | "orders"
  | "customers"
  | "inventory"
  | "coupons"
  | "reports"
  | "cms"
  | "settings"
  | "usersPermissions"
  | "activityLogs";

export type RolePermissionsMap = Record<AdminModuleKey, PermissionAction[]>;

export interface AdminRoleDefinition {
  id: string;
  name: string;
  description: string;
  isSystem: boolean;
  permissions: RolePermissionsMap;
  updatedAt: string;
}

export type AdminAccountStatus = "Active" | "Suspended";

export interface ManagedAdminUser {
  id: string;
  name: string;
  email: string;
  roleId: string;
  department: string;
  status: AdminAccountStatus;
  lastLoginAt: string;
  createdAt: string;
}

export type ManagedAdminUserInput = Omit<
  ManagedAdminUser,
  "id" | "lastLoginAt" | "createdAt"
>;

export type ActivitySeverity = "Info" | "Warning" | "Critical";

export interface AdminActivityLog {
  id: string;
  actorName: string;
  actorEmail: string;
  roleName: string;
  module: string;
  action: string;
  target: string;
  severity: ActivitySeverity;
  ipAddress: string;
  timestamp: string;
}

