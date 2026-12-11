import { z } from "zod";

export const couponFormSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(3, "Coupon code must be at least 3 characters")
      .max(24, "Coupon code cannot exceed 24 characters")
      .regex(
        /^[A-Za-z0-9_-]+$/,
        "Use only letters, numbers, hyphens, or underscores",
      ),
    description: z
      .string()
      .trim()
      .min(4, "Provide a short description for this coupon")
      .max(200),
    discountType: z.enum(["Percentage", "Fixed Amount"]),
    discountValue: z.coerce
      .number({ invalid_type_error: "Enter a valid discount value" })
      .positive("Discount value must be greater than 0"),
    minOrderAmount: z.coerce
      .number({ invalid_type_error: "Enter a valid minimum order amount" })
      .min(0, "Minimum order amount cannot be negative"),
    maxDiscount: z
      .number({ invalid_type_error: "Enter a valid max discount" })
      .min(0, "Maximum discount cannot be negative")
      .nullable(),
    usageLimit: z
      .number({ invalid_type_error: "Enter a valid usage limit" })
      .int("Usage limit must be a whole number")
      .min(1, "Usage limit must be at least 1")
      .nullable(),
    startDate: z.string().min(1, "Start date is required"),
    expiryDate: z.string().min(1, "Expiry date is required"),
    status: z.enum(["Active", "Scheduled", "Expired", "Inactive"]),
    applicableCategoryIds: z.array(z.string()),
    applicableProductIds: z.array(z.string()),
  })
  .superRefine((data, ctx) => {
    if (data.discountType === "Percentage" && data.discountValue > 100) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Percentage discount cannot exceed 100%",
        path: ["discountValue"],
      });
    }
    if (data.startDate && data.expiryDate && data.expiryDate < data.startDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Expiry date must be on or after start date",
        path: ["expiryDate"],
      });
    }
  });

export type CouponFormValues = z.infer<typeof couponFormSchema>;

export const cmsPageFormSchema = z.object({
  title: z.string().trim().min(2, "Page title is required").max(120),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required")
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens"),
  metaDescription: z.string().trim().max(200),
  content: z
    .string()
    .trim()
    .min(15, "Page content must be at least 15 characters"),
  status: z.enum(["Published", "Draft"]),
});

export type CmsPageFormValues = z.infer<typeof cmsPageFormSchema>;

export const cmsBannerFormSchema = z.object({
  title: z.string().trim().min(2, "Banner title is required").max(100),
  subtitle: z.string().trim().max(180),
  placement: z.enum(["Homepage Hero", "Promo Strip", "Category Top"]),
  ctaText: z.string().trim().min(1, "CTA label is required").max(40),
  ctaUrl: z.string().trim().min(1, "Target path/URL is required"),
  image: z.string().trim().min(1, "Banner image is required"),
  active: z.boolean(),
});

export type CmsBannerFormValues = z.infer<typeof cmsBannerFormSchema>;

export const cmsFaqFormSchema = z.object({
  question: z.string().trim().min(5, "Question is required").max(220),
  answer: z.string().trim().min(10, "Answer must be at least 10 characters").max(1000),
  category: z.string().trim().min(2, "Category is required").max(60),
  sortOrder: z.coerce.number().int().min(1, "Sort order must be >= 1"),
  status: z.enum(["Published", "Draft"]),
});

export type CmsFaqFormValues = z.infer<typeof cmsFaqFormSchema>;

export const cmsBlogFormSchema = z.object({
  title: z.string().trim().min(3, "Blog title is required").max(140),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens"),
  categoryId: z.string().min(1, "Select a blog category"),
  excerpt: z.string().trim().min(10, "Excerpt must be at least 10 characters").max(260),
  content: z.string().trim().min(20, "Content must be at least 20 characters"),
  status: z.enum(["Published", "Draft"]),
});

export type CmsBlogFormValues = z.infer<typeof cmsBlogFormSchema>;

export const generalSettingsSchema = z.object({
  platformName: z.string().trim().min(2, "Platform name is required"),
  defaultCurrency: z.string().trim().min(3, "Select currency"),
  timezone: z.string().trim().min(2, "Select timezone"),
  lowStockAlertThreshold: z.coerce
    .number()
    .int()
    .min(1, "Threshold must be at least 1"),
  maintenanceMode: z.boolean(),
});

export const storeInfoSchema = z.object({
  storeName: z.string().trim().min(2, "Store name is required"),
  legalEntity: z.string().trim().min(2, "Legal entity name is required"),
  supportEmail: z.string().trim().email("Enter a valid support email"),
  supportPhone: z.string().trim().min(7, "Enter a valid phone number"),
  gstin: z.string().trim().min(5, "Enter GSTIN / Tax ID"),
  address: z.string().trim().min(8, "Registered address is required"),
});

export const adminProfileSchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  department: z.string().trim().min(2, "Department is required"),
});

export const securitySettingsSchema = z.object({
  enforceMfa: z.boolean(),
  sessionTimeoutMinutes: z.coerce
    .number()
    .int()
    .min(5, "Minimum 5 minutes")
    .max(1440, "Maximum 1440 minutes"),
  passwordMinLength: z.coerce
    .number()
    .int()
    .min(8, "Minimum 8 characters")
    .max(64, "Maximum 64 characters"),
  ipAllowlistEnabled: z.boolean(),
});

export const managedAdminUserSchema = z.object({
  name: z.string().trim().min(2, "Full name is required"),
  email: z.string().trim().email("Enter a valid email address"),
  roleId: z.string().min(1, "Select a role"),
  department: z.string().trim().min(2, "Department is required"),
  status: z.enum(["Active", "Suspended"]),
});

export type ManagedAdminUserFormValues = z.infer<typeof managedAdminUserSchema>;

export const roleFormSchema = z.object({
  name: z.string().trim().min(2, "Role name is required").max(60),
  description: z.string().trim().min(4, "Provide a role description").max(200),
});

export type RoleFormValues = z.infer<typeof roleFormSchema>;

