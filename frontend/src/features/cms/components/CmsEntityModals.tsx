import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState, type ChangeEvent } from "react";
import { useForm } from "react-hook-form";
import { Alert } from "@/components/feedback/Alert";
import { Modal } from "@/components/feedback/Modal";
import { FormField } from "@/components/forms/FormField";
import { SelectField } from "@/components/forms/SelectField";
import { TextareaField } from "@/components/forms/TextareaField";
import { TextInput } from "@/components/forms/TextInput";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/checkbox";
import { slugifyCategoryName } from "@/features/catalogue/utils/catalogueHelpers";
import { useActorMeta } from "@/hooks/useActorMeta";
import {
  cmsBannerFormSchema,
  cmsBlogFormSchema,
  cmsFaqFormSchema,
  type CmsBannerFormValues,
  type CmsBlogFormValues,
  type CmsFaqFormValues,
} from "@/schemas/phase5.schema";
import { PRESET_PRODUCT_IMAGES } from "@/services/mockCatalogueData";
import { MockPhase5Error, usePhase5Store } from "@/stores/phase5Store";
import type { CmsBanner, CmsBlogPost, CmsFaq } from "@/types/phase5.types";

interface BannerFormModalProps {
  isOpen: boolean;
  editingBanner: CmsBanner | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

export function CmsBannerFormModal({
  isOpen,
  editingBanner,
  onClose,
  onSaved,
}: BannerFormModalProps) {
  const actor = useActorMeta();
  const saveCmsBanner = usePhase5Store((state) => state.saveCmsBanner);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CmsBannerFormValues>({
    resolver: zodResolver(cmsBannerFormSchema),
    defaultValues: {
      title: "",
      subtitle: "",
      placement: "Homepage Hero",
      ctaText: "Shop Now",
      ctaUrl: "/shop",
      image: PRESET_PRODUCT_IMAGES[0].url,
      active: true,
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    if (editingBanner) {
      reset({
        title: editingBanner.title,
        subtitle: editingBanner.subtitle,
        placement: editingBanner.placement,
        ctaText: editingBanner.ctaText,
        ctaUrl: editingBanner.ctaUrl,
        image: editingBanner.image,
        active: editingBanner.active,
      });
    } else {
      reset({
        title: "",
        subtitle: "",
        placement: "Homepage Hero",
        ctaText: "Shop Now",
        ctaUrl: "/shop",
        image: PRESET_PRODUCT_IMAGES[0].url,
        active: true,
      });
    }
  }, [isOpen, editingBanner, reset]);

  async function onSubmit(values: CmsBannerFormValues) {
    setErrorMsg(null);
    try {
      const saved = await saveCmsBanner(
        editingBanner?.id ?? null,
        values,
        actor,
      );
      onSaved(`Banner "${saved.title}" saved.`);
      onClose();
    } catch (error) {
      setErrorMsg(
        error instanceof MockPhase5Error
          ? error.message
          : "Unable to save banner.",
      );
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingBanner ? "Edit Banner" : "Add Banner"}
      description="Configure promotional banner placement, call-to-action, and artwork."
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {errorMsg && <Alert variant="error">{errorMsg}</Alert>}

        <FormField
          id="banner-title"
          label="Banner title"
          required
          error={errors.title?.message}
        >
          <TextInput
            id="banner-title"
            hasError={Boolean(errors.title)}
            {...register("title")}
          />
        </FormField>

        <FormField
          id="banner-subtitle"
          label="Subtitle"
          error={errors.subtitle?.message}
        >
          <TextInput
            id="banner-subtitle"
            hasError={Boolean(errors.subtitle)}
            {...register("subtitle")}
          />
        </FormField>

        <div className="grid gap-3 sm:grid-cols-2">
          <FormField
            id="banner-placement"
            label="Placement"
            required
            error={errors.placement?.message}
          >
            <SelectField
              id="banner-placement"
              options={[
                { value: "Homepage Hero", label: "Homepage Hero" },
                { value: "Promo Strip", label: "Promo Strip" },
                { value: "Category Top", label: "Category Top" },
              ]}
              {...register("placement")}
            />
          </FormField>

          <FormField
            id="banner-cta-text"
            label="CTA label"
            required
            error={errors.ctaText?.message}
          >
            <TextInput
              id="banner-cta-text"
              hasError={Boolean(errors.ctaText)}
              {...register("ctaText")}
            />
          </FormField>
        </div>

        <FormField
          id="banner-cta-url"
          label="Destination URL"
          required
          error={errors.ctaUrl?.message}
        >
          <TextInput
            id="banner-cta-url"
            hasError={Boolean(errors.ctaUrl)}
            {...register("ctaUrl")}
          />
        </FormField>

        <FormField
          id="banner-image"
          label="Banner image URL"
          required
          error={errors.image?.message}
        >
          <div className="flex items-center gap-3">
            <img
              src={watch("image")}
              alt="Banner preview"
              className="h-12 w-12 shrink-0 rounded-lg border border-slate-200 object-cover"
            />
            <TextInput
              id="banner-image"
              hasError={Boolean(errors.image)}
              {...register("image")}
            />
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {PRESET_PRODUCT_IMAGES.slice(0, 3).map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() =>
                  setValue("image", preset.url, { shouldValidate: true })
                }
                className="rounded border border-slate-200 px-2 py-0.5 text-xs text-slate-600 hover:bg-slate-50"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </FormField>

        <Checkbox
          id="banner-active"
          label="Active on storefront"
          {...register("active")}
        />

        <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            Save banner
          </Button>
        </div>
      </form>
    </Modal>
  );
}

interface FaqFormModalProps {
  isOpen: boolean;
  editingFaq: CmsFaq | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

export function CmsFaqFormModal({
  isOpen,
  editingFaq,
  onClose,
  onSaved,
}: FaqFormModalProps) {
  const actor = useActorMeta();
  const saveCmsFaq = usePhase5Store((state) => state.saveCmsFaq);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CmsFaqFormValues>({
    resolver: zodResolver(cmsFaqFormSchema),
    defaultValues: {
      question: "",
      answer: "",
      category: "Shipping",
      sortOrder: 1,
      status: "Published",
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    if (editingFaq) {
      reset({
        question: editingFaq.question,
        answer: editingFaq.answer,
        category: editingFaq.category,
        sortOrder: editingFaq.sortOrder,
        status: editingFaq.status,
      });
    } else {
      reset({
        question: "",
        answer: "",
        category: "Shipping",
        sortOrder: 1,
        status: "Published",
      });
    }
  }, [isOpen, editingFaq, reset]);

  async function onSubmit(values: CmsFaqFormValues) {
    setErrorMsg(null);
    try {
      const saved = await saveCmsFaq(editingFaq?.id ?? null, values, actor);
      onSaved(`FAQ "${saved.question}" saved.`);
      onClose();
    } catch (error) {
      setErrorMsg(
        error instanceof MockPhase5Error ? error.message : "Unable to save FAQ.",
      );
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingFaq ? "Edit FAQ" : "Add FAQ"}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {errorMsg && <Alert variant="error">{errorMsg}</Alert>}

        <FormField
          id="faq-question"
          label="Question"
          required
          error={errors.question?.message}
        >
          <TextInput
            id="faq-question"
            hasError={Boolean(errors.question)}
            {...register("question")}
          />
        </FormField>

        <FormField
          id="faq-answer"
          label="Answer"
          required
          error={errors.answer?.message}
        >
          <TextareaField
            id="faq-answer"
            rows={3}
            hasError={Boolean(errors.answer)}
            {...register("answer")}
          />
        </FormField>

        <div className="grid gap-3 sm:grid-cols-3">
          <FormField
            id="faq-category"
            label="Topic"
            required
            error={errors.category?.message}
          >
            <TextInput
              id="faq-category"
              hasError={Boolean(errors.category)}
              {...register("category")}
            />
          </FormField>

          <FormField
            id="faq-order"
            label="Order"
            required
            error={errors.sortOrder?.message}
          >
            <TextInput
              id="faq-order"
              type="number"
              min={1}
              hasError={Boolean(errors.sortOrder)}
              {...register("sortOrder", { valueAsNumber: true })}
            />
          </FormField>

          <FormField
            id="faq-status"
            label="Status"
            required
            error={errors.status?.message}
          >
            <SelectField
              id="faq-status"
              options={[
                { value: "Published", label: "Published" },
                { value: "Draft", label: "Draft" },
              ]}
              {...register("status")}
            />
          </FormField>
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            Save FAQ
          </Button>
        </div>
      </form>
    </Modal>
  );
}

interface BlogFormModalProps {
  isOpen: boolean;
  editingPost: CmsBlogPost | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

export function CmsBlogFormModal({
  isOpen,
  editingPost,
  onClose,
  onSaved,
}: BlogFormModalProps) {
  const actor = useActorMeta();
  const blogCategories = usePhase5Store((state) => state.blogCategories);
  const saveBlogPost = usePhase5Store((state) => state.saveBlogPost);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CmsBlogFormValues>({
    resolver: zodResolver(cmsBlogFormSchema),
    defaultValues: {
      title: "",
      slug: "",
      categoryId: blogCategories[0]?.id ?? "",
      excerpt: "",
      content: "",
      status: "Draft",
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    if (editingPost) {
      setSlugTouched(true);
      reset({
        title: editingPost.title,
        slug: editingPost.slug,
        categoryId: editingPost.categoryId,
        excerpt: editingPost.excerpt,
        content: editingPost.content,
        status: editingPost.status,
      });
    } else {
      setSlugTouched(false);
      reset({
        title: "",
        slug: "",
        categoryId: blogCategories[0]?.id ?? "",
        excerpt: "",
        content: "",
        status: "Draft",
      });
    }
  }, [isOpen, editingPost, blogCategories, reset]);

  function handleTitleChange(event: ChangeEvent<HTMLInputElement>) {
    const title = event.target.value;
    setValue("title", title, { shouldValidate: false });
    if (!slugTouched) {
      setValue("slug", slugifyCategoryName(title), { shouldValidate: false });
    }
  }

  async function onSubmit(values: CmsBlogFormValues) {
    setErrorMsg(null);
    try {
      const saved = await saveBlogPost(editingPost?.id ?? null, values, actor);
      onSaved(`Blog post "${saved.title}" saved.`);
      onClose();
    } catch (error) {
      setErrorMsg(
        error instanceof MockPhase5Error
          ? error.message
          : "Unable to save blog post.",
      );
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingPost ? "Edit Blog Post" : "Create Blog Post"}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {errorMsg && <Alert variant="error">{errorMsg}</Alert>}

        <FormField
          id="blog-title"
          label="Post title"
          required
          error={errors.title?.message}
        >
          <TextInput
            id="blog-title"
            hasError={Boolean(errors.title)}
            {...register("title", { onChange: handleTitleChange })}
          />
        </FormField>

        <div className="grid gap-3 sm:grid-cols-2">
          <FormField
            id="blog-slug"
            label="Slug"
            required
            error={errors.slug?.message}
          >
            <TextInput
              id="blog-slug"
              hasError={Boolean(errors.slug)}
              {...register("slug", { onChange: () => setSlugTouched(true) })}
            />
          </FormField>

          <FormField
            id="blog-category"
            label="Blog category"
            required
            error={errors.categoryId?.message}
          >
            <SelectField
              id="blog-category"
              options={blogCategories.map((c) => ({
                value: c.id,
                label: c.name,
              }))}
              {...register("categoryId")}
            />
          </FormField>
        </div>

        <FormField
          id="blog-excerpt"
          label="Excerpt"
          required
          error={errors.excerpt?.message}
        >
          <TextInput
            id="blog-excerpt"
            hasError={Boolean(errors.excerpt)}
            {...register("excerpt")}
          />
        </FormField>

        <FormField
          id="blog-content"
          label="Article content"
          required
          error={errors.content?.message}
        >
          <TextareaField
            id="blog-content"
            rows={4}
            hasError={Boolean(errors.content)}
            {...register("content")}
          />
        </FormField>

        <FormField
          id="blog-status"
          label="Status"
          required
          error={errors.status?.message}
        >
          <SelectField
            id="blog-status"
            options={[
              { value: "Published", label: "Published" },
              { value: "Draft", label: "Draft" },
            ]}
            {...register("status")}
          />
        </FormField>

        <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            Save post
          </Button>
        </div>
      </form>
    </Modal>
  );
}

