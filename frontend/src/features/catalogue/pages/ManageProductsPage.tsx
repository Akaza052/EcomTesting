import { useCallback, useEffect, useState, type FormEvent } from "react";
import { isAxiosError } from "../services/api";
import type { Brand } from "../components/BrandList";
import type { Category } from "../components/CategoryList";
import {
  catalogueService,
  type ProductImageRecord,
  type ProductImageWriteInput,
  type ProductRecord,
  type ProductWriteInput,
} from "../services/catalogue.service";

type ProductForm = {
  name: string;
  slug: string;
  sku: string;
  price: string;
  description: string;
  shortDescription: string;
  categoryId: string;
  brandId: string;
  status: ProductRecord["status"];
  salePrice: string;
  costPrice: string;
  taxRate: string;
  weight: string;
  isFeatured: boolean;
  isTrending: boolean;
};

type ImageForm = {
  imageUrl: string;
  altText: string;
  sortOrder: string;
  isPrimary: boolean;
};

const emptyForm = (): ProductForm => ({
  name: "",
  slug: "",
  sku: "",
  price: "",
  description: "",
  shortDescription: "",
  categoryId: "",
  brandId: "",
  status: "ACTIVE",
  salePrice: "",
  costPrice: "",
  taxRate: "",
  weight: "",
  isFeatured: false,
  isTrending: false,
});

const emptyImageForm = (): ImageForm => ({
  imageUrl: "",
  altText: "",
  sortOrder: "0",
  isPrimary: false,
});

function getErrorMessage(error: unknown, fallback: string) {
  if (isAxiosError(error)) {
    return error.response?.data?.message || fallback;
  }

  return error instanceof Error ? error.message : fallback;
}

function optionalNumber(value: string, label: string): number | null {
  if (!value.trim()) {
    return null;
  }

  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new Error(`${label} must be a non-negative number.`);
  }

  return parsed;
}

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function ManageProductsPage() {
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [imageProduct, setImageProduct] = useState<ProductRecord | null>(null);
  const [productImages, setProductImages] = useState<ProductImageRecord[]>([]);
  const [selectedImageFiles, setSelectedImageFiles] = useState<File[]>([]);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [imageForm, setImageForm] = useState<ImageForm>(emptyImageForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingImageId, setEditingImageId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [imagesLoading, setImagesLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savingImage, setSavingImage] = useState(false);
  const [busyProductId, setBusyProductId] = useState<string | null>(null);
  const [busyImageId, setBusyImageId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [imageNotice, setImageNotice] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [productResponse, categoryResponse, brandResponse] =
        await Promise.all([
          catalogueService.getProducts(),
          catalogueService.getCategories(),
          catalogueService.getBrands(),
        ]);

      if (
        !productResponse.data.success ||
        !Array.isArray(productResponse.data.data) ||
        !categoryResponse.data.success ||
        !Array.isArray(categoryResponse.data.data) ||
        !brandResponse.data.success ||
        !Array.isArray(brandResponse.data.data)
      ) {
        throw new Error("The server returned an invalid product-management response.");
      }

      setError(null);
      setProducts(productResponse.data.data);
      setCategories(categoryResponse.data.data);
      setBrands(brandResponse.data.data);
    } catch (loadError) {
      setError(getErrorMessage(loadError, "Unable to load product management data."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const loadProductImages = async (productId: string) => {
    setImagesLoading(true);
    setImageError(null);

    try {
      const response = await catalogueService.getProductImages(productId);
      if (
        !response.data.success ||
        !Array.isArray(response.data.data)
      ) {
        throw new Error("The server returned an invalid image response.");
      }

      setProductImages(response.data.data);
      if (response.data.data.length === 0) {
        setImageForm((current) => ({ ...current, isPrimary: true }));
      }
    } catch (loadError) {
      setImageError(getErrorMessage(loadError, "Unable to load product images."));
    } finally {
      setImagesLoading(false);
    }
  };

  const openImageManager = (product: ProductRecord) => {
    setImageProduct(product);
    setProductImages([]);
    setSelectedImageFiles([]);
    setImageForm(emptyImageForm());
    setEditingImageId(null);
    setImageNotice(null);
    void loadProductImages(product.id);
  };

  const editImage = (image: ProductImageRecord) => {
    setEditingImageId(image.id);
    setImageForm({
      imageUrl: image.url,
      altText: image.altText ?? "",
      sortOrder: String(image.sortOrder),
      isPrimary: image.isPrimary,
    });
    setImageError(null);
    setImageNotice(null);
  };

  const resetImageForm = () => {
    setImageForm(emptyImageForm());
    setEditingImageId(null);
    setImageError(null);
    setImageNotice(null);
  };

  const handleImageSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!imageProduct) {
      return;
    }

    const sortOrder = Number(imageForm.sortOrder);
    if (!imageForm.imageUrl.trim()) {
      setImageError("Image URL is required.");
      return;
    }
    if (!Number.isInteger(sortOrder) || sortOrder < 0) {
      setImageError("Sort order must be a non-negative whole number.");
      return;
    }

    const image: ProductImageWriteInput = {
      imageUrl: imageForm.imageUrl.trim(),
      altText: imageForm.altText.trim() || null,
      sortOrder,
      isPrimary: imageForm.isPrimary,
    };

    setSavingImage(true);
    setImageError(null);
    setImageNotice(null);

    try {
      if (image.isPrimary) {
        for (const existingImage of productImages) {
          if (existingImage.isPrimary && existingImage.id !== editingImageId) {
            await catalogueService.updateProductImage(
              imageProduct.id,
              existingImage.id,
              { isPrimary: false }
            );
          }
        }
      }

      if (editingImageId) {
        await catalogueService.updateProductImage(
          imageProduct.id,
          editingImageId,
          image
        );
        setImageNotice("Product image updated.");
      } else {
        await catalogueService.createProductImage(imageProduct.id, image);
        setImageNotice("Product image added.");
      }

      setImageForm(emptyImageForm());
      setEditingImageId(null);
      setLoading(true);
      await Promise.all([
        loadProductImages(imageProduct.id),
        loadData(),
      ]);
    } catch (saveError) {
      setImageError(getErrorMessage(saveError, "Unable to save this image."));
    } finally {
      setSavingImage(false);
    }
  };

  const handleImageUpload = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const uploadForm = event.currentTarget;
    if (!imageProduct) {
      return;
    }

    if (selectedImageFiles.length === 0 || selectedImageFiles.length > 10) {
      setImageError("Choose between 1 and 10 images to upload.");
      return;
    }

    const supportedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
    if (
      selectedImageFiles.some(
        (file) => !supportedTypes.has(file.type) || file.size > 5 * 1024 * 1024
      )
    ) {
      setImageError("Use JPEG, PNG, or WebP images no larger than 5 MB each.");
      return;
    }

    const productId = imageProduct.id;
    const formData = new FormData();
    selectedImageFiles.forEach((file) => formData.append("images", file));
    if (productImages.length === 0) {
      formData.append("isPrimary", "true");
    }

    setSavingImage(true);
    setImageError(null);
    setImageNotice(null);

    try {
      await catalogueService.uploadProductImages(productId, formData);
      setImageNotice("Product images uploaded.");
      setSelectedImageFiles([]);
      setLoading(true);
      uploadForm.reset();
      await Promise.all([loadProductImages(productId), loadData()]);
    } catch (uploadError) {
      setImageError(getErrorMessage(uploadError, "Unable to upload these images."));
    } finally {
      setSavingImage(false);
    }
  };

  const handleDeleteImage = async (image: ProductImageRecord) => {
    if (!imageProduct || !window.confirm("Delete this product image?")) {
      return;
    }

    setBusyImageId(image.id);
    setImageError(null);
    setImageNotice(null);

    try {
      await catalogueService.deleteProductImage(imageProduct.id, image.id);
      setImageNotice("Product image deleted.");
      setLoading(true);
      await Promise.all([
        loadProductImages(imageProduct.id),
        loadData(),
      ]);
    } catch (deleteError) {
      setImageError(getErrorMessage(deleteError, "Unable to delete this image."));
    } finally {
      setBusyImageId(null);
    }
  };

  const resetForm = () => {
    setForm(emptyForm());
    setEditingId(null);
    setNotice(null);
  };

  const startEditing = (product: ProductRecord) => {
    setEditingId(product.id);
    setNotice(null);
    setError(null);
    setForm({
      name: product.name,
      slug: product.slug,
      sku: product.sku,
      price: String(product.price),
      description: product.description ?? "",
      shortDescription: product.shortDescription ?? "",
      categoryId: product.categoryId ?? "",
      brandId: product.brandId ?? "",
      status: product.status,
      salePrice: product.salePrice == null ? "" : String(product.salePrice),
      costPrice: product.costPrice == null ? "" : String(product.costPrice),
      taxRate: product.taxRate == null ? "" : String(product.taxRate),
      weight: product.weight == null ? "" : String(product.weight),
      isFeatured: product.isFeatured ?? false,
      isTrending: product.isTrending ?? false,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setNotice(null);

    let product: ProductWriteInput;
    try {
      const price = optionalNumber(form.price, "Price");
      if (price === null) {
        setError("Price is required.");
        return;
      }

      product = {
        name: form.name.trim(),
        slug: form.slug.trim() || slugify(form.name),
        sku: form.sku.trim(),
        price,
        description: form.description.trim() || null,
        shortDescription: form.shortDescription.trim() || null,
        categoryId: form.categoryId,
        brandId: form.brandId,
        status: form.status,
        salePrice: optionalNumber(form.salePrice, "Sale price"),
        costPrice: optionalNumber(form.costPrice, "Cost price"),
        taxRate: optionalNumber(form.taxRate, "Tax rate"),
        weight: optionalNumber(form.weight, "Weight"),
        isFeatured: form.isFeatured,
        isTrending: form.isTrending,
      };
    } catch (validationError) {
      setError(getErrorMessage(validationError, "Check the product values."));
      return;
    }

    if (!product.name || !product.slug || !product.sku) {
      setError("Name, slug, and SKU are required.");
      return;
    }

    if (!product.categoryId || !product.brandId) {
      setError("Choose a category and brand.");
      return;
    }

    try {
      setSaving(true);

      if (editingId) {
        await catalogueService.updateProduct(editingId, product);
        resetForm();
        setNotice("Product updated.");
      } else {
        await catalogueService.createProduct(product);
        resetForm();
        setNotice("Product created.");
      }

      setLoading(true);
      await loadData();
    } catch (saveError) {
      setError(getErrorMessage(saveError, "Unable to save this product."));
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async (product: ProductRecord) => {
    if (!window.confirm(`Archive "${product.name}"?`)) {
      return;
    }

    setBusyProductId(product.id);
    setError(null);
    setNotice(null);

    try {
      await catalogueService.deleteProduct(product.id);
      setNotice("Product archived.");
      setLoading(true);
      await loadData();
    } catch (deleteError) {
      setError(getErrorMessage(deleteError, "Unable to archive this product."));
    } finally {
      setBusyProductId(null);
    }
  };

  return (
    <main className="manage-products">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Catalogue management</p>
          <h1>Products</h1>
        </div>
        <p>Create, update, or archive products in the catalogue.</p>
      </div>

      {error && <p className="form-message form-message--error" role="alert">{error}</p>}
      {notice && <p className="form-message form-message--success" role="status">{notice}</p>}

      <section className="admin-form-section">
        <h2>{editingId ? "Edit product" : "Add a product"}</h2>
        <form className="product-form" onSubmit={(event) => void handleSubmit(event)}>
          <label>
            Name
            <input
              required
              value={form.name}
              onChange={(event) => {
                const name = event.target.value;
                setForm((current) => ({
                  ...current,
                  name,
                  slug:
                    !current.slug || current.slug === slugify(current.name)
                      ? slugify(name)
                      : current.slug,
                }));
              }}
            />
          </label>
          <label>
            Slug
            <input
              required
              value={form.slug}
              onChange={(event) =>
                setForm((current) => ({ ...current, slug: event.target.value }))
              }
            />
          </label>
          <label>
            SKU
            <input
              required
              value={form.sku}
              onChange={(event) =>
                setForm((current) => ({ ...current, sku: event.target.value }))
              }
            />
          </label>
          <label>
            Price
            <input
              required
              min="0"
              step="0.01"
              type="number"
              value={form.price}
              onChange={(event) =>
                setForm((current) => ({ ...current, price: event.target.value }))
              }
            />
          </label>
          <label>
            Sale price
            <input
              min="0"
              step="0.01"
              type="number"
              value={form.salePrice}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  salePrice: event.target.value,
                }))
              }
            />
          </label>
          <label>
            Cost price
            <input
              min="0"
              step="0.01"
              type="number"
              value={form.costPrice}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  costPrice: event.target.value,
                }))
              }
            />
          </label>
          <label>
            Category
            <select
              required
              value={form.categoryId}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  categoryId: event.target.value,
                }))
              }
            >
              <option value="">Choose category</option>
              {categories
                .filter((category) => category.isActive)
                .map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
            </select>
          </label>
          <label>
            Brand
            <select
              required
              value={form.brandId}
              onChange={(event) =>
                setForm((current) => ({ ...current, brandId: event.target.value }))
              }
            >
              <option value="">Choose brand</option>
              {brands
                .filter((brand) => brand.isActive)
                .map((brand) => (
                  <option key={brand.id} value={brand.id}>
                    {brand.name}
                  </option>
                ))}
            </select>
          </label>
          <label>
            Status
            <select
              value={form.status}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  status: event.target.value as ProductRecord["status"],
                }))
              }
            >
              <option value="ACTIVE">Active</option>
              <option value="DRAFT">Draft</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </label>
          <label>
            Tax rate
            <input
              min="0"
              step="0.01"
              type="number"
              value={form.taxRate}
              onChange={(event) =>
                setForm((current) => ({ ...current, taxRate: event.target.value }))
              }
            />
          </label>
          <label>
            Weight
            <input
              min="0"
              step="0.001"
              type="number"
              value={form.weight}
              onChange={(event) =>
                setForm((current) => ({ ...current, weight: event.target.value }))
              }
            />
          </label>
          <label className="product-form__wide">
            Short description
            <input
              value={form.shortDescription}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  shortDescription: event.target.value,
                }))
              }
            />
          </label>
          <label className="product-form__wide">
            Description
            <textarea
              rows={4}
              value={form.description}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  description: event.target.value,
                }))
              }
            />
          </label>
          <div className="product-form__flags product-form__wide">
            <label>
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    isFeatured: event.target.checked,
                  }))
                }
              />
              Featured
            </label>
            <label>
              <input
                type="checkbox"
                checked={form.isTrending}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    isTrending: event.target.checked,
                  }))
                }
              />
              Trending
            </label>
          </div>
          <div className="product-form__actions product-form__wide">
            <button type="submit" disabled={saving}>
              {saving ? "Saving..." : editingId ? "Save changes" : "Add product"}
            </button>
            {editingId && (
              <button type="button" className="button-secondary" onClick={resetForm}>
                Cancel edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="admin-list-section">
        <div className="section-heading">
          <h2>Product catalogue</h2>
          <button
            type="button"
            className="button-secondary"
            onClick={() => {
              setLoading(true);
              setError(null);
              void loadData();
            }}
          >
            Refresh
          </button>
        </div>

        {loading && <p>Loading products...</p>}
        {!loading && products.length === 0 && <p>No products found.</p>}
        {!loading && products.length > 0 && (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category / Brand</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>
                      {product.images?.[0] && (
                        <img
                          className="admin-product-thumb"
                          src={product.images.find((image) => image.isPrimary)?.url ?? product.images[0].url}
                          alt={product.images.find((image) => image.isPrimary)?.altText ?? product.name}
                        />
                      )}
                      <strong>{product.name}</strong>
                      <span className="admin-table__subtext">{product.sku}</span>
                    </td>
                    <td>
                      {product.category?.name ?? "—"}
                      <span className="admin-table__subtext">
                        {product.brand?.name ?? "No brand"}
                      </span>
                    </td>
                    <td>₹{Number(product.price).toFixed(2)}</td>
                    <td>
                      <span className={`status-pill status-pill--${product.status.toLowerCase()}`}>
                        {product.status}
                      </span>
                    </td>
                    <td className="admin-table__actions">
                      <button
                        type="button"
                        className="button-secondary"
                        onClick={() => startEditing(product)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="button-secondary"
                        onClick={() => openImageManager(product)}
                      >
                        Images
                      </button>
                      <button
                        type="button"
                        className="button-danger"
                        disabled={busyProductId === product.id}
                        onClick={() => void handleArchive(product)}
                      >
                        {busyProductId === product.id ? "Archiving..." : "Archive"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {imageProduct && (
        <section className="image-manager">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Media</p>
              <h2>Images for {imageProduct.name}</h2>
            </div>
            <button
              type="button"
              className="button-secondary"
              onClick={() => setImageProduct(null)}
            >
              Close
            </button>
          </div>

          {imageError && (
            <p className="form-message form-message--error" role="alert">
              {imageError}
            </p>
          )}
          {imageNotice && (
            <p className="form-message form-message--success" role="status">
              {imageNotice}
            </p>
          )}

          <form
            className="image-upload-form"
            onSubmit={(event) => void handleImageUpload(event)}
          >
            <label>
              Upload images from your device
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                disabled={savingImage || imagesLoading}
                onChange={(event) =>
                  setSelectedImageFiles(
                    Array.from(event.currentTarget.files ?? [])
                  )
                }
              />
            </label>
            <p>Up to 10 JPEG, PNG, or WebP images; 5 MB maximum per image.</p>
            {selectedImageFiles.length > 0 && (
              <p>{selectedImageFiles.map((file) => file.name).join(", ")}</p>
            )}
            <button
              type="submit"
              disabled={
                savingImage || imagesLoading || selectedImageFiles.length === 0
              }
            >
              {savingImage ? "Uploading..." : "Upload selected images"}
            </button>
          </form>

          <form
            className="image-form"
            onSubmit={(event) => void handleImageSubmit(event)}
          >
            <label>
              Image URL
              <input
                required
                value={imageForm.imageUrl}
                placeholder="https://example.com/product-image.jpg"
                onChange={(event) =>
                  setImageForm((current) => ({
                    ...current,
                    imageUrl: event.target.value,
                  }))
                }
              />
            </label>
            <label>
              Alt text
              <input
                value={imageForm.altText}
                onChange={(event) =>
                  setImageForm((current) => ({
                    ...current,
                    altText: event.target.value,
                  }))
                }
              />
            </label>
            <label>
              Sort order
              <input
                required
                min="0"
                step="1"
                type="number"
                value={imageForm.sortOrder}
                onChange={(event) =>
                  setImageForm((current) => ({
                    ...current,
                    sortOrder: event.target.value,
                  }))
                }
              />
            </label>
            <label className="image-form__primary">
              <input
                type="checkbox"
                checked={imageForm.isPrimary}
                onChange={(event) =>
                  setImageForm((current) => ({
                    ...current,
                    isPrimary: event.target.checked,
                  }))
                }
              />
              Primary image
            </label>
            {imageForm.imageUrl && (
              <img
                className="image-form__preview"
                src={imageForm.imageUrl}
                alt={imageForm.altText || "Product image preview"}
              />
            )}
            <div className="image-form__actions">
              <button type="submit" disabled={savingImage}>
                {savingImage
                  ? "Saving..."
                  : editingImageId
                    ? "Save image"
                    : "Add image"}
              </button>
              {editingImageId && (
                <button
                  type="button"
                  className="button-secondary"
                  onClick={resetImageForm}
                >
                  Cancel edit
                </button>
              )}
            </div>
          </form>

          {imagesLoading && <p>Loading images...</p>}
          {!imagesLoading && productImages.length === 0 && (
            <p>No images added for this product.</p>
          )}
          {!imagesLoading && productImages.length > 0 && (
            <div className="image-list">
              {productImages.map((image) => (
                <article className="image-list__item" key={image.id}>
                  <img src={image.url} alt={image.altText || imageProduct.name} />
                  <div>
                    <strong>{image.altText || "Product image"}</strong>
                    <span>Order {image.sortOrder}</span>
                    {image.isPrimary && (
                      <span className="status-pill status-pill--active">
                        Primary
                      </span>
                    )}
                  </div>
                  <div className="image-list__actions">
                    <button
                      type="button"
                      className="button-secondary"
                      onClick={() => editImage(image)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="button-danger"
                      disabled={busyImageId === image.id}
                      onClick={() => void handleDeleteImage(image)}
                    >
                      {busyImageId === image.id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  );
}

export default ManageProductsPage;

