
import { useState, type FormEvent } from "react";
import { Plus, Search, Pencil, Trash2, Tag } from "lucide-react";
import "./BrandManagement.css";

interface Brand {
  id: number;
  name: string;
  description: string;
  website: string;
  isActive: boolean;
}

interface BrandForm {
  name: string;
  description: string;
  website: string;
}

const emptyForm: BrandForm = {
  name: "",
  description: "",
  website: "",
};

function BrandManagement() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);
  const [form, setForm] = useState<BrandForm>(emptyForm);
  const [formError, setFormError] = useState("");

  const openAddModal = () => {
    setEditingBrand(null);
    setForm(emptyForm);
    setFormError("");
    setShowModal(true);
  };

  const openEditModal = (brand: Brand) => {
    setEditingBrand(brand);
    setForm({
      name: brand.name,
      description: brand.description,
      website: brand.website,
    });
    setFormError("");
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingBrand(null);
    setForm(emptyForm);
    setFormError("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.name.trim()) {
      setFormError("Brand name is required.");
      return;
    }

    if (
      form.website.trim() &&
      !/^https?:\/\/.+/i.test(form.website.trim())
    ) {
      setFormError("Enter a valid website starting with http:// or https://.");
      return;
    }

    if (editingBrand) {
      setBrands((previous) =>
        previous.map((brand) =>
          brand.id === editingBrand.id
            ? {
                ...brand,
                ...form,
                name: form.name.trim(),
                description: form.description.trim(),
                website: form.website.trim(),
              }
            : brand
        )
      );
    } else {
      setBrands((previous) => [
        ...previous,
        {
          id: Date.now(),
          name: form.name.trim(),
          description: form.description.trim(),
          website: form.website.trim(),
          isActive: true,
        },
      ]);
    }

    closeModal();
  };

  const handleDelete = (brand: Brand) => {
    if (!window.confirm(`Delete brand "${brand.name}"?`)) return;

    setBrands((previous) =>
      previous.filter((item) => item.id !== brand.id)
    );
  };

  const toggleStatus = (id: number) => {
    setBrands((previous) =>
      previous.map((brand) =>
        brand.id === id
          ? { ...brand, isActive: !brand.isActive }
          : brand
      )
    );
  };

  const filteredBrands = brands.filter((brand) =>
    `${brand.name} ${brand.description}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="brands-page">
      <header className="brands-header">
        <div>
          <h1>Brand Management</h1>
          <p>Manage your store brands and their information.</p>
        </div>

        <button className="brand-add-btn" onClick={openAddModal}>
          <Plus size={18} />
          Add Brand
        </button>
      </header>

      <div className="brands-toolbar">
        <div className="brands-search">
          <Search size={18} />
          <input
            placeholder="Search brands..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <span>{filteredBrands.length} Brands</span>
      </div>

      <div className="brands-table-container">
        {filteredBrands.length === 0 ? (
          <div className="brands-empty">
            <Tag size={42} />
            <h3>No brands found</h3>
            <p>Add your first brand to start managing your catalogue.</p>
            <button className="brand-add-btn" onClick={openAddModal}>
              <Plus size={17} />
              Add Your First Brand
            </button>
          </div>
        ) : (
          <table className="brands-table">
            <thead>
              <tr>
                <th>Brand Name</th>
                <th>Description</th>
                <th>Website</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredBrands.map((brand) => (
                <tr key={brand.id}>
                  <td><strong>{brand.name}</strong></td>
                  <td>{brand.description || "—"}</td>
                  <td>
                    {brand.website ? (
                      <a href={brand.website} target="_blank" rel="noreferrer">
                        Visit Website
                      </a>
                    ) : "—"}
                  </td>
                  <td>
                    <button
                      className={`brand-status ${brand.isActive ? "active" : "inactive"}`}
                      onClick={() => toggleStatus(brand.id)}
                    >
                      {brand.isActive ? "Active" : "Inactive"}
                    </button>
                  </td>
                  <td>
                    <button
                      className="brand-action-btn"
                      title="Edit"
                      onClick={() => openEditModal(brand)}
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      className="brand-action-btn"
                      title="Delete"
                      onClick={() => handleDelete(brand)}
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

      {showModal && (
        <div className="brand-modal-overlay">
          <div className="brand-modal" role="dialog" aria-modal="true">
            <div className="brand-modal-header">
              <h2>{editingBrand ? "Edit Brand" : "Add New Brand"}</h2>
              <button onClick={closeModal} aria-label="Close">×</button>
            </div>

            <form className="brand-form" onSubmit={handleSubmit}>
              <label>Brand Name *</label>
              <input
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
                placeholder="Enter brand name"
                required
              />

              <label>Description</label>
              <textarea
                value={form.description}
                onChange={(event) =>
                  setForm({ ...form, description: event.target.value })
                }
                placeholder="Enter brand description"
              />

              <label>Website URL</label>
              <input
                type="url"
                value={form.website}
                onChange={(event) =>
                  setForm({ ...form, website: event.target.value })
                }
                placeholder="https://example.com"
              />

              {formError && (
                <p className="brand-form-error">{formError}</p>
              )}

              <div className="brand-form-actions">
                <button type="button" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="brand-save-btn">
                  {editingBrand ? "Update Brand" : "Save Brand"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default BrandManagement;
