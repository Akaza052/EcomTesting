import { ArrowLeft, Package } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { EmptyState } from "@/components/feedback/EmptyState";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/card";
import { ProductForm } from "@/features/catalogue/components/ProductForm";
import {
  MockCatalogueError,
  useCatalogueStore,
} from "@/stores/catalogueStore";
import type { ProductInput } from "@/types/catalogue.types";

export function AdminProductEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const products = useCatalogueStore((state) => state.products);
  const updateProduct = useCatalogueStore((state) => state.updateProduct);
  const product = products.find((item) => item.id === id);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!product) {
    return (
      <Card>
        <CardContent className="p-8">
          <EmptyState
            icon={<Package className="h-5 w-5" aria-hidden="true" />}
            title="Product not found"
            description="Cannot edit a product that does not exist or has been removed."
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

  async function handleUpdate(input: ProductInput) {
    if (!product) return;
    setErrorMessage(null);
    try {
      const updated = await updateProduct(product.id, input);
      navigate(`/admin/products/${updated.id}`, {
        replace: true,
        state: {
          flashMessage: `Product "${updated.name}" (${updated.sku}) updated successfully.`,
        },
      });
    } catch (error) {
      if (error instanceof MockCatalogueError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("Unable to update product. Please try again.");
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-900">
            Edit Product
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Updating <span className="font-medium text-slate-700">{product.name}</span>{" "}
            ({product.sku}).
          </p>
        </div>

        <Link to={`/admin/products/${product.id}`}>
          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={<ArrowLeft className="h-4 w-4" />}
          >
            Back to Details
          </Button>
        </Link>
      </div>

      <ProductForm
        initialProduct={product}
        submitLabel="Save Changes"
        submittingLabel="Saving changes..."
        errorMessage={errorMessage}
        onCancel={() => navigate(`/admin/products/${product.id}`)}
        onSubmitProduct={handleUpdate}
      />
    </div>
  );
}

