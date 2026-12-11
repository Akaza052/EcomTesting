import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { ProductForm } from "@/features/catalogue/components/ProductForm";
import {
  MockCatalogueError,
  useCatalogueStore,
} from "@/stores/catalogueStore";
import type { ProductInput } from "@/types/catalogue.types";

export function AdminProductCreatePage() {
  const navigate = useNavigate();
  const createProduct = useCatalogueStore((state) => state.createProduct);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleCreate(input: ProductInput) {
    setErrorMessage(null);
    try {
      const created = await createProduct(input);
      navigate("/admin/products", {
        replace: true,
        state: {
          flashMessage: `Product "${created.name}" (${created.sku}) was created.`,
        },
      });
    } catch (error) {
      if (error instanceof MockCatalogueError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("Unable to create product. Please try again.");
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-900">
            Add Product
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Create a new product with pricing, tax details, images, stock, and
            optional variants.
          </p>
        </div>

        <Link to="/admin/products">
          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={<ArrowLeft className="h-4 w-4" />}
          >
            Back to Products
          </Button>
        </Link>
      </div>

      <ProductForm
        submitLabel="Create Product"
        submittingLabel="Creating product..."
        errorMessage={errorMessage}
        onCancel={() => navigate("/admin/products")}
        onSubmitProduct={handleCreate}
      />
    </div>
  );
}

