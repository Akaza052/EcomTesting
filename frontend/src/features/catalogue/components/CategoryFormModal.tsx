import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, Upload } from "lucide-react";
import { useEffect, useState, type ChangeEvent } from "react";
import { useForm } from "react-hook-form";
import { Alert } from "@/components/feedback/Alert";
import { Modal } from "@/components/feedback/Modal";
import { FormField } from "@/components/forms/FormField";
import { SelectField } from "@/components/forms/SelectField";
import { TextareaField } from "@/components/forms/TextareaField";
import { TextInput } from "@/components/forms/TextInput";
import { Button } from "@/components/ui/Button";
import {
  getDescendantCategoryIds,
  slugifyCategoryName,
} from "@/features/catalogue/utils/catalogueHelpers";
import {
  categoryFormSchema,
  type CategoryFormValues,
} from "@/schemas/catalogue.schema";
import { PRESET_CATEGORY_IMAGES } from "@/services/mockCatalogueData";
import {
  MockCatalogueError,
  useCatalogueStore,
} from "@/stores/catalogueStore";
import type { Category } from "@/types/catalogue.types";

interface CategoryFormModalProps {
  isOpen: boolean;
  editingCategory: Category | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

export function CategoryFormModal({
  isOpen,
  editingCategory,
  onClose,
  onSaved,
}: CategoryFormModalProps) {
  const categories = useCatalogueStore((state) => state.categories);
  const createCategory = useCatalogueStore((state) => state.createCategory);
  const updateCategory = useCatalogueStore((state) => state.updateCategory);

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      image: PRESET_CATEGORY_IMAGES[0].url,
      parentId: null,
      status: "Active",
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    setSubmitError(null);
    if (editingCategory) {
      setSlugTouched(true);
      reset({
        name: editingCategory.name,
        slug: editingCategory.slug,
        description: editingCategory.description,
        image: editingCategory.image,
        parentId: editingCategory.parentId,
        status: editingCategory.status,
      });
    } else {
      setSlugTouched(false);
      reset({
        name: "",
        slug: "",
        description: "",
        image: PRESET_CATEGORY_IMAGES[0].url,
        parentId: null,
        status: "Active",
      });
    }
  }, [isOpen, editingCategory, reset]);

  const watchedImage = watch("image");

  const forbiddenParentIds = editingCategory
    ? new Set([
        editingCategory.id,
        ...getDescendantCategoryIds(editingCategory.id, categories),
      ])
    : new Set<string>();

  const parentOptions = categories
    .filter((cat) => !forbiddenParentIds.has(cat.id))
    .map((cat) => ({
      value: cat.id,
      label: cat.parentId ? `↳ ${cat.name}` : cat.name,
    }));

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    const nextName = event.target.value;
    setValue("name", nextName, { shouldValidate: false });
    if (!slugTouched) {
      setValue("slug", slugifyCategoryName(nextName), {
        shouldValidate: false,
      });
    }
  }

  function handleImageFileUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setValue("image", reader.result, { shouldValidate: true });
      }
    };
    reader.readAsDataURL(file);
  }

  async function onSubmit(values: CategoryFormValues) {
    setSubmitError(null);
    const payload = {
      name: values.name,
      slug: values.slug,
      description: values.description,
      image: values.image,
      parentId: values.parentId ? values.parentId : null,
      status: values.status,
    };

    try {
      if (editingCategory) {
        const updated = await updateCategory(editingCategory.id, payload);
        onSaved(`Category "${updated.name}" updated successfully.`);
      } else {
        const created = await createCategory(payload);
        onSaved(`Category "${created.name}" created successfully.`);
      }
      onClose();
    } catch (error) {
      if (error instanceof MockCatalogueError) {
        setSubmitError(error.message);
      } else {
        setSubmitError("Unable to save category. Please try again.");
      }
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingCategory ? "Edit Category" : "Add Category"}
      description={
        editingCategory
          ? "Update category hierarchy, image, and visibility status."
          : "Create a root category or nest a subcategory under an existing parent."
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {submitError && (
          <Alert variant="error" title="Could not save category">
            {submitError}
          </Alert>
        )}

        <FormField
          id="category-name"
          label="Category name"
          required
          error={errors.name?.message}
        >
          <TextInput
            id="category-name"
            placeholder="e.g. Wireless Audio"
            hasError={Boolean(errors.name)}
            disabled={isSubmitting}
            {...register("name", { onChange: handleNameChange })}
          />
        </FormField>

        <FormField
          id="category-slug"
          label="URL slug"
          required
          error={errors.slug?.message}
        >
          <TextInput
            id="category-slug"
            placeholder="e.g. wireless-audio"
            hasError={Boolean(errors.slug)}
            disabled={isSubmitting}
            {...register("slug", {
              onChange: () => setSlugTouched(true),
            })}
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="category-parent"
            label="Parent category"
            error={errors.parentId?.message}
          >
            <SelectField
              id="category-parent"
              placeholder="None (Top-level category)"
              options={parentOptions}
              disabled={isSubmitting}
              value={watch("parentId") ?? ""}
              onChange={(event) =>
                setValue(
                  "parentId",
                  event.target.value ? event.target.value : null,
                  { shouldValidate: true },
                )
              }
            />
          </FormField>

          <FormField
            id="category-status"
            label="Category status"
            required
            error={errors.status?.message}
          >
            <SelectField
              id="category-status"
              options={[
                { value: "Active", label: "Active" },
                { value: "Inactive", label: "Inactive" },
              ]}
              hasError={Boolean(errors.status)}
              disabled={isSubmitting}
              {...register("status")}
            />
          </FormField>
        </div>

        <FormField
          id="category-description"
          label="Description"
          error={errors.description?.message}
        >
          <TextareaField
            id="category-description"
            rows={2}
            placeholder="Brief description of products in this category"
            hasError={Boolean(errors.description)}
            disabled={isSubmitting}
            {...register("description")}
          />
        </FormField>

        <FormField
          id="category-image"
          label="Category image"
          required
          error={errors.image?.message}
        >
          <div className="space-y-2.5">
            <div className="flex items-center gap-3">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                {watchedImage ? (
                  <img
                    src={watchedImage}
                    alt="Category preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ImagePlus className="h-5 w-5 text-slate-400" aria-hidden="true" />
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-2">
                <TextInput
                  id="category-image"
                  placeholder="https://... or choose preset"
                  hasError={Boolean(errors.image)}
                  disabled={isSubmitting}
                  {...register("image")}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Upload image</span>
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={handleImageFileUpload}
                />
              </label>

              {PRESET_CATEGORY_IMAGES.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() =>
                    setValue("image", preset.url, { shouldValidate: true })
                  }
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-blue-300 hover:text-blue-700"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </FormField>

        <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={isSubmitting}
            loadingText={editingCategory ? "Saving..." : "Creating..."}
          >
            {editingCategory ? "Save changes" : "Create category"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

