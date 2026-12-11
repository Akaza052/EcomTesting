import { zodResolver } from "@hookform/resolvers/zod";
import { Bold, Eye, Heading2, List, Pencil } from "lucide-react";
import { useEffect, useState, type ChangeEvent } from "react";
import { useForm } from "react-hook-form";
import { Alert } from "@/components/feedback/Alert";
import { Modal } from "@/components/feedback/Modal";
import { FormField } from "@/components/forms/FormField";
import { SelectField } from "@/components/forms/SelectField";
import { TextareaField } from "@/components/forms/TextareaField";
import { TextInput } from "@/components/forms/TextInput";
import { Button } from "@/components/ui/Button";
import { slugifyCategoryName } from "@/features/catalogue/utils/catalogueHelpers";
import { useActorMeta } from "@/hooks/useActorMeta";
import {
  cmsPageFormSchema,
  type CmsPageFormValues,
} from "@/schemas/phase5.schema";
import { MockPhase5Error, usePhase5Store } from "@/stores/phase5Store";
import type { CmsPage } from "@/types/phase5.types";

interface CmsPageFormModalProps {
  isOpen: boolean;
  editingPage: CmsPage | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

export function CmsPageFormModal({
  isOpen,
  editingPage,
  onClose,
  onSaved,
}: CmsPageFormModalProps) {
  const actor = useActorMeta();
  const createCmsPage = usePhase5Store((state) => state.createCmsPage);
  const updateCmsPage = usePhase5Store((state) => state.updateCmsPage);

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CmsPageFormValues>({
    resolver: zodResolver(cmsPageFormSchema),
    defaultValues: {
      title: "",
      slug: "",
      metaDescription: "",
      content: "",
      status: "Draft",
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    setSubmitError(null);
    setIsPreviewMode(false);
    if (editingPage) {
      setSlugTouched(true);
      reset({
        title: editingPage.title,
        slug: editingPage.slug,
        metaDescription: editingPage.metaDescription,
        content: editingPage.content,
        status: editingPage.status,
      });
    } else {
      setSlugTouched(false);
      reset({
        title: "",
        slug: "",
        metaDescription: "",
        content: "",
        status: "Draft",
      });
    }
  }, [isOpen, editingPage, reset]);

  const contentValue = watch("content");

  function handleTitleChange(event: ChangeEvent<HTMLInputElement>) {
    const title = event.target.value;
    setValue("title", title, { shouldValidate: false });
    if (!slugTouched) {
      setValue("slug", slugifyCategoryName(title), { shouldValidate: false });
    }
  }

  function insertSnippet(snippet: string) {
    const current = contentValue || "";
    const next = current ? `${current}\n${snippet}` : snippet;
    setValue("content", next, { shouldValidate: true });
  }

  async function onSubmit(values: CmsPageFormValues) {
    setSubmitError(null);
    try {
      if (editingPage) {
        const updated = await updateCmsPage(editingPage.id, values, actor);
        onSaved(`CMS page "${updated.title}" updated (${updated.status}).`);
      } else {
        const created = await createCmsPage(values, actor);
        onSaved(`CMS page "${created.title}" created (${created.status}).`);
      }
      onClose();
    } catch (error) {
      setSubmitError(
        error instanceof MockPhase5Error
          ? error.message
          : "Unable to save CMS page.",
      );
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingPage ? "Edit CMS Page" : "Create CMS Page"}
      description="Author storefront content pages with SEO metadata and publish/draft status."
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="max-h-[75vh] space-y-4 overflow-y-auto pr-1"
      >
        {submitError && (
          <Alert variant="error" title="Could not save page">
            {submitError}
          </Alert>
        )}

        <FormField
          id="cms-page-title"
          label="Page title"
          required
          error={errors.title?.message}
        >
          <TextInput
            id="cms-page-title"
            placeholder="e.g. Return & Exchange Policy"
            hasError={Boolean(errors.title)}
            disabled={isSubmitting}
            {...register("title", { onChange: handleTitleChange })}
          />
        </FormField>

        <div className="grid gap-3 sm:grid-cols-2">
          <FormField
            id="cms-page-slug"
            label="Slug"
            required
            error={errors.slug?.message}
          >
            <TextInput
              id="cms-page-slug"
              placeholder="e.g. return-policy"
              hasError={Boolean(errors.slug)}
              disabled={isSubmitting}
              {...register("slug", { onChange: () => setSlugTouched(true) })}
            />
          </FormField>

          <FormField
            id="cms-page-status"
            label="Publish status"
            required
            error={errors.status?.message}
          >
            <SelectField
              id="cms-page-status"
              options={[
                { value: "Published", label: "Published" },
                { value: "Draft", label: "Draft" },
              ]}
              hasError={Boolean(errors.status)}
              disabled={isSubmitting}
              {...register("status")}
            />
          </FormField>
        </div>

        <FormField
          id="cms-page-meta"
          label="Meta description"
          error={errors.metaDescription?.message}
        >
          <TextInput
            id="cms-page-meta"
            placeholder="Short summary for search engines..."
            hasError={Boolean(errors.metaDescription)}
            disabled={isSubmitting}
            {...register("metaDescription")}
          />
        </FormField>

        <FormField
          id="cms-page-content"
          label="Page content editor"
          required
          error={errors.content?.message}
          labelRight={
            <button
              type="button"
              onClick={() => setIsPreviewMode((prev) => !prev)}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
            >
              {isPreviewMode ? (
                <>
                  <Pencil className="h-3 w-3" aria-hidden="true" />
                  Edit
                </>
              ) : (
                <>
                  <Eye className="h-3 w-3" aria-hidden="true" />
                  Preview
                </>
              )}
            </button>
          }
        >
          {isPreviewMode ? (
            <div className="min-h-36 whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-800">
              {contentValue || "Nothing to preview yet."}
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1">
                <button
                  type="button"
                  onClick={() => insertSnippet("## Section Heading")}
                  className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-slate-700 hover:bg-white"
                >
                  <Heading2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Heading
                </button>
                <button
                  type="button"
                  onClick={() => insertSnippet("**Highlighted text**")}
                  className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-slate-700 hover:bg-white"
                >
                  <Bold className="h-3.5 w-3.5" aria-hidden="true" />
                  Bold
                </button>
                <button
                  type="button"
                  onClick={() => insertSnippet("- List item")}
                  className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-slate-700 hover:bg-white"
                >
                  <List className="h-3.5 w-3.5" aria-hidden="true" />
                  Bullet
                </button>
              </div>
              <TextareaField
                id="cms-page-content"
                rows={6}
                placeholder="Write page content in Markdown or plain text..."
                hasError={Boolean(errors.content)}
                disabled={isSubmitting}
                {...register("content")}
              />
            </div>
          )}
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
            loadingText={editingPage ? "Saving..." : "Creating..."}
          >
            {editingPage ? "Save page" : "Create page"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

