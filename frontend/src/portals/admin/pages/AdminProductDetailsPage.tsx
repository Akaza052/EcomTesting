import {
  ArrowLeft,
  Edit2,
  Package,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { Alert } from "@/components/feedback/Alert";
import { ConfirmDialog } from "@/components/feedback/ConfirmDialog";
import { EmptyState } from "@/components/feedback/EmptyState";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  getCategoryPathLabel,
  getEffectiveStock,
  getStockBadgeInfo,
} from "@/features/catalogue/utils/catalogueHelpers";
import {
  MockCatalogueError,
  useCatalogueStore,
} from "@/stores/catalogueStore";
import { cn } from "@/utils/cn";
import { formatCurrency, formatShortDate } from "@/utils/formatters";

interface LocationFlashState {
  flashMessage?: string;
}

export function AdminProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const flashState = location.state as LocationFlashState | null;

  const products = useCatalogueStore((state) => state.products);
  const categories = useCatalogueStore((state) => state.categories);
  const deleteProduct = useCatalogueStore((state) => state.deleteProduct);

  const product = products.find((item) => item.id === id);

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  if (!product) {
    return (
      <Card>
        <CardContent className="p-8">
          <EmptyState
            icon={<Package className="h-5 w-5" aria-hidden="true" />}
            title="Product not found"
            description="The product you are looking for does not exist or has been deleted."
            action={
              <Link to="/admin/products">
                <Button
                  type="button"
                  variant="primary"
                  leftIcon={<ArrowLeft className="h-4 w-4" />}
                >
                  Back to Products
                </Button>
              </Link>
            }
          />
        </CardContent>
      </Card>
    );
  }

  const categoryPath = getCategoryPathLabel(product.categoryId, categories);
  const effectiveStock = getEffectiveStock(product);
  const stockBadge = getStockBadgeInfo(product);
  const activeImage =
    product.images[selectedImageIndex] ?? product.images[0] ?? "";

  const discountPercentage =
    product.discountPrice && product.price > 0
      ? Math.round(
          ((product.price - product.discountPrice) / product.price) * 100,
        )
      : 0;

  async function handleConfirmDelete() {
    if (!product) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await deleteProduct(product.id);
      navigate("/admin/products", {
        replace: true,
        state: {
          flashMessage: `Product "${product.name}" (${product.sku}) was deleted.`,
        },
      });
    } catch (error) {
      if (error instanceof MockCatalogueError) {
        setDeleteError(error.message);
      } else {
        setDeleteError("Unable to delete product. Please try again.");
      }
      setIsDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link to="/admin/products">
            <Button
              type="button"
              variant="outline"
              size="sm"
              leftIcon={<ArrowLeft className="h-4 w-4" />}
            >
              Products
            </Button>
          </Link>
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-slate-900">
              {product.name}
            </h2>
            <p className="text-xs text-slate-500">
              SKU: {product.sku} · Updated {formatShortDate(product.updatedAt)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link to={`/admin/products/${product.id}/edit`}>
            <Button
              type="button"
              variant="outline"
              leftIcon={<Edit2 className="h-4 w-4" />}
            >
              Edit Product
            </Button>
          </Link>
          <Button
            type="button"
            variant="danger"
            onClick={() => {
              setDeleteError(null);
              setIsDeleteOpen(true);
            }}
            leftIcon={<Trash2 className="h-4 w-4" />}
          >
            Delete
          </Button>
        </div>
      </div>

      {flashState?.flashMessage && (
        <Alert variant="success">{flashState.flashMessage}</Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Gallery */}
        <Card className="lg:col-span-5">
          <CardContent className="space-y-4 p-5">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              <img
                src={activeImage}
                alt={product.name}
                className="aspect-square w-full object-cover"
              />
            </div>

            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2.5">
                {product.images.map((imageUrl, index) => (
                  <button
                    key={`${imageUrl}-${index}`}
                    type="button"
                    onClick={() => setSelectedImageIndex(index)}
                    className={cn(
                      "overflow-hidden rounded-lg border-2 transition-all",
                      index === selectedImageIndex
                        ? "border-blue-600 ring-2 ring-blue-100"
                        : "border-slate-200 hover:border-slate-300",
                    )}
                  >
                    <img
                      src={imageUrl}
                      alt={`${product.name} thumbnail ${index + 1}`}
                      className="aspect-square w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Product Specifications & Pricing */}
        <div className="space-y-6 lg:col-span-7">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>Product Specifications</CardTitle>
                  <CardDescription>{categoryPath}</CardDescription>
                </div>
                <div className="flex items-center gap-2">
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
                  <Badge variant={stockBadge.variant}>{stockBadge.label}</Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <p className="text-sm leading-relaxed text-slate-600">
                {product.description}
              </p>

              <dl className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-medium text-slate-500">
                    Selling Price
                  </dt>
                  <dd className="mt-1 flex items-baseline gap-2">
                    <span className="text-lg font-semibold text-slate-900">
                      {formatCurrency(product.discountPrice ?? product.price)}
                    </span>
                    {product.discountPrice && (
                      <>
                        <span className="text-xs text-slate-400 line-through">
                          {formatCurrency(product.price)}
                        </span>
                        <Badge variant="success">{discountPercentage}% off</Badge>
                      </>
                    )}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs font-medium text-slate-500">Brand</dt>
                  <dd className="mt-1 text-sm font-semibold text-slate-900">
                    {product.brand}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs font-medium text-slate-500">
                    Tax Configuration
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-slate-900">
                    {product.tax.ratePercent}% GST ·{" "}
                    {product.tax.taxInclusive ? "Inclusive" : "Exclusive"}
                    {product.tax.hsnCode && ` · HSN ${product.tax.hsnCode}`}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs font-medium text-slate-500">
                    Inventory & Warehouse
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-slate-900">
                    {effectiveStock} units · {product.stock.warehouse} (alert ≤{" "}
                    {product.stock.lowStockThreshold})
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          {/* Variants */}
          <Card>
            <CardHeader>
              <CardTitle>Variants ({product.variants.length})</CardTitle>
              <CardDescription>
                Variant-level SKUs, pricing, and available stock.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {product.variants.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Single-SKU product with no separate variants configured.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                    <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase">
                      <tr>
                        <th scope="col" className="px-4 py-2.5">
                          Variant
                        </th>
                        <th scope="col" className="px-4 py-2.5">
                          SKU
                        </th>
                        <th scope="col" className="px-4 py-2.5">
                          Price
                        </th>
                        <th scope="col" className="px-4 py-2.5">
                          Stock
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {product.variants.map((variant) => (
                        <tr key={variant.id}>
                          <td className="px-4 py-2.5 font-medium text-slate-900">
                            {variant.name}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-xs text-slate-600">
                            {variant.sku}
                          </td>
                          <td className="px-4 py-2.5 font-medium text-slate-900">
                            {formatCurrency(variant.price)}
                          </td>
                          <td className="px-4 py-2.5 text-slate-700">
                            {variant.stock} units
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Delete product"
        description={`Are you sure you want to delete "${product.name}" (${product.sku})?`}
        confirmLabel="Delete product"
        isLoading={isDeleting}
        errorMessage={deleteError}
        onConfirm={handleConfirmDelete}
        onClose={() => {
          setDeleteError(null);
          setIsDeleteOpen(false);
        }}
      />
    </div>
  );
}

