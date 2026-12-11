import { zodResolver } from "@hookform/resolvers/zod";
import {
  ImagePlus,
  Plus,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import { useState, type ChangeEvent } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { Alert } from "@/components/feedback/Alert";
import { FormField } from "@/components/forms/FormField";
import { SelectField } from "@/components/forms/SelectField";
import { TextareaField } from "@/components/forms/TextareaField";
import { TextInput } from "@/components/forms/TextInput";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { getCategoryPathLabel } from "@/features/catalogue/utils/catalogueHelpers";
import {
  productFormSchema,
  type ProductFormValues,
} from "@/schemas/catalogue.schema";
import { PRESET_PRODUCT_IMAGES } from "@/services/mockCatalogueData";
import { useCatalogueStore } from "@/stores/catalogueStore";
import type { Product, ProductInput } from "@/types/catalogue.types";

interface ProductFormProps {
  initialProduct?: Product;
  submitLabel: string;
  submittingLabel: string;
  errorMessage?: string | null;
  onCancel: () => void;
  onSubmitProduct: (input: ProductInput) => Promise<void>;
}

const TAX_RATE_OPTIONS = [
  { value: "0", label: "0% (Exempt)" },
  { value: "5", label: "5% GST" },
  { value: "12", label: "12% GST" },
  { value: "18", label: "18% GST" },
  { value: "28", label: "28% GST" },
];

const WAREHOUSE_OPTIONS = [
  { value: "BLR-North Hub", label: "BLR-North Hub" },
  { value: "MUM-Central", label: "MUM-Central" },
  { value: "DEL-NCR Hub", label: "DEL-NCR Hub" },
  { value: "HYD-South Hub", label: "HYD-South Hub" },
];

export function ProductForm({
  initialProduct,
  submitLabel,
  submittingLabel,
  errorMessage = null,
  onCancel,
  onSubmitProduct,
}: ProductFormProps) {
  const categories = useCatalogueStore((state) => state.categories);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [imageUrlError, setImageUrlError] = useState<string | null>(null);

  const categoryOptions = categories.map((cat) => ({
    value: cat.id,
    label: `${getCategoryPathLabel(cat.id, categories)}${
      cat.status === "Inactive" ? " (Inactive)" : ""
    }`,
  }));

  const defaultValues: ProductFormValues = initialProduct
    ? {
        name: initialProduct.name,
        sku: initialProduct.sku,
        description: initialProduct.description,
        brand: initialProduct.brand,
        categoryId: initialProduct.categoryId,
        images: initialProduct.images,
        price: initialProduct.price,
        discountPrice: initialProduct.discountPrice,
        taxRatePercent: initialProduct.tax.ratePercent,
        hsnCode: initialProduct.tax.hsnCode,
        taxInclusive: initialProduct.tax.taxInclusive,
        status: initialProduct.status,
        stockQuantity: initialProduct.stock.quantity,
        lowStockThreshold: initialProduct.stock.lowStockThreshold,
        warehouse: initialProduct.stock.warehouse,
        trackInventory: initialProduct.stock.trackInventory,
        variants: initialProduct.variants,
      }
    : {
        name: "",
        sku: "",
        description: "",
        brand: "",
        categoryId: categories[0]?.id ?? "",
        images: [PRESET_PRODUCT_IMAGES[0].url],
        price: 0,
        discountPrice: null,
        taxRatePercent: 18,
        hsnCode: "",
        taxInclusive: true,
        status: "Active",
        stockQuantity: 0,
        lowStockThreshold: 10,
        warehouse: "BLR-North Hub",
        trackInventory: true,
        variants: [],
      };

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues,
  });

  const { fields: variantFields, append, remove } = useFieldArray({
    control,
    name: "variants",
  });

  const images = watch("images");

  function handleAddImageUrl() {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) {
      setImageUrlError("Enter an image URL before adding.");
      return;
    }
    if (
      !trimmed.startsWith("http://") &&
      !trimmed.startsWith("https://") &&
      !trimmed.startsWith("data:image/") &&
      !trimmed.startsWith("/")
    ) {
      setImageUrlError("Image URL must start with http://, https://, or /.");
      return;
    }
    setImageUrlError(null);
    setValue("images", [...images, trimmed], { shouldValidate: true });
    setImageUrlInput("");
  }

  function handleFileUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setValue("images", [...images, reader.result], {
          shouldValidate: true,
        });
      }
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  }

  function handleRemoveImage(index: number) {
    const updated = images.filter((_, idx) => idx !== index);
    setValue("images", updated, { shouldValidate: true });
  }

  function handleSetPrimaryImage(index: number) {
    if (index === 0 || index >= images.length) return;
    const target = images[index];
    const reordered = [target, ...images.filter((_, idx) => idx !== index)];
    setValue("images", reordered, { shouldValidate: true });
  }

  function handleAddVariant() {
    const baseSku = watch("sku").trim() || "SKU";
    const basePrice = Number(watch("discountPrice") || watch("price") || 999);
    append({
      id: `var_${Date.now()}_${variantFields.length}`,
      name: "",
      sku: `${baseSku}-V${variantFields.length + 1}`,
      price: basePrice > 0 ? basePrice : 999,
      stock: 10,
    });
  }

  async function handleFormSubmit(values: ProductFormValues) {
    const input: ProductInput = {
      name: values.name,
      sku: values.sku,
      description: values.description,
      brand: values.brand,
      categoryId: values.categoryId,
      images: values.images,
      price: values.price,
      discountPrice:
        values.discountPrice !== null && values.discountPrice > 0
          ? values.discountPrice
          : null,
      tax: {
        ratePercent: values.taxRatePercent,
        hsnCode: values.hsnCode,
        taxInclusive: values.taxInclusive,
      },
      status: values.status,
      variants: values.variants,
      stock: {
        quantity: values.stockQuantity,
        lowStockThreshold: values.lowStockThreshold,
        warehouse: values.warehouse,
        trackInventory: values.trackInventory,
      },
    };

    await onSubmitProduct(input);
  }

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      noValidate
      className="space-y-6"
    >
      {errorMessage && (
        <Alert variant="error" title="Could not save product">
          {errorMessage}
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left main column */}
        <div className="space-y-6 lg:col-span-8">
          {/* Basic Details */}
          <Card>
            <CardHeader>
              <CardTitle>General Information</CardTitle>
              <CardDescription>
                Core catalogue details displayed across storefront and orders.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                id="product-name"
                label="Product name"
                required
                error={errors.name?.message}
              >
                <TextInput
                  id="product-name"
                  placeholder="e.g. AeroPulse ANC Headphones"
                  hasError={Boolean(errors.name)}
                  disabled={isSubmitting}
                  {...register("name")}
                />
              </FormField>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  id="product-sku"
                  label="SKU"
                  required
                  error={errors.sku?.message}
                >
                  <TextInput
                    id="product-sku"
                    placeholder="e.g. AUD-1042"
                    hasError={Boolean(errors.sku)}
                    disabled={isSubmitting}
                    {...register("sku")}
                  />
                </FormField>

                <FormField
                  id="product-brand"
                  label="Brand"
                  required
                  error={errors.brand?.message}
                >
                  <TextInput
                    id="product-brand"
                    placeholder="e.g. AeroPulse"
                    hasError={Boolean(errors.brand)}
                    disabled={isSubmitting}
                    {...register("brand")}
                  />
                </FormField>
              </div>

              <FormField
                id="product-description"
                label="Description"
                required
                error={errors.description?.message}
              >
                <TextareaField
                  id="product-description"
                  rows={4}
                  placeholder="Describe key features, materials, and technical specifications..."
                  hasError={Boolean(errors.description)}
                  disabled={isSubmitting}
                  {...register("description")}
                />
              </FormField>
            </CardContent>
          </Card>

          {/* Product Images */}
          <Card>
            <CardHeader>
              <CardTitle>Product Images</CardTitle>
              <CardDescription>
                Add one or more product images. The first image serves as the
                primary thumbnail.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="flex-1">
                  <TextInput
                    aria-label="Product image URL"
                    value={imageUrlInput}
                    onChange={(event) => setImageUrlInput(event.target.value)}
                    placeholder="Paste image URL (https://...)"
                    hasError={Boolean(imageUrlError || errors.images)}
                    disabled={isSubmitting}
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleAddImageUrl}
                  disabled={isSubmitting}
                  leftIcon={<ImagePlus className="h-4 w-4" />}
                >
                  Add URL
                </Button>
                <label className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50">
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handleFileUpload}
                    disabled={isSubmitting}
                  />
                </label>
              </div>

              {imageUrlError && (
                <p role="alert" className="text-xs font-medium text-red-600">
                  {imageUrlError}
                </p>
              )}
              {errors.images?.message && (
                <p role="alert" className="text-xs font-medium text-red-600">
                  {errors.images.message}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-500">Quick presets:</span>
                {PRESET_PRODUCT_IMAGES.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      setValue("images", [...images, preset.url], {
                        shouldValidate: true,
                      })
                    }
                    className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                  >
                    + {preset.label}
                  </button>
                ))}
              </div>

              {images.length > 0 && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {images.map((url, index) => (
                    <div
                      key={`${url}-${index}`}
                      className="group relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                    >
                      <img
                        src={url}
                        alt={`Product preview ${index + 1}`}
                        className="aspect-square w-full object-cover"
                      />
                      <div className="flex items-center justify-between gap-1 border-t border-slate-200 bg-white px-2 py-1.5">
                        {index === 0 ? (
                          <Badge variant="info">Primary</Badge>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSetPrimaryImage(index)}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 hover:text-blue-600"
                          >
                            <Star className="h-3 w-3" aria-hidden="true" />
                            Set primary
                          </button>
                        )}
                        <button
                          type="button"
                          aria-label={`Remove image ${index + 1}`}
                          onClick={() => handleRemoveImage(index)}
                          className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Variants */}
          <Card>
            <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>Variants</CardTitle>
                <CardDescription>
                  Optional size, color, or pack variants with individual SKU,
                  price, and stock.
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddVariant}
                disabled={isSubmitting}
                leftIcon={<Plus className="h-3.5 w-3.5" />}
              >
                Add Variant
              </Button>
            </CardHeader>
            <CardContent>
              {variantFields.length === 0 ? (
                <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-4 py-5 text-center text-xs text-slate-500">
                  No variants added. Base product SKU, price, and stock will be
                  used.
                </p>
              ) : (
                <div className="space-y-4">
                  {variantFields.map((field, index) => (
                    <div
                      key={field.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-700">
                          Variant #{index + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => remove(index)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Remove
                        </button>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-4">
                        <FormField
                          id={`variant-name-${index}`}
                          label="Variant name"
                          required
                          error={errors.variants?.[index]?.name?.message}
                        >
                          <TextInput
                            id={`variant-name-${index}`}
                            placeholder="e.g. Black / L"
                            hasError={Boolean(errors.variants?.[index]?.name)}
                            disabled={isSubmitting}
                            {...register(`variants.${index}.name`)}
                          />
                        </FormField>

                        <FormField
                          id={`variant-sku-${index}`}
                          label="Variant SKU"
                          required
                          error={errors.variants?.[index]?.sku?.message}
                        >
                          <TextInput
                            id={`variant-sku-${index}`}
                            placeholder="e.g. SKU-BLK-L"
                            hasError={Boolean(errors.variants?.[index]?.sku)}
                            disabled={isSubmitting}
                            {...register(`variants.${index}.sku`)}
                          />
                        </FormField>

                        <FormField
                          id={`variant-price-${index}`}
                          label="Price (₹)"
                          required
                          error={errors.variants?.[index]?.price?.message}
                        >
                          <TextInput
                            id={`variant-price-${index}`}
                            type="number"
                            min={1}
                            step="1"
                            hasError={Boolean(errors.variants?.[index]?.price)}
                            disabled={isSubmitting}
                            {...register(`variants.${index}.price`, {
                              valueAsNumber: true,
                            })}
                          />
                        </FormField>

                        <FormField
                          id={`variant-stock-${index}`}
                          label="Stock"
                          required
                          error={errors.variants?.[index]?.stock?.message}
                        >
                          <TextInput
                            id={`variant-stock-${index}`}
                            type="number"
                            min={0}
                            step="1"
                            hasError={Boolean(errors.variants?.[index]?.stock)}
                            disabled={isSubmitting}
                            {...register(`variants.${index}.stock`, {
                              valueAsNumber: true,
                            })}
                          />
                        </FormField>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right sidebar column */}
        <div className="space-y-6 lg:col-span-4">
          {/* Status & Category */}
          <Card>
            <CardHeader>
              <CardTitle>Organization & Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                id="product-status"
                label="Product status"
                required
                error={errors.status?.message}
              >
                <SelectField
                  id="product-status"
                  options={[
                    { value: "Active", label: "Active" },
                    { value: "Draft", label: "Draft" },
                    { value: "Archived", label: "Archived" },
                  ]}
                  hasError={Boolean(errors.status)}
                  disabled={isSubmitting}
                  {...register("status")}
                />
              </FormField>

              <FormField
                id="product-category"
                label="Category"
                required
                error={errors.categoryId?.message}
              >
                <SelectField
                  id="product-category"
                  placeholder="Select category"
                  options={categoryOptions}
                  hasError={Boolean(errors.categoryId)}
                  disabled={isSubmitting}
                  {...register("categoryId")}
                />
              </FormField>
            </CardContent>
          </Card>

          {/* Pricing & Tax */}
          <Card>
            <CardHeader>
              <CardTitle>Pricing & Tax</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                id="product-price"
                label="Regular price (₹)"
                required
                error={errors.price?.message}
              >
                <TextInput
                  id="product-price"
                  type="number"
                  min={1}
                  step="1"
                  placeholder="0"
                  hasError={Boolean(errors.price)}
                  disabled={isSubmitting}
                  {...register("price", { valueAsNumber: true })}
                />
              </FormField>

              <FormField
                id="product-discount-price"
                label="Discount price (₹)"
                hint="Leave blank if no promotional discount applies"
                error={errors.discountPrice?.message}
              >
                <TextInput
                  id="product-discount-price"
                  type="number"
                  min={0}
                  step="1"
                  placeholder="Optional"
                  hasError={Boolean(errors.discountPrice)}
                  disabled={isSubmitting}
                  {...register("discountPrice", {
                    setValueAs: (value: string) =>
                      value === "" || value === null || value === undefined
                        ? null
                        : Number(value),
                  })}
                />
              </FormField>

              <div className="grid gap-3 sm:grid-cols-2">
                <FormField
                  id="product-tax-rate"
                  label="Tax rate"
                  required
                  error={errors.taxRatePercent?.message}
                >
                  <SelectField
                    id="product-tax-rate"
                    options={TAX_RATE_OPTIONS}
                    hasError={Boolean(errors.taxRatePercent)}
                    disabled={isSubmitting}
                    {...register("taxRatePercent", { valueAsNumber: true })}
                  />
                </FormField>

                <FormField
                  id="product-hsn"
                  label="HSN / SAC code"
                  error={errors.hsnCode?.message}
                >
                  <TextInput
                    id="product-hsn"
                    placeholder="e.g. 85183000"
                    hasError={Boolean(errors.hsnCode)}
                    disabled={isSubmitting}
                    {...register("hsnCode")}
                  />
                </FormField>
              </div>

              <Checkbox
                id="product-tax-inclusive"
                label="Price is tax-inclusive"
                description="Storefront displays final GST-inclusive price."
                disabled={isSubmitting}
                {...register("taxInclusive")}
              />
            </CardContent>
          </Card>

          {/* Stock Information */}
          <Card>
            <CardHeader>
              <CardTitle>Stock Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <FormField
                  id="product-stock-qty"
                  label="Base stock quantity"
                  required
                  error={errors.stockQuantity?.message}
                >
                  <TextInput
                    id="product-stock-qty"
                    type="number"
                    min={0}
                    step="1"
                    hasError={Boolean(errors.stockQuantity)}
                    disabled={isSubmitting}
                    {...register("stockQuantity", { valueAsNumber: true })}
                  />
                </FormField>

                <FormField
                  id="product-low-stock"
                  label="Low-stock threshold"
                  required
                  error={errors.lowStockThreshold?.message}
                >
                  <TextInput
                    id="product-low-stock"
                    type="number"
                    min={0}
                    step="1"
                    hasError={Boolean(errors.lowStockThreshold)}
                    disabled={isSubmitting}
                    {...register("lowStockThreshold", { valueAsNumber: true })}
                  />
                </FormField>
              </div>

              <FormField
                id="product-warehouse"
                label="Primary warehouse"
                required
                error={errors.warehouse?.message}
              >
                <SelectField
                  id="product-warehouse"
                  options={WAREHOUSE_OPTIONS}
                  hasError={Boolean(errors.warehouse)}
                  disabled={isSubmitting}
                  {...register("warehouse")}
                />
              </FormField>

              <Checkbox
                id="product-track-inventory"
                label="Track inventory levels"
                description="Trigger low-stock alerts when below threshold."
                disabled={isSubmitting}
                {...register("trackInventory")}
              />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Form Footer Actions */}
      <div className="flex flex-wrap items-center justify-end gap-3 rounded-xl border border-slate-200 bg-white px-6 py-4 shadow-xs">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          isLoading={isSubmitting}
          loadingText={submittingLabel}
        >
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

