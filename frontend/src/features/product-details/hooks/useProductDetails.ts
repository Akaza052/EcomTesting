import { useEffect, useState } from "react";
import { isAxiosError } from "../../catalogue/services/api";
import { catalogueService } from "../../catalogue/services/catalogue.service";

export interface ProductDetails {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  shortDescription?: string | null;
  price: number | string;
  salePrice?: number | string | null;

  category?: {
    id: string;
    name: string;
  } | null;

  brand?: {
    id: string;
    name: string;
  } | null;

  variants: {
    id: string;
    sku: string;
    name?: string | null;
    price?: number | string | null;
    stock: number;
    isActive: boolean;
  }[];

  images: {
    id: string;
    url: string;
    altText?: string | null;
    isPrimary: boolean;
    sortOrder: number;
    variantId?: string | null;
  }[];

  attributes: {
    id: string;
    value: string;
    attribute: {
      id: string;
      name: string;
    };
  }[];
}

export function useProductDetails(productId: string | undefined) {
  const [product, setProduct] = useState<ProductDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchProduct = async () => {
      if (!productId) {
        setProduct(null);
        setError("Product ID is missing");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        setProduct(null);

        const response =
          await catalogueService.getProductById(productId);

        if (cancelled) return;

        const payload = response.data;

        if (!payload?.success || !payload.data) {
          throw new Error(
            payload?.message || "Invalid product response"
          );
        }

        setProduct({
          ...payload.data,
          variants: payload.data.variants ?? [],
          images: payload.data.images ?? [],
          attributes: payload.data.attributes ?? [],
        });
      } catch (err: unknown) {
        if (cancelled) return;

        setProduct(null);

        if (isAxiosError(err)) {
          if (err.response?.status === 404) {
            setError("Product not found.");
          } else {
            setError(
              err.response?.data?.message ||
              "Unable to load product details."
            );
          }
        } else {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void fetchProduct();

    return () => {
      cancelled = true;
    };
  }, [productId]);

  return {
    product,
    loading,
    error,
  };
}

