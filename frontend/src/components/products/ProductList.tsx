
import { useEffect, useState, type FormEvent } from "react";
import {
  Search,
  Plus,
  Package,
  Pencil,
  Trash2,
  ImagePlus,
  Layers,
} from "lucide-react";

import ProductImageGallery from "../product-images/ProductImageGallery";
import ProductVariantManager from "../product-variants/ProductVariantManager";

interface Product {
  id: number;
  name: string;
  sku: string;
  description?: string | null;
  price: number;
  stock: number;
  categoryId?: number | null;
  category?: {
    name: string;
  };
}

interface ProductForm {
  name: string;
  sku: string;
  description: string;
  price: string;
  stock: string;
  categoryId: string;
}

const API_URL = "http://localhost:5000/api/v1/products";

const emptyForm: ProductForm = {
  name: "",
  sku: "",
  description: "",
  price: "",
  stock: "0",
  categoryId: "",
};

function ProductList() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  // Product Image Gallery state
  const [galleryProduct, setGalleryProduct] = useState<Product | null>(null);

  // Product Variant Manager state
  const [variantProduct, setVariantProduct] = useState<Product | null>(null);

  // Fetch products
  const fetchProducts = async () => {
    try {
      setError("");

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Unable to load products");
      }

      const result = await response.json();
      setProducts(result.data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchProducts();
  }, []);

  // Open Add Product modal
  const openAddModal = () => {
    setEditingProduct(null);
    setForm(emptyForm);
    setFormError("");
    setShowModal(true);
  };

  // Open Edit Product modal
  const openEditModal = (product: Product) => {
    setEditingProduct(product);

    setForm({
      name: product.name,
      sku: product.sku,
      description: product.description || "",
      price: String(product.price),
      stock: String(product.stock),
      categoryId: product.categoryId
        ? String(product.categoryId)
        : "",
    });

    setFormError("");
    setShowModal(true);
  };

  // Close Product modal
  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingProduct(null);
    setForm(emptyForm);
    setFormError("");
  };

  // Create or Update Product
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");

    const price = Number(form.price);
    const stock = Number(form.stock);

    if (!form.name.trim() || !form.sku.trim()) {
      setFormError("Product name and SKU are required.");
      return;
    }

    if (!form.price.trim() || !Number.isFinite(price) || price <= 0) {
      setFormError("Enter a valid price greater than zero.");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setFormError(
        "Stock must be a whole number greater than or equal to zero."
      );
      return;
    }

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      description: form.description.trim(),
      price,
      stock,
      categoryId: form.categoryId
        ? Number(form.categoryId)
        : null,
    };

    try {
      setSaving(true);

      const response = await fetch(
        editingProduct
          ? `${API_URL}/${editingProduct.id}`
          : API_URL,
        {
          method: editingProduct ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save product.");
      }

      await fetchProducts();

      setShowModal(false);
      setEditingProduct(null);
      setForm(emptyForm);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Unable to save product."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete Product
  const handleDelete = async (product: Product) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API_URL}/${product.id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to delete product.");
      }

      await fetchProducts();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete product."
      );
    }
  };

  // Search products
  const filteredProducts = products.filter((product) =>
    `${product.name} ${product.sku}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="products-page">

      {/* Product Header */}
      <div className="products-header">
        <div>
          <h1>Products</h1>
          <p>Manage your product catalogue</p>
        </div>

        <button
          className="add-product-btn"
          onClick={openAddModal}
        >
          <Plus size={18} />
          Add Product
        </button>
      </div>

      {/* Search */}
      <div className="products-toolbar">
        <div className="product-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search products by name or SKU..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <span>{filteredProducts.length} Products</span>
      </div>

      {/* Products Table */}
      <div className="products-table-container">
        {loading ? (
          <p className="products-message">
            Loading products...
          </p>
        ) : error ? (
          <p className="products-message">
            {error}
          </p>
        ) : filteredProducts.length === 0 ? (
          <div className="products-empty">
            <Package size={40} />
            <h3>No products found</h3>
            <p>Add products to start managing your catalogue.</p>
          </div>
        ) : (
          <table className="products-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id}>
                  <td>{product.name}</td>
                  <td>{product.sku}</td>

                  <td>
                    {product.category?.name || "Uncategorized"}
                  </td>

                  <td>
                    ₹{Number(product.price).toFixed(2)}
                  </td>

                  <td>
                    <span
                      className={
                        product.stock > 0
                          ? "stock-available"
                          : "stock-out"
                      }
                    >
                      {product.stock > 0
                        ? product.stock
                        : "Out of stock"}
                    </span>
                  </td>

                  {/* Product Actions */}
                  <td>
                    {/* Manage Images */}
                    <button
                      type="button"
                      className="product-action-btn"
                      title="Manage Images"
                      onClick={() => {
                        setVariantProduct(null);
                        setGalleryProduct(product);
                      }}
                    >
                      <ImagePlus size={16} />
                    </button>

                    {/* Manage Variants */}
                    <button
                      type="button"
                      className="product-action-btn"
                      title="Manage Variants"
                      onClick={() => {
                        setGalleryProduct(null);
                        setVariantProduct(product);
                      }}
                    >
                      <Layers size={16} />
                    </button>

                    {/* Edit Product */}
                    <button
                      type="button"
                      className="product-action-btn"
                      title="Edit"
                      onClick={() => openEditModal(product)}
                    >
                      <Pencil size={16} />
                    </button>

                    {/* Delete Product */}
                    <button
                      type="button"
                      className="product-action-btn"
                      title="Delete"
                      onClick={() => handleDelete(product)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {showModal && (
        <div
          className="product-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <div
            className="product-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-modal-title"
          >
            <div className="product-modal-header">
              <h2 id="product-modal-title">
                {editingProduct
                  ? "Edit Product"
                  : "Add New Product"}
              </h2>

              <button
                type="button"
                className="product-modal-close"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <form
              className="product-form"
              onSubmit={handleSubmit}
            >
              <div className="product-form-group full-width">
                <label htmlFor="product-name">
                  Product Name *
                </label>

                <input
                  id="product-name"
                  value={form.name}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      name: event.target.value,
                    })
                  }
                  placeholder="Enter product name"
                  required
                />
              </div>

              <div className="product-form-group">
                <label htmlFor="product-sku">SKU *</label>

                <input
                  id="product-sku"
                  value={form.sku}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      sku: event.target.value,
                    })
                  }
                  placeholder="Enter SKU"
                  required
                />
              </div>

              <div className="product-form-group">
                <label htmlFor="product-price">
                  Price (₹) *
                </label>

                <input
                  id="product-price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.price}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      price: event.target.value,
                    })
                  }
                  placeholder="Enter price"
                  required
                />
              </div>

              <div className="product-form-group">
                <label htmlFor="product-stock">
                  Stock Quantity *
                </label>

                <input
                  id="product-stock"
                  type="number"
                  min="0"
                  step="1"
                  value={form.stock}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      stock: event.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="product-form-group">
                <label htmlFor="product-category-id">
                  Category ID (optional)
                </label>

                <input
                  id="product-category-id"
                  type="number"
                  min="1"
                  value={form.categoryId}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      categoryId: event.target.value,
                    })
                  }
                  placeholder="Enter existing category ID"
                />
              </div>

              <div className="product-form-group full-width">
                <label htmlFor="product-description">
                  Description
                </label>

                <textarea
                  id="product-description"
                  value={form.description}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      description: event.target.value,
                    })
                  }
                  placeholder="Enter product description"
                />
              </div>

              {formError && (
                <p
                  className="product-form-error"
                  role="alert"
                >
                  {formError}
                </p>
              )}

              <div className="product-form-actions">
                <button
                  type="button"
                  className="product-cancel-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="product-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingProduct
                      ? "Update Product"
                      : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Product Image Gallery */}
      {galleryProduct && (
        <ProductImageGallery
          product={galleryProduct}
          onClose={() => setGalleryProduct(null)}
        />
      )}

      {/* Product Variant Manager */}
      {variantProduct && (
        <ProductVariantManager
          product={variantProduct}
          onClose={() => setVariantProduct(null)}
        />
      )}

    </div>
  );
}

export default ProductList;
