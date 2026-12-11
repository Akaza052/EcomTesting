import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { isAxiosError } from "../services/api";
import type { Category } from "../components/CategoryList";
import ProductGrid from "../components/ProductGrid";
import type { Product } from "../components/ProductCard";
import {
  catalogueService,
  type CollectionKind,
} from "../services/catalogue.service";

const HOME_COLLECTIONS: {
  kind: CollectionKind;
  title: string;
}[] = [
  { kind: "best-sellers", title: "Best Sellers" },
  { kind: "trending", title: "Trending Now" },
  { kind: "featured", title: "Featured Products" },
];

function getErrorMessage(error: unknown, fallback: string) {
  if (isAxiosError(error)) {
    return error.response?.data?.message || fallback;
  }

  return error instanceof Error ? error.message : fallback;
}

function ProductCollection({
  kind,
  title,
}: {
  kind: CollectionKind;
  title: string;
}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const response = await catalogueService.getCollection(kind);
        const result = response.data?.data;

        if (!result || !Array.isArray(result.products)) {
          throw new Error(`Invalid ${title.toLowerCase()} response`);
        }

        if (!cancelled) {
          setProducts(result.products);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(getErrorMessage(loadError, `Unable to load ${title.toLowerCase()}`));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [kind, title]);

  return (
    <section>
      <div className="section-heading">
        <h2>{title}</h2>
        <Link to="/products">View all products</Link>
      </div>
      {loading && <p>Loading {title.toLowerCase()}...</p>}
      {!loading && error && <p role="alert">{error}</p>}
      {!loading && !error && products.length === 0 && (
        <p>No {title.toLowerCase()} to show yet.</p>
      )}
      {!loading && !error && products.length > 0 && (
        <ProductGrid products={products} />
      )}
    </section>
  );
}

function HomePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [categoryError, setCategoryError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadCategories = async () => {
      try {
        const response = await catalogueService.getCategories();
        const payload = response.data;

        if (!payload?.success || !Array.isArray(payload.data)) {
          throw new Error("Invalid categories response");
        }

        if (!cancelled) {
          setCategories(
            payload.data.filter((category: Category) => category.isActive)
          );
        }
      } catch (error) {
        if (!cancelled) {
          setCategoryError(getErrorMessage(error, "Unable to load categories"));
        }
      } finally {
        if (!cancelled) {
          setLoadingCategories(false);
        }
      }
    };

    void loadCategories();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="home-page">
      <section className="home-hero">
        <div>
          <p className="eyebrow">Everyday finds, thoughtfully chosen</p>
          <h1>Make room for things you love.</h1>
          <p>
            Explore useful, well-made products picked for your home and daily
            routine.
          </p>
          <Link className="button-link" to="/products">
            Browse products
          </Link>
        </div>
        <div className="home-hero__art" aria-hidden="true">
          <span>Discover</span>
          <span>something</span>
          <span>good.</span>
        </div>
      </section>

      <section>
        <div className="section-heading">
          <div>
            <p className="eyebrow">Find your next favorite</p>
            <h2>Shop by category</h2>
          </div>
          <Link to="/products">All products</Link>
        </div>
        {loadingCategories && <p>Loading categories...</p>}
        {!loadingCategories && categoryError && (
          <p role="alert">{categoryError}</p>
        )}
        {!loadingCategories && !categoryError && categories.length === 0 && (
          <p>No categories available yet.</p>
        )}
        {!loadingCategories && !categoryError && categories.length > 0 && (
          <div className="category-grid">
            {categories.map((category) => (
              <Link
                className="category-tile"
                key={category.id}
                to={`/products?categoryId=${encodeURIComponent(category.id)}`}
              >
                <span>{category.name}</span>
                <span aria-hidden="true">→</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {HOME_COLLECTIONS.map((collection) => (
        <ProductCollection key={collection.kind} {...collection} />
      ))}
    </main>
  );
}

export default HomePage;

