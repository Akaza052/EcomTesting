
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useProducts } from "../../product-details/hooks/useProducts";
import ProductFilters from "../components/ProductFilters";
import ProductGrid from "../components/ProductGrid";
import type { Product } from "../components/ProductCard";

function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialFilters = useMemo(
    () => ({
      q: searchParams.get("q") || undefined,
      categoryId: searchParams.get("categoryId") || undefined,
      brandId: searchParams.get("brandId") || undefined,
    }),
    [searchParams]
  );

  const {
    products,
    categories,
    brands,
    loading,
    error,
    metadataError,
    selectedCategoryId,
    selectedBrandId,
    setSelectedCategoryId,
    setSelectedBrandId,
    clearFilters,
    fetchProducts,
    searchProducts,
    pagination,
  } = useProducts(initialFilters);

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState(initialFilters.q ?? "");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [order, setOrder] = useState("desc");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [filterError, setFilterError] = useState<string | null>(null);

  const limit = 12;

  // Common search handler
  const performSearch = (
    nextPage: number,
    overrides: {
      categoryId?: string;
      brandId?: string;
      inStockOnly?: boolean;
    } = {}
  ) => {
    const min = minPrice.trim() === "" ? undefined : Number(minPrice);
    const max = maxPrice.trim() === "" ? undefined : Number(maxPrice);

    if (min !== undefined && (!Number.isFinite(min) || min < 0)) {
      setFilterError("Minimum price must be a valid non-negative number.");
      return;
    }

    if (max !== undefined && (!Number.isFinite(max) || max < 0)) {
      setFilterError("Maximum price must be a valid non-negative number.");
      return;
    }

    if (min !== undefined && max !== undefined && min > max) {
      setFilterError("Minimum price cannot exceed maximum price.");
      return;
    }

    setFilterError(null);

    void searchProducts({
      q: searchTerm.trim() || undefined,
      categoryId: (overrides.categoryId ?? selectedCategoryId) || undefined,
      brandId: (overrides.brandId ?? selectedBrandId) || undefined,
      minPrice: min,
      maxPrice: max,
      sortBy,
      order,
      inStock: (overrides.inStockOnly ?? inStockOnly) ? true : undefined,
      page: nextPage,
      limit,
    });
  };

  // Search
  const handleSearch = () => performSearch(1);

  // Category filter
  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategoryId(categoryId);
    performSearch(1, { categoryId });
  };

  // Brand filter
  const handleBrandChange = (brandId: string) => {
    setSelectedBrandId(brandId);
    performSearch(1, { brandId });
  };

  // Stock filter
  const handleInStockChange = (checked: boolean) => {
    setInStockOnly(checked);
    performSearch(1, { inStockOnly: checked });
  };

  // Clear all filters
  const handleClearFilters = () => {
    setSearchTerm("");
    setMinPrice("");
    setMaxPrice("");
    setSortBy("createdAt");
    setOrder("desc");
    setInStockOnly(false);
    setFilterError(null);

    setSearchParams({}, { replace: true });

    clearFilters();
    void fetchProducts();
  };

  // Pagination
  const handlePageChange = (nextPage: number) => {
    if (nextPage < 1 || nextPage > pagination.totalPages || loading) {
      return;
    }

    performSearch(nextPage);
  };

  return (
    <main className="catalogue-page products-page">
      {/* Page Header */}
      <header className="products-page__hero">
        <p className="products-page__eyebrow">The Everyday Collection</p>
        <h1>Our Products</h1>
        <p>
          Thoughtful finds for your everyday life. Browse the collection and
          find something you love.
        </p>
      </header>

      {/* Metadata Error */}
      {metadataError && (
        <section className="products-page__metadata-error" role="alert">
          <p>{metadataError}</p>
        </section>
      )}

      {/* Search Section */}
      <section
        className="products-page__search products-page__panel"
        aria-labelledby="search-heading"
      >
        <h2 id="search-heading">Find your next favorite</h2>

        <div className="products-page__search-controls">
          <input
            type="search"
            placeholder="Search by product name..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                handleSearch();
              }
            }}
          />

          <button
            type="button"
            onClick={handleSearch}
            disabled={loading}
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </div>
      </section>

      {/* Filters Section */}
      <section
        className="products-page__filters products-page__panel"
        aria-labelledby="filters-heading"
      >
        <h2 id="filters-heading">Filters</h2>

        {/* Price Range */}
        <div className="products-page__filter-group products-page__filter-group--price">
          <h3>Price Range</h3>

          <input
            type="number"
            min="0"
            placeholder="Minimum Price"
            aria-label="Minimum price"
            value={minPrice}
            onChange={(event) => setMinPrice(event.target.value)}
          />

          <input
            type="number"
            min="0"
            placeholder="Maximum Price"
            aria-label="Maximum price"
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)}
          />

          <button
            type="button"
            onClick={handleSearch}
            disabled={loading}
          >
            Apply Price
          </button>
        </div>

        {/* Category and Brand */}
        <div className="products-page__filter-group products-page__filter-group--categories">
          <ProductFilters
            categories={categories}
            brands={brands}
            selectedCategoryId={selectedCategoryId}
            selectedBrandId={selectedBrandId}
            onCategoryChange={handleCategoryChange}
            onBrandChange={handleBrandChange}
            onClearFilters={handleClearFilters}
          />
        </div>

        {/* Availability */}
        <div className="products-page__filter-group products-page__filter-group--availability">
          <h3>Availability</h3>

          <label>
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(event) =>
                handleInStockChange(event.target.checked)
              }
            />
            Show in-stock products only
          </label>
        </div>

        {/* Filter Validation */}
        {filterError && (
          <p className="products-page__filter-error" role="alert">
            {filterError}
          </p>
        )}

        <button
          className="products-page__clear-filters"
          type="button"
          onClick={handleClearFilters}
          disabled={loading}
        >
          Clear All Filters
        </button>
      </section>

      {/* Sorting Section */}
      <section
        className="products-page__sort products-page__panel"
        aria-labelledby="sorting-heading"
      >
        <h2 id="sorting-heading">Sort Products</h2>

        <div className="products-page__sort-field">
          <label htmlFor="sortBy">Sort By</label>

          <select
            id="sortBy"
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
          >
            <option value="createdAt">Date Created</option>
            <option value="name">Product Name</option>
          </select>
        </div>

        <div className="products-page__sort-field">
          <label htmlFor="order">Sort Order</label>

          <select
            id="order"
            value={order}
            onChange={(event) => setOrder(event.target.value)}
          >
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
        </div>

        <button
          className="products-page__apply-sort"
          type="button"
          onClick={handleSearch}
          disabled={loading}
        >
          Apply Sorting
        </button>
      </section>

      {/* Products Section */}
      <section
        className="products-page__results"
        aria-labelledby="products-heading"
      >
        <header className="products-page__results-header">
          <h2 id="products-heading">All Products</h2>

          {!loading && !error && (
            <p className="products-page__result-count">
              Showing {products.length} products
              {pagination.total > 0 &&
                ` of ${pagination.total} total products`}
            </p>
          )}
        </header>

        {/* Loading */}
        {loading && (
          <p className="products-page__status" role="status">
            Loading products...
          </p>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="products-page__status products-page__status--error" role="alert">
            <p>{error}</p>

            <button
              type="button"
              onClick={handleSearch}
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && products.length === 0 && (
          <div className="products-page__empty">
            <h3>No Products Found</h3>
            <p>
              We couldn't find any products matching your search.
              Try changing your search or filters.
            </p>

            <button
              type="button"
              onClick={handleClearFilters}
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* Product Grid */}
        {!loading && !error && products.length > 0 && (
          <ProductGrid products={products as Product[]} />
        )}
      </section>

      {/* Pagination Section */}
      {!error && pagination.totalPages > 0 && (
        <nav
          className="products-page__pagination"
          aria-label="Product pagination"
        >
          <p className="products-page__pagination-summary">
            Page {pagination.page} of {pagination.totalPages}
            <span>{pagination.total} products</span>
          </p>

          <div className="products-page__pagination-actions">
            <button
              type="button"
              disabled={pagination.page <= 1 || loading}
              onClick={() => handlePageChange(pagination.page - 1)}
            >
              Previous
            </button>

            <button
              type="button"
              disabled={
                pagination.page >= pagination.totalPages || loading
              }
              onClick={() => handlePageChange(pagination.page + 1)}
            >
              Next
            </button>
          </div>
        </nav>
      )}
    </main>
  );
}

export default ProductsPage;

