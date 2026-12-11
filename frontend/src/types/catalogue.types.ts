export type ProductStatus = "Active" | "Draft" | "Archived";
export type CategoryStatus = "Active" | "Inactive";

export interface ProductVariant {
  id: string;
  name: string;
  sku: string;
  price: number;
  stock: number;
}

export interface ProductTaxInfo {
  ratePercent: number;
  hsnCode: string;
  taxInclusive: boolean;
}

export interface ProductStockInfo {
  quantity: number;
  lowStockThreshold: number;
  warehouse: string;
  trackInventory: boolean;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  description: string;
  brand: string;
  categoryId: string;
  images: string[];
  price: number;
  discountPrice: number | null;
  tax: ProductTaxInfo;
  status: ProductStatus;
  variants: ProductVariant[];
  stock: ProductStockInfo;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  parentId: string | null;
  status: CategoryStatus;
  createdAt: string;
  updatedAt: string;
}

export type ProductSortField =
  | "updatedAt"
  | "name"
  | "price"
  | "stock";

export type SortDirection = "asc" | "desc";

export interface ProductInput {
  name: string;
  sku: string;
  description: string;
  brand: string;
  categoryId: string;
  images: string[];
  price: number;
  discountPrice: number | null;
  tax: ProductTaxInfo;
  status: ProductStatus;
  variants: ProductVariant[];
  stock: ProductStockInfo;
}

export interface CategoryInput {
  name: string;
  slug: string;
  description: string;
  image: string;
  parentId: string | null;
  status: CategoryStatus;
}

