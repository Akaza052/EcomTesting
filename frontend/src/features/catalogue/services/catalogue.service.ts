import api from "./api";
import type { Brand } from "../components/BrandList";
import type { Category } from "../components/CategoryList";
import type { Product } from "../components/ProductCard";
import type { ProductDetails } from "../../product-details/hooks/useProductDetails";

export interface ProductSearchParams {
  q?: string;
  categoryId?: string;
  brandId?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: string;
  order?: string;
  inStock?: boolean;
  page?: number;
  limit?: number;
}

export type CollectionKind =
  | "featured"
  | "trending"
  | "best-sellers"
  | "new-arrivals";

export interface ProductWriteInput {
  name: string;
  slug: string;
  sku: string;
  price: number;
  description?: string | null;
  shortDescription?: string | null;
  categoryId: string;
  brandId: string;
  status?: "DRAFT" | "ACTIVE" | "ARCHIVED";
  salePrice?: number | null;
  costPrice?: number | null;
  taxRate?: number | null;
  weight?: number | null;
  isFeatured?: boolean;
  isTrending?: boolean;
}

export type ProductRecord = Omit<
  ProductWriteInput,
  "categoryId" | "brandId" | "status"
> & {
  id: string;
  categoryId: string | null;
  brandId: string | null;
  status: "DRAFT" | "ACTIVE" | "ARCHIVED";
  category?: { id: string; name: string } | null;
  brand?: { id: string; name: string } | null;
  createdAt: string;
  updatedAt: string;
  images?: ProductImageRecord[];
};

export interface ProductImageRecord {
  id: string;
  productId: string;
  url: string;
  imageUrl?: string;
  altText?: string | null;
  isPrimary: boolean;
  sortOrder: number;
  variantId?: string | null;
}

export interface ProductImageWriteInput {
  imageUrl: string;
  altText?: string | null;
  isPrimary?: boolean;
  sortOrder?: number;
  variantId?: string | null;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export const catalogueService = {
  // Get all products
  getProducts() {
    return api.get<ApiResponse<ProductRecord[]>>("/products");
  },

  // Get one product
  getProductById(id: string) {
    return api.get<ApiResponse<ProductDetails>>(`/products/${id}`);
  },

  // Get all categories
  getCategories() {
    return api.get<ApiResponse<Category[]>>("/categories");
  },

  // Get all brands
  getBrands() {
    return api.get<ApiResponse<Brand[]>>("/brands");
  },

  // Search and filter products
  searchProducts(params: ProductSearchParams) {
    return api.get<ProductSearchApiResponse<Product>>("/products/search", {
      params,
    });
  },

  // Featured, trending, best-seller and new-arrival products
  getCollection(kind: CollectionKind, page = 1, limit = 12) {
    return api.get<ProductSearchApiResponse<Product>>(`/products/${kind}`, {
      params: { page, limit },
    });
  },

  createProduct(product: ProductWriteInput) {
    return api.post("/products", product);
  },

  updateProduct(id: string, product: Partial<ProductWriteInput>) {
    return api.patch(`/products/${id}`, product);
  },

  deleteProduct(id: string) {
    return api.delete(`/products/${id}`);
  },

  getProductImages(productId: string) {
    return api.get<ApiResponse<ProductImageRecord[]>>(
      `/products/${productId}/images`
    );
  },

  createProductImage(productId: string, image: ProductImageWriteInput) {
    return api.post<ApiResponse<ProductImageRecord>>(
      `/products/${productId}/images`,
      image
    );
  },

  uploadProductImages(productId: string, formData: FormData) {
    return api.post<ApiResponse<ProductImageRecord[]>>(
      `/products/${productId}/images/upload`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
  },

  updateProductImage(
    productId: string,
    imageId: string,
    image: Partial<ProductImageWriteInput>
  ) {
    return api.patch<ApiResponse<ProductImageRecord>>(
      `/products/${productId}/images/${imageId}`,
      image
    );
  },

  deleteProductImage(productId: string, imageId: string) {
    return api.delete(`/products/${productId}/images/${imageId}`);
  },
};

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ProductSearchResult<T = unknown> {
  products: T[];
  pagination: Pagination;
}

export interface ProductSearchApiResponse<T = unknown> {
  success: boolean;
  data: ProductSearchResult<T>;
}

