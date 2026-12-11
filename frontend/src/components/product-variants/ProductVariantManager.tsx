
import { useState, type FormEvent } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Package,
  Search,
} from "lucide-react";
import "./ProductVariantManager.css";

interface Props {
  product: {
    id: number;
    name: string;
    price: number;
  };
  onClose: () => void;
}

interface Variant {
  id: string;
  sku: string;
  name: string;
  size: string;
  colour: string;
  barcode: string;
  price: number | null;
  salePrice: number | null;
  stock: number;
  isActive: boolean;
}

interface VariantForm {
  sku: string;
  name: string;
  size: string;
  colour: string;
  barcode: string;
  price: string;
  salePrice: string;
  stock: string;
}

const emptyForm: VariantForm = {
  sku: "",
  name: "",
  size: "",
  colour: "",
  barcode: "",
  price: "",
  salePrice: "",
  stock: "0",
};

function ProductVariantManager({ product, onClose }: Props) {
  const [variants, setVariants] = useState<Variant[]>([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingVariant, setEditingVariant] = useState<Variant | null>(null);
  const [form, setForm] = useState<VariantForm>(emptyForm);
  const [formError, setFormError] = useState("");

  const openAddModal = () => {
    setEditingVariant(null);
    setForm(emptyForm);
    setFormError("");
    setShowModal(true);
  };

  const openEditModal = (variant: Variant) => {
    setEditingVariant(variant);

    setForm({
      sku: variant.sku,
      name: variant.name,
      size: variant.size,
      colour: variant.colour,
      barcode: variant.barcode,
      price: variant.price === null ? "" : String(variant.price),
      salePrice:
        variant.salePrice === null ? "" : String(variant.salePrice),
      stock: String(variant.stock),
    });

    setFormError("");
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingVariant(null);
    setForm(emptyForm);
    setFormError("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");

    if (!form.sku.trim()) {
      setFormError("Variant SKU is required.");
      return;
    }

    const duplicateSku = variants.some(
      (variant) =>
        variant.sku.toLowerCase() === form.sku.trim().toLowerCase() &&
        variant.id !== editingVariant?.id
    );

    if (duplicateSku) {
      setFormError("This variant SKU already exists.");
      return;
    }

    const price =
      form.price.trim() === "" ? null : Number(form.price);

    const salePrice =
      form.salePrice.trim() === "" ? null : Number(form.salePrice);

    const stock = Number(form.stock);

    if (
      price !== null &&
      (!Number.isFinite(price) || price <= 0)
    ) {
      setFormError("Enter a valid variant price.");
      return;
    }

    if (
      salePrice !== null &&
      (!Number.isFinite(salePrice) || salePrice <= 0)
    ) {
      setFormError("Enter a valid sale price.");
      return;
    }

    if (
      salePrice !== null &&
      salePrice >= (price ?? product.price)
    ) {
      setFormError(
        "Sale price must be lower than the effective product price."
      );
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setFormError("Stock must be a non-negative whole number.");
      return;
    }

    const variantData: Variant = {
      id: editingVariant?.id ?? Date.now().toString(),
      sku: form.sku.trim(),
      name: form.name.trim(),
      size: form.size.trim(),
      colour: form.colour.trim(),
      barcode: form.barcode.trim(),
      price,
      salePrice,
      stock,
      isActive: editingVariant?.isActive ?? true,
    };

    if (editingVariant) {
      setVariants((previous) =>
        previous.map((variant) =>
          variant.id === editingVariant.id ? variantData : variant
        )
      );
    } else {
      setVariants((previous) => [...previous, variantData]);
    }

    closeModal();
  };

  const handleDelete = (variant: Variant) => {
    const confirmed = window.confirm(
      `Delete variant "${variant.sku}"?`
    );

    if (!confirmed) return;

    setVariants((previous) =>
      previous.filter((item) => item.id !== variant.id)
    );
  };

  const toggleStatus = (id: string) => {
    setVariants((previous) =>
      previous.map((variant) =>
        variant.id === id
          ? { ...variant, isActive: !variant.isActive }
          : variant
      )
    );
  };

  const filteredVariants = variants.filter((variant) =>
    `${variant.sku} ${variant.name} ${variant.size} ${variant.colour}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const formatCurrency = (amount: number) =>
    `₹${amount.toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;

  return (
    <div className="variant-overlay">
      <div className="variant-container">

        {/* Header */}
        <div className="variant-header">
          <div>
            <h2>Product Variants</h2>
            <p>
              {product.name} · Product ID: {product.id}
            </p>
            <span>
              Base price: {formatCurrency(product.price)}
            </span>
          </div>

          <button
            className="variant-close"
            onClick={onClose}
            aria-label="Close variants"
          >
            <X size={21} />
          </button>
        </div>

        {/* Toolbar */}
        <div className="variant-toolbar">
          <div className="variant-search">
            <Search size={17} />
            <input
              placeholder="Search by SKU, size or colour..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <button
            className="variant-add-btn"
            onClick={openAddModal}
          >
            <Plus size={17} />
            Add Variant
          </button>
        </div>

        {/* Variants table */}
        <div className="variant-table-container">
          {filteredVariants.length === 0 ? (
            <div className="variant-empty">
              <Package size={40} />
              <h3>No variants found</h3>
              <p>Add size, colour or other product variations.</p>

              <button
                className="variant-add-btn"
                onClick={openAddModal}
              >
                <Plus size={17} />
                Add Your First Variant
              </button>
            </div>
          ) : (
            <table className="variant-table">
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Variant</th>
                  <th>Size</th>
                  <th>Colour</th>
                  <th>Price</th>
                  <th>Sale Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredVariants.map((variant) => {
                  const effectivePrice =
                    variant.price ?? product.price;

                  return (
                    <tr key={variant.id}>
                      <td>{variant.sku}</td>
                      <td>{variant.name || "—"}</td>
                      <td>{variant.size || "—"}</td>
                      <td>{variant.colour || "—"}</td>
                      <td>{formatCurrency(effectivePrice)}</td>
                      <td>
                        {variant.salePrice !== null
                          ? formatCurrency(variant.salePrice)
                          : "—"}
                      </td>
                      <td>{variant.stock}</td>

                      <td>
                        <button
                          className={`variant-status ${
                            variant.isActive ? "active" : "inactive"
                          }`}
                          onClick={() => toggleStatus(variant.id)}
                        >
                          {variant.isActive ? "Active" : "Inactive"}
                        </button>
                      </td>

                      <td>
                        <button
                          className="variant-action-btn"
                          title="Edit Variant"
                          onClick={() => openEditModal(variant)}
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          className="variant-action-btn"
                          title="Delete Variant"
                          onClick={() => handleDelete(variant)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Add/Edit Variant Modal */}
        {showModal && (
          <div className="variant-modal-overlay">
            <div
              className="variant-modal"
              role="dialog"
              aria-modal="true"
            >
              <div className="variant-modal-header">
                <h3>
                  {editingVariant ? "Edit Variant" : "Add New Variant"}
                </h3>

                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Close"
                >
                  <X size={20} />
                </button>
              </div>

              <form
                className="variant-form"
                onSubmit={handleSubmit}
              >
                <div className="variant-form-grid">

                  <div>
                    <label>Variant SKU *</label>
                    <input
                      value={form.sku}
                      onChange={(event) =>
                        setForm({ ...form, sku: event.target.value })
                      }
                      placeholder="Example: SAM-S25-BLK"
                      required
                    />
                  </div>

                  <div>
                    <label>Variant Name</label>
                    <input
                      value={form.name}
                      onChange={(event) =>
                        setForm({ ...form, name: event.target.value })
                      }
                      placeholder="Example: Black 128GB"
                    />
                  </div>

                  <div>
                    <label>Size</label>
                    <input
                      value={form.size}
                      onChange={(event) =>
                        setForm({ ...form, size: event.target.value })
                      }
                      placeholder="Example: 128 GB"
                    />
                  </div>

                  <div>
                    <label>Colour</label>
                    <input
                      value={form.colour}
                      onChange={(event) =>
                        setForm({ ...form, colour: event.target.value })
                      }
                      placeholder="Example: Black"
                    />
                  </div>

                  <div>
                    <label>Barcode</label>
                    <input
                      value={form.barcode}
                      onChange={(event) =>
                        setForm({ ...form, barcode: event.target.value })
                      }
                      placeholder="Enter barcode"
                    />
                  </div>

                  <div>
                    <label>Variant Price</label>
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={form.price}
                      onChange={(event) =>
                        setForm({ ...form, price: event.target.value })
                      }
                      placeholder={`Base: ${product.price}`}
                    />
                  </div>

                  <div>
                    <label>Sale Price</label>
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={form.salePrice}
                      onChange={(event) =>
                        setForm({ ...form, salePrice: event.target.value })
                      }
                      placeholder="Enter sale price"
                    />
                  </div>

                  <div>
                    <label>Stock Quantity *</label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={form.stock}
                      onChange={(event) =>
                        setForm({ ...form, stock: event.target.value })
                      }
                      required
                    />
                  </div>

                </div>

                <p className="variant-form-hint">
                  Leave Variant Price blank to use the product's base price.
                </p>

                {formError && (
                  <p className="variant-form-error">
                    {formError}
                  </p>
                )}

                <div className="variant-form-actions">
                  <button
                    type="button"
                    onClick={closeModal}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="variant-save-btn"
                  >
                    {editingVariant ? "Update Variant" : "Save Variant"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default ProductVariantManager;
