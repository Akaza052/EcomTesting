import {
  Edit2,
  FolderTree,
  Plus,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Alert } from "@/components/feedback/Alert";
import { ConfirmDialog } from "@/components/feedback/ConfirmDialog";
import { EmptyState } from "@/components/feedback/EmptyState";
import { TableSkeleton } from "@/components/feedback/Skeleton";
import { SearchInput } from "@/components/forms/SearchInput";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/card";
import { CategoryFormModal } from "@/features/catalogue/components/CategoryFormModal";
import {
  MockCatalogueError,
  useCatalogueStore,
} from "@/stores/catalogueStore";
import type { Category, CategoryStatus } from "@/types/catalogue.types";

export function AdminCategoriesPage() {
  const categories = useCatalogueStore((state) => state.categories);
  const products = useCatalogueStore((state) => state.products);
  const deleteCategory = useCatalogueStore((state) => state.deleteCategory);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | CategoryStatus>("ALL");
  const [hierarchyFilter, setHierarchyFilter] = useState<
    "ALL" | "ROOT" | "SUBCATEGORY"
  >("ALL");

  const [isLoadingView, setIsLoadingView] = useState(false);
  const [feedback, setFeedback] = useState<{
    variant: "success" | "error";
    message: string;
  } | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [deletingCategory, setDeletingCategory] = useState<Category | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const categoryMap = useMemo(
    () => new Map(categories.map((cat) => [cat.id, cat])),
    [categories],
  );

  const productCountByCategory = useMemo(() => {
    const counts = new Map<string, number>();
    for (const product of products) {
      counts.set(
        product.categoryId,
        (counts.get(product.categoryId) ?? 0) + 1,
      );
    }
    return counts;
  }, [products]);

  const subcategoryCountByCategory = useMemo(() => {
    const counts = new Map<string, number>();
    for (const category of categories) {
      if (category.parentId) {
        counts.set(
          category.parentId,
          (counts.get(category.parentId) ?? 0) + 1,
        );
      }
    }
    return counts;
  }, [categories]);

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return categories
      .filter((category) => {
        if (statusFilter !== "ALL" && category.status !== statusFilter) {
          return false;
        }
        if (hierarchyFilter === "ROOT" && category.parentId !== null) {
          return false;
        }
        if (hierarchyFilter === "SUBCATEGORY" && category.parentId === null) {
          return false;
        }
        if (!q) return true;
        const parentName = category.parentId
          ? categoryMap.get(category.parentId)?.name.toLowerCase() ?? ""
          : "";
        return (
          category.name.toLowerCase().includes(q) ||
          category.slug.toLowerCase().includes(q) ||
          parentName.includes(q)
        );
      })
      .sort((a, b) => {
        // Group root categories near their children for easy visual scanning.
        const aKey = a.parentId
          ? `${categoryMap.get(a.parentId)?.name ?? ""}::${a.name}`
          : a.name;
        const bKey = b.parentId
          ? `${categoryMap.get(b.parentId)?.name ?? ""}::${b.name}`
          : b.name;
        return aKey.localeCompare(bKey);
      });
  }, [categories, categoryMap, hierarchyFilter, searchQuery, statusFilter]);

  function handleOpenCreate() {
    setFeedback(null);
    setEditingCategory(null);
    setIsFormOpen(true);
  }

  function handleOpenEdit(category: Category) {
    setFeedback(null);
    setEditingCategory(category);
    setIsFormOpen(true);
  }

  function handleOpenDelete(category: Category) {
    setDeleteError(null);
    setDeletingCategory(category);
  }

  async function handleConfirmDelete() {
    if (!deletingCategory) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await deleteCategory(deletingCategory.id);
      setFeedback({
        variant: "success",
        message: `Category "${deletingCategory.name}" deleted.`,
      });
      setDeletingCategory(null);
    } catch (error) {
      if (error instanceof MockCatalogueError) {
        setDeleteError(error.message);
      } else {
        setDeleteError("Unable to delete category. Please try again.");
      }
    } finally {
      setIsDeleting(false);
    }
  }

  function handleSimulateRefresh() {
    setIsLoadingView(true);
    setTimeout(() => setIsLoadingView(false), 260);
  }

  const rootCount = categories.filter((c) => c.parentId === null).length;
  const subCount = categories.length - rootCount;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categories"
        description={`${rootCount} parent categories and ${subCount} subcategories across the storefront catalogue.`}
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={handleSimulateRefresh}
              disabled={isLoadingView}
            >
              Refresh
            </Button>
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={handleOpenCreate}
              leftIcon={<Plus className="h-4 w-4" />}
            >
              Add Category
            </Button>
          </>
        }
      />

      {feedback && (
        <Alert variant={feedback.variant}>{feedback.message}</Alert>
      )}

      {/* Search & Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="md:col-span-6">
              <SearchInput
                aria-label="Search categories"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search by category name, slug, or parent..."
              />
            </div>

            <div className="md:col-span-3">
              <select
                aria-label="Filter by category level"
                value={hierarchyFilter}
                onChange={(event) =>
                  setHierarchyFilter(
                    event.target.value as "ALL" | "ROOT" | "SUBCATEGORY",
                  )
                }
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              >
                <option value="ALL">All levels</option>
                <option value="ROOT">Parent categories only</option>
                <option value="SUBCATEGORY">Subcategories only</option>
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                aria-label="Filter by category status"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as "ALL" | CategoryStatus)
                }
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              >
                <option value="ALL">All statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Category Table */}
      <Card className="overflow-hidden">
        {isLoadingView ? (
          <TableSkeleton rows={5} withThumbnail />
        ) : filteredCategories.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<FolderTree className="h-5 w-5" aria-hidden="true" />}
              title="No categories found"
              description="No categories match your current search or filter settings."
              action={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchQuery("");
                    setStatusFilter("ALL");
                    setHierarchyFilter("ALL");
                  }}
                >
                  Clear filters
                </Button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                <tr>
                  <th scope="col" className="px-5 py-3.5">
                    Category
                  </th>
                  <th scope="col" className="px-5 py-3.5">
                    Parent Category
                  </th>
                  <th scope="col" className="px-5 py-3.5">
                    Subcategories
                  </th>
                  <th scope="col" className="px-5 py-3.5">
                    Products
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
                {filteredCategories.map((category) => {
                  const parent = category.parentId
                    ? categoryMap.get(category.parentId)
                    : null;
                  const subCountForRow =
                    subcategoryCountByCategory.get(category.id) ?? 0;
                  const prodCount =
                    productCountByCategory.get(category.id) ?? 0;

                  return (
                    <tr
                      key={category.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={category.image}
                            alt={category.name}
                            className="h-10 w-10 shrink-0 rounded-lg border border-slate-200 object-cover"
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900">
                              {parent ? `↳ ${category.name}` : category.name}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              /{category.slug}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-3.5 text-slate-600">
                        {parent ? (
                          <Badge variant="neutral">{parent.name}</Badge>
                        ) : (
                          <span className="text-xs text-slate-400">
                            Top-level
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-3.5 text-slate-700">
                        {subCountForRow}
                      </td>

                      <td className="px-5 py-3.5 text-slate-700">
                        {prodCount}
                      </td>

                      <td className="px-5 py-3.5">
                        <Badge
                          variant={
                            category.status === "Active" ? "success" : "neutral"
                          }
                        >
                          {category.status}
                        </Badge>
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            aria-label={`Edit ${category.name}`}
                            onClick={() => handleOpenEdit(category)}
                            leftIcon={<Edit2 className="h-3.5 w-3.5" />}
                          >
                            Edit
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            aria-label={`Delete ${category.name}`}
                            onClick={() => handleOpenDelete(category)}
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
        )}
      </Card>

      <CategoryFormModal
        isOpen={isFormOpen}
        editingCategory={editingCategory}
        onClose={() => setIsFormOpen(false)}
        onSaved={(message) =>
          setFeedback({ variant: "success", message })
        }
      />

      <ConfirmDialog
        isOpen={Boolean(deletingCategory)}
        title="Delete category"
        description={`Are you sure you want to delete "${deletingCategory?.name ?? ""}"? Categories with subcategories or assigned products cannot be removed until reassigned.`}
        confirmLabel="Delete category"
        isLoading={isDeleting}
        errorMessage={deleteError}
        onConfirm={handleConfirmDelete}
        onClose={() => {
          setDeleteError(null);
          setDeletingCategory(null);
        }}
      />
    </div>
  );
}

