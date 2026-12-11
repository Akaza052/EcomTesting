import { z } from "zod";

export const productVariantSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1, "Variant name is required"),
  sku: z
    .string()
    .trim()
    .min(2, "Variant SKU is required")
    .regex(/^[A-Za-z0-9-_]+$/, "Use letters, numbers, hyphens, or underscores"),
  price: z.coerce
    .number({ invalid_type_error: "Enter a valid price" })
    .positive("Variant price must be greater than 0"),
  stock: z.coerce
    .number({ invalid_type_error: "Enter a valid stock count" })
    .int("Stock must be a whole number")
    .min(0, "Stock cannot be negative"),
});

export const productFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Product name must be at least 2 characters")
      .max(120, "Product name cannot exceed 120 characters"),
    sku: z
      .string()
      .trim()
      .min(3, "SKU must be at least 3 characters")
      .max(40, "SKU cannot exceed 40 characters")
      .regex(/^[A-Za-z0-9-_]+$/, "SKU may only contain letters, numbers, hyphens, and underscores"),
    description: z
      .string()
      .trim()
      .min(10, "Description must be at least 10 characters")
      .max(2000, "Description cannot exceed 2000 characters"),
    brand: z.string().trim().min(1, "Brand is required").max(80),
    categoryId: z.string().min(1, "Select a category"),
    images: z
      .array(
        z
          .string()
          .trim()
          .min(1, "Image URL cannot be empty")
          .refine(
            (val) =>
              val.startsWith("http://") ||
              val.startsWith("https://") ||
              val.startsWith("data:image/") ||
              val.startsWith("/"),
            "Enter a valid image URL or uploaded image",
          ),
      )
      .min(1, "Add at least one product image"),
    price: z.coerce
      .number({ invalid_type_error: "Enter a valid price" })
      .positive("Price must be greater than 0"),
    discountPrice: z
      .number({ invalid_type_error: "Enter a valid discount price" })
      .min(0, "Discount price cannot be negative")
      .nullable(),
    taxRatePercent: z.coerce
      .number({ invalid_type_error: "Select a valid tax rate" })
      .min(0, "Tax rate cannot be negative")
      .max(100, "Tax rate cannot exceed 100%"),
    hsnCode: z.string().trim().max(20, "HSN code cannot exceed 20 characters"),
    taxInclusive: z.boolean(),
    status: z.enum(["Active", "Draft", "Archived"]),
    stockQuantity: z.coerce
      .number({ invalid_type_error: "Enter a valid stock quantity" })
      .int("Stock must be a whole number")
      .min(0, "Stock cannot be negative"),
    lowStockThreshold: z.coerce
      .number({ invalid_type_error: "Enter a valid reorder threshold" })
      .int("Threshold must be a whole number")
      .min(0, "Threshold cannot be negative"),
    warehouse: z.string().trim().min(1, "Warehouse is required"),
    trackInventory: z.boolean(),
    variants: z.array(productVariantSchema),
  })
  .superRefine((data, ctx) => {
    if (
      data.discountPrice !== null &&
      data.discountPrice > 0 &&
      data.discountPrice >= data.price
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Discount price must be less than the regular price",
        path: ["discountPrice"],
      });
    }
  });

export type ProductFormValues = z.infer<typeof productFormSchema>;

export const categoryFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Category name must be at least 2 characters")
    .max(80, "Category name cannot exceed 80 characters"),
  slug: z
    .string()
    .trim()
    .min(2, "Slug must be at least 2 characters")
    .max(80, "Slug cannot exceed 80 characters")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug must be lowercase alphanumeric with hyphens",
    ),
  description: z
    .string()
    .trim()
    .max(300, "Description cannot exceed 300 characters"),
  image: z
    .string()
    .trim()
    .min(1, "Category image is required")
    .refine(
      (val) =>
        val.startsWith("http://") ||
        val.startsWith("https://") ||
        val.startsWith("data:image/") ||
        val.startsWith("/"),
      "Enter a valid image URL or upload an image",
    ),
  parentId: z.string().nullable(),
  status: z.enum(["Active", "Inactive"]),
});

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;

