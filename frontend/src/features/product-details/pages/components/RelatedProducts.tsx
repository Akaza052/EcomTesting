
import { useEffect, useState } from "react";
import { catalogueService } from "../../../catalogue/services/catalogue.service";
import ProductCard, {
  type Product,
} from "../../../catalogue/components/ProductCard";

interface RelatedProductsProps {
  categoryId?: string | null;
  currentProductId: string;
}

function RelatedProducts({
  categoryId,
  currentProductId,
}: RelatedProductsProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!categoryId) {
      setProducts([]);
      return;
    }

    let cancelled = false;

    const fetchRelatedProducts = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await catalogueService.searchProducts({
          categoryId,
          page: 1,
          limit: 12,
        });

        const result = response.data.data;

        if (!cancelled) {
          const relatedProducts = result.products.filter(
            (product: Product) => product.id !== currentProductId
          );

          setProducts(relatedProducts);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load related products"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void fetchRelatedProducts();

    return () => {
      cancelled = true;
    };
  }, [categoryId, currentProductId]);

  if (!categoryId) {
    return null;
  }

  if (loading) {
    return <p>Loading related products...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  if (products.length === 0) {
    return <p>No related products available.</p>;
  }

  return (
    <section>
      <h2>Related Products</h2>

      <div>
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}

export default RelatedProducts;

