
import { useEffect, useState, type FormEvent } from "react";
import { Plus, Search, Pencil, Trash2, FolderTree } from "lucide-react";
import "./CategoryManagement.css";

interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  isActive: boolean;
}

interface CategoryForm {
  name: string;
  description: string;
}

const API_URL = "http://localhost:5000/api/v1/categories";

const emptyForm: CategoryForm = {
  name: "",
  description: "",
};

function CategoryManagement() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [form, setForm] = useState<CategoryForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const fetchCategories = async () => {
    try {
      setError("");

      const response = await fetch(API_URL);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load categories.");
      }

      setCategories(result.data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load categories."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchCategories();
  }, []);

  const openAddModal = () => {
    setEditingCategory(null);
    setForm(emptyForm);
    setFormError("");
    setShowModal(true);
  };

  const openEditModal = (category: Category) => {
    setEditingCategory(category);
    setForm({
      name: category.name,
      description: category.description || "",
    });
    setFormError("");
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;
    setShowModal(false);
    setEditingCategory(null);
    setForm(emptyForm);
    setFormError("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");

    if (!form.name.trim()) {
      setFormError("Category name is required.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(
        editingCategory
          ? `${API_URL}/${editingCategory.id}`
          : API_URL,
        {
          method: editingCategory ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: form.name.trim(),
            description: form.description.trim(),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save category.");
      }

      await fetchCategories();
      closeModal();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Unable to save category."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (category: Category) => {
    try {
      const response = await fetch(`${API_URL}/${category.id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          isActive: !category.isActive,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to update category status.");
      }

      await fetchCategories();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update category status."
      );
    }
  };

  const handleDelete = async (category: Category) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API_URL}/${category.id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to delete category.");
      }

      await fetchCategories();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete category."
      );
    }
  };

  const filteredCategories = categories.filter((category) =>
    `${category.name} ${category.slug} ${category.description || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="categories-page">
      <header className="categories-header">
        <div>
          <h1>Category Management</h1>
          <p>Organize and manage your product categories.</p>
        </div>

        <button className="category-add-btn" onClick={openAddModal}>
          <Plus size={18} />
          Add Category
        </button>
      </header>

      <div className="categories-toolbar">
        <div className="category-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search categories..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <span>{filteredCategories.length} Categories</span>
      </div>

      <div className="categories-table-container">
        {loading ? (
          <p className="category-message">Loading categories...</p>
        ) : error ? (
          <p className="category-message category-error">{error}</p>
        ) : filteredCategories.length === 0 ? (
          <div className="categories-empty">
            <FolderTree size={42} />
            <h3>No categories found</h3>
            <p>Add your first category to organize your products.</p>
            <button className="category-add-btn" onClick={openAddModal}>
              <Plus size={17} />
              Add Your First Category
            </button>
          </div>
        ) : (
          <table className="categories-table">
            <thead>
              <tr>
                <th>Category Name</th>
                <th>Slug</th>
                <th>Description</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredCategories.map((category) => (
                <tr key={category.id}>
                  <td><strong>{category.name}</strong></td>
                  <td>{category.slug}</td>
                  <td>{category.description || "—"}</td>
                  <td>
                    <button
                      className={`category-status ${
                        category.isActive ? "active" : "inactive"
                      }`}
                      onClick={() => void handleStatusChange(category)}
                    >
                      {category.isActive ? "Active" : "Inactive"}
                    </button>
                  </td>
                  <td>
                    <button
                      className="category-action-btn"
                      title="Edit category"
                      onClick={() => openEditModal(category)}
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      className="category-action-btn"
                      title="Delete category"
                      onClick={() => void handleDelete(category)}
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
        <div className="category-modal-overlay">
          <div className="category-modal" role="dialog" aria-modal="true">
            <div className="category-modal-header">
              <h2>
                {editingCategory ? "Edit Category" : "Add New Category"}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <form className="category-form" onSubmit={handleSubmit}>
              <label htmlFor="category-name">Category Name *</label>
              <input
                id="category-name"
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
                placeholder="Enter category name"
                required
              />

              <label htmlFor="category-description">Description</label>
              <textarea
                id="category-description"
                value={form.description}
                onChange={(event) =>
                  setForm({ ...form, description: event.target.value })
                }
                placeholder="Enter category description"
              />

              {formError && (
                <p className="category-form-error" role="alert">
                  {formError}
                </p>
              )}

              <div className="category-form-actions">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="category-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingCategory
                      ? "Update Category"
                      : "Save Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default CategoryManagement;
