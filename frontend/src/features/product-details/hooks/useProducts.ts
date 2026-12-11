import { useCallback, useEffect, useState } from "react";
import { isAxiosError } from "../../catalogue/services/api";

import {
  catalogueService,
  type ProductSearchParams,
} from "../../catalogue/services/catalogue.service";

import type { Product } from "../../catalogue/components/ProductCard";
import type { Category } from "../../catalogue/components/CategoryList";
import type { Brand } from "../../catalogue/components/BrandList";

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const initialPagination: Pagination = {
  page: 1,
  limit: 12,
  total: 0,
  totalPages: 0,
};

function getRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value === "object" && value !== null) {
    return value as Record<string, unknown>;
  }

  return null;
}

function extractList<T>(payload: unknown, key?: string): T[] {
  if (Array.isArray(payload)) {
    return payload as T[];
  }

  const record = getRecord(payload);

  if (!record) {
    return [];
  }

  if (key && Array.isArray(record[key])) {
    return record[key] as T[];
  }

  if (Array.isArray(record.data)) {
    return record.data as T[];
  }

  const nestedData = getRecord(record.data);

  if (key && nestedData && Array.isArray(nestedData[key])) {
    return nestedData[key] as T[];
  }

  return [];
}

function extractPagination(payload: unknown): Pagination | null {
  const record = getRecord(payload);
  const pagination = getRecord(record?.pagination);

  if (!pagination) {
    return null;
  }

  const { page, limit, total, totalPages } = pagination;

  if (
    typeof page !== "number" ||
    typeof limit !== "number" ||
    typeof total !== "number" ||
    typeof totalPages !== "number"
  ) {
    return null;
  }

  return { page, limit, total, totalPages };
}

export function useProducts(initialSearch?: ProductSearchParams) {
  const [initialFilters] = useState(initialSearch);
  const [products, setProducts] = useState<Product[]>([]);

  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);

  const [selectedCategoryId, setSelectedCategoryId] =
    useState(initialFilters?.categoryId ?? "");

  const [selectedBrandId, setSelectedBrandId] =
    useState(initialFilters?.brandId ?? "");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [metadataError, setMetadataError] = useState<string | null>(null);

  const [pagination, setPagination] =
    useState<Pagination>(initialPagination);

  // Fetch all products
  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await catalogueService.getProducts();

      const payload = response.data;
      const record = getRecord(payload);
      const result = record?.data ?? payload;

      const productList = extractList<Product>(
        result,
        "products"
      );

      if (!Array.isArray(productList)) {
        throw new Error("Invalid products response");
      }

      setProducts(productList);

      const paginationData =
        extractPagination(result) ??
        extractPagination(payload);

      setPagination(
        paginationData ?? {
          page: 1,
          limit: 12,
          total: productList.length,
          totalPages: productList.length > 0 ? 1 : 0,
        }
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to fetch products"
      );

      setProducts([]);
      setPagination(initialPagination);
    } finally {
      setLoading(false);
    }
  }, []);

  // Search products with filters and pagination
  const searchProducts = useCallback(
    async (params: ProductSearchParams) => {
      try {
        setLoading(true);
        setError(null);

        const response =
          await catalogueService.searchProducts(params);

        const payload = response.data;
        const record = getRecord(payload);
        const result = getRecord(record?.data);

        if (!record?.success || !result) {
          throw new Error(
            "Invalid product search response"
          );
        }

        const productList = extractList<Product>(
          result,
          "products"
        );

        const paginationData =
          extractPagination(result);

        if (!paginationData) {
          throw new Error(
            "Product search pagination is missing"
          );
        }

        setProducts(productList);
        setPagination(paginationData);
      } catch (err) {
        setProducts([]);

        setError(
          err instanceof Error
            ? err.message
            : "Product search failed"
        );
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Fetch categories and brands
  const fetchCategoriesAndBrands = useCallback(async () => {
    try {
      setMetadataError(null);
      const [categoryResponse, brandResponse] =
        await Promise.all([
          catalogueService.getCategories(),
          catalogueService.getBrands(),
        ]);

      const categoryList = extractList<Category>(
        categoryResponse.data
      );

      const brandList = extractList<Brand>(
        brandResponse.data
      );

      setCategories(categoryList);
      setBrands(brandList);
    } catch (err) {
      setCategories([]);
      setBrands([]);
      setMetadataError(
        isAxiosError(err)
          ? err.response?.data?.message ?? "Unable to load categories and brands"
          : err instanceof Error
            ? err.message
            : "Unable to load categories and brands"
      );
    }
  }, []);

  // Clear filters
  const clearFilters = useCallback(() => {
    setSelectedCategoryId("");
    setSelectedBrandId("");
    setPagination(initialPagination);
  }, []);

  // Initial loading
  useEffect(() => {
    const hasInitialFilters =
      initialFilters &&
      Object.values(initialFilters).some((value) => value !== undefined && value !== "");

    if (hasInitialFilters) {
      void searchProducts({
        ...initialFilters,
        page: initialFilters.page ?? 1,
        limit: initialFilters.limit ?? initialPagination.limit,
      });
    } else {
      void fetchProducts();
    }

    void fetchCategoriesAndBrands();
  }, [fetchProducts, fetchCategoriesAndBrands, initialFilters, searchProducts]);

  return {
    products,
    categories,
    brands,

    selectedCategoryId,
    selectedBrandId,

    setSelectedCategoryId,
    setSelectedBrandId,

    loading,
    error,
    metadataError,
    pagination,

    fetchProducts,
    searchProducts,
    fetchCategoriesAndBrands,
    clearFilters,
  };
}

