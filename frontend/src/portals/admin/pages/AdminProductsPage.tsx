import {
  Edit2,
  Eye,
  Package,
  Plus,
  Trash2,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Alert } from "@/components/feedback/Alert";
import { ConfirmDialog } from "@/components/feedback/ConfirmDialog";
import { EmptyState } from "@/components/feedback/EmptyState";
import { TableSkeleton } from "@/components/feedback/Skeleton";
import { SearchInput } from "@/components/forms/SearchInput";
import { PageHeader } from "@/components/layout/PageHeader";
import { Pagination } from "@/components/tables/Pagination";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/card";
import {
  getCategoryPathLabel,
  getEffectiveStock,
  getStockBadgeInfo,
} from "@/features/catalogue/utils/catalogueHelpers";
import {
  MockCatalogueError,
  useCatalogueStore,
} from "@/stores/catalogueStore";
import type {
  Product,
  ProductSortField,
  ProductStatus,
  SortDirection,
} from "@/types/catalogue.types";
import { formatCurrency } from "@/utils/formatters";

interface LocationFlashState {
  flashMessage?: string;
}

type StockFilter = "ALL" | "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";

export function AdminProductsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const flashState = location.state as LocationFlashState | null;

  const products = useCatalogueStore((state) => state.products);
  const categories = useCatalogueStore((state) => state.categories);
  const deleteProduct = useCatalogueStore((state) => state.deleteProduct);

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [brandFilter, setBrandFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | ProductStatus>("ALL");
  const [stockFilter, setStockFilter] = useState<StockFilter>("ALL");
  const [sortOption, setSortOption] = useState<string>("updatedAt:desc");

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [isLoadingView, setIsLoadingView] = useState(false);

  const [feedback, setFeedback] = useState<{
    variant: "success" | "error";
    message: string;
  } | null>(() =>
    flashState?.flashMessage
      ? { variant: "success", message: flashState.flashMessage }
      : null,
  );

  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    if (flashState?.flashMessage) {
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [flashState, location.pathname, navigate]);

  const brands = useMemo(() => {
    const unique = new Set(products.map((item) => item.brand));
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [products]);

  const filteredAndSortedProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const [sortField, sortDirection] = sortOption.split(":") as [
      ProductSortField,
      SortDirection,
    ];

    const filtered = products.filter((product) => {
      if (categoryFilter !== "ALL" && product.categoryId !== categoryFilter) {
        return false;
      }
      if (brandFilter !== "ALL" && product.brand !== brandFilter) {
        return false;
      }
      if (statusFilter !== "ALL" && product.status !== statusFilter) {
        return false;
      }

      const qty = getEffectiveStock(product);
      if (stockFilter === "OUT_OF_STOCK" && qty > 0) return false;
      if (
        stockFilter === "LOW_STOCK" &&
        (qty <= 0 || qty > product.stock.lowStockThreshold)
      ) {
        return false;
      }
      if (
        stockFilter === "IN_STOCK" &&
        qty <= product.stock.lowStockThreshold
      ) {
        return false;
      }

      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.sku.toLowerCase().includes(q) ||
        product.brand.toLowerCase().includes(q)
      );
    });

    return filtered.sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case "name":
          cmp = a.name.localeCompare(b.name);
          break;
        case "price": {
          const priceA = a.discountPrice ?? a.price;
          const priceB = b.discountPrice ?? b.price;
          cmp = priceA - priceB;
          break;
        }
        case "stock":
          cmp = getEffectiveStock(a) - getEffectiveStock(b);
          break;
        case "updatedAt":
        default:
          cmp = a.updatedAt.localeCompare(b.updatedAt);
          break;
      }
      return sortDirection === "asc" ? cmp : -cmp;
    });
  }, [
    brandFilter,
    categoryFilter,
    products,
    searchQuery,
    sortOption,
    statusFilter,
    stockFilter,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSortedProducts.length / pageSize),
  );
  const safePage = Math.min(currentPage, totalPages);

  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredAndSortedProducts.slice(start, start + pageSize);
  }, [filteredAndSortedProducts, pageSize, safePage]);

  function resetAllFilters() {
    setSearchQuery("");
    setCategoryFilter("ALL");
    setBrandFilter("ALL");
    setStatusFilter("ALL");
    setStockFilter("ALL");
    setSortOption("updatedAt:desc");
    setCurrentPage(1);
  }

  async function handleConfirmDelete() {
    if (!deletingProduct) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await deleteProduct(deletingProduct.id);
      setFeedback({
        variant: "success",
        message: `Product "${deletingProduct.name}" (${deletingProduct.sku}) was deleted.`,
      });
      setDeletingProduct(null);
    } catch (error) {
      if (error instanceof MockCatalogueError) {
        setDeleteError(error.message);
      } else {
        setDeleteError("Failed to delete product. Please try again.");
      }
    } finally {
      setIsDeleting(false);
    }
  }

  function handleSimulateRefresh() {
    setIsLoadingView(true);
    setTimeout(() => setIsLoadingView(false), 260);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        description="Manage catalogue items, pricing, tax rates, stock levels, and SKU variants."
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={handleSimulateRefresh}
              disabled={isLoadingView}
            >
              Refresh
            </Button>
            <Link to="/admin/products/new">
              <Button
                type="button"
                variant="primary"
                leftIcon={<Plus className="h-4 w-4" />}
              >
                Add Product
              </Button>
            </Link>
          </>
        }
      />

      {feedback && <Alert variant={feedback.variant}>{feedback.message}</Alert>}

      {/* Search, Filters & Sorting */}
      <Card>
        <CardContent className="space-y-3 p-4">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="md:col-span-5">
              <SearchInput
                aria-label="Search products"
                value={searchQuery}
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search by product name, SKU, or brand..."
              />
            </div>

            <div className="md:col-span-4">
              <select
                aria-label="Filter by category"
                value={categoryFilter}
                onChange={(event) => {
                  setCategoryFilter(event.target.value);
                  setCurrentPage(1);
                }}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              >
                <option value="ALL">All categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {getCategoryPathLabel(cat.id, categories)}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                aria-label="Sort products"
                value={sortOption}
                onChange={(event) => {
                  setSortOption(event.target.value);
                  setCurrentPage(1);
                }}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              >
                <option value="updatedAt:desc">Sort: Recently updated</option>
                <option value="name:asc">Sort: Name (A–Z)</option>
                <option value="name:desc">Sort: Name (Z–A)</option>
                <option value="price:asc">Sort: Price (Low to High)</option>
                <option value="price:desc">Sort: Price (High to Low)</option>
                <option value="stock:asc">Sort: Stock (Low to High)</option>
                <option value="stock:desc">Sort: Stock (High to Low)</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-12">
            <div className="md:col-span-4">
              <select
                aria-label="Filter by brand"
                value={brandFilter}
                onChange={(event) => {
                  setBrandFilter(event.target.value);
                  setCurrentPage(1);
                }}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              >
                <option value="ALL">All brands</option>
                {brands.map((brand) => (
                  <option key={brand} value={brand}>
                    {brand}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4">
              <select
                aria-label="Filter by product status"
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value as "ALL" | ProductStatus);
                  setCurrentPage(1);
                }}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              >
                <option value="ALL">All statuses</option>
                <option value="Active">Active</option>
                <option value="Draft">Draft</option>
                <option value="Archived">Archived</option>
              </select>
            </div>

            <div className="md:col-span-4">
              <select
                aria-label="Filter by stock status"
                value={stockFilter}
                onChange={(event) => {
                  setStockFilter(event.target.value as StockFilter);
                  setCurrentPage(1);
                }}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              >
                <option value="ALL">All stock levels</option>
                <option value="IN_STOCK">In Stock</option>
                <option value="LOW_STOCK">Low Stock</option>
                <option value="OUT_OF_STOCK">Out of Stock</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Product Table */}
      <Card className="overflow-hidden">
        {isLoadingView ? (
          <TableSkeleton rows={5} withThumbnail />
        ) : paginatedProducts.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Package className="h-5 w-5" aria-hidden="true" />}
              title="No products match your filters"
              description="Try adjusting your search query, category, brand, or status filters."
              action={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={resetAllFilters}
                >
                  Clear all filters
                </Button>
              }
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  <tr>
                    <th scope="col" className="px-5 py-3.5">
                      Product
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Category & Brand
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Price
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Stock
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Status
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {paginatedProducts.map((product) => {
                    const effectiveStock = getEffectiveStock(product);
                    const stockBadge = getStockBadgeInfo(product);
                    const categoryLabel = getCategoryPathLabel(
                      product.categoryId,
                      categories,
                    );

                    return (
                      <tr
                        key={product.id}
                        className="transition-colors hover:bg-slate-50/70"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              className="h-11 w-11 shrink-0 rounded-lg border border-slate-200 object-cover"
                            />
                            <div className="min-w-0">
                              <Link
                                to={`/admin/products/${product.id}`}
                                className="block truncate font-semibold text-slate-900 hover:text-blue-600"
                              >
                                {product.name}
                              </Link>
                              <p className="text-xs text-slate-500">
                                SKU: {product.sku}
                                {product.variants.length > 0 &&
                                  ` · ${product.variants.length} variants`}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-3.5">
                          <p className="text-sm font-medium text-slate-800">
                            {categoryLabel}
                          </p>
                          <p className="text-xs text-slate-500">
                            {product.brand}
                          </p>
                        </td>

                        <td className="px-5 py-3.5">
                          {product.discountPrice ? (
                            <div>
                              <span className="font-semibold text-slate-900">
                                {formatCurrency(product.discountPrice)}
                              </span>
                              <span className="ml-1.5 text-xs text-slate-400 line-through">
                                {formatCurrency(product.price)}
                              </span>
                            </div>
                          ) : (
                            <span className="font-semibold text-slate-900">
                              {formatCurrency(product.price)}
                            </span>
                          )}
                          <p className="text-[11px] text-slate-500">
                            {product.tax.ratePercent}% GST
                          </p>
                        </td>

                        <td className="px-5 py-3.5">
                          <div className="space-y-1">
                            <Badge variant={stockBadge.variant}>
                              {stockBadge.label}
                            </Badge>
                            <p className="text-xs text-slate-500">
                              {effectiveStock} units
                            </p>
                          </div>
                        </td>

                        <td className="px-5 py-3.5">
                          <Badge
                            variant={
                              product.status === "Active"
                                ? "success"
                                : product.status === "Draft"
                                  ? "warning"
                                  : "neutral"
                            }
                          >
                            {product.status}
                          </Badge>
                        </td>

                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-1">
                            <Link
                              to={`/admin/products/${product.id}`}
                              aria-label={`View ${product.name}`}
                              className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              View
                            </Link>
                            <Link
                              to={`/admin/products/${product.id}/edit`}
                              aria-label={`Edit ${product.name}`}
                              className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                            >
                              <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                              Edit
                            </Link>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              aria-label={`Delete ${product.name}`}
                              onClick={() => {
                                setDeleteError(null);
                                setDeletingProduct(product);
                              }}
                              className="text-red-600 hover:bg-red-50 hover:text-red-700"
                              leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                            >
                              Delete
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              totalItems={filteredAndSortedProducts.length}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setCurrentPage(1);
              }}
            />
          </>
        )}
      </Card>

      <ConfirmDialog
        isOpen={Boolean(deletingProduct)}
        title="Delete product"
        description={`Are you sure you want to delete "${deletingProduct?.name ?? ""}" (${deletingProduct?.sku ?? ""})? This action removes the product from the mock catalogue.`}
        confirmLabel="Delete product"
        isLoading={isDeleting}
        errorMessage={deleteError}
        onConfirm={handleConfirmDelete}
        onClose={() => {
          setDeleteError(null);
          setDeletingProduct(null);
        }}
      />
    </div>
  );
}

