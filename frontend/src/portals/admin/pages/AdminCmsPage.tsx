import {
  BookOpen,
  Edit2,
  FileText,
  HelpCircle,
  Image,
  Plus,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Alert } from "@/components/feedback/Alert";
import { ConfirmDialog } from "@/components/feedback/ConfirmDialog";
import { EmptyState } from "@/components/feedback/EmptyState";
import { SearchInput } from "@/components/forms/SearchInput";
import { TextInput } from "@/components/forms/TextInput";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { slugifyCategoryName } from "@/features/catalogue/utils/catalogueHelpers";
import {
  CmsBannerFormModal,
  CmsBlogFormModal,
  CmsFaqFormModal,
} from "@/features/cms/components/CmsEntityModals";
import { CmsPageFormModal } from "@/features/cms/components/CmsPageFormModal";
import { useActorMeta } from "@/hooks/useActorMeta";
import { MockPhase5Error, usePhase5Store } from "@/stores/phase5Store";
import type {
  CmsBanner,
  CmsBlogPost,
  CmsFaq,
  CmsPage,
  CmsPublishStatus,
} from "@/types/phase5.types";
import { cn } from "@/utils/cn";
import { formatShortDate } from "@/utils/formatters";

type CmsTab = "pages" | "banners" | "faqs" | "blogs";

type DeleteTarget =
  | { kind: "page"; item: CmsPage }
  | { kind: "banner"; item: CmsBanner }
  | { kind: "faq"; item: CmsFaq }
  | { kind: "blog"; item: CmsBlogPost };

export function AdminCmsPage() {
  const actor = useActorMeta();
  const cmsPages = usePhase5Store((state) => state.cmsPages);
  const cmsBanners = usePhase5Store((state) => state.cmsBanners);
  const cmsFaqs = usePhase5Store((state) => state.cmsFaqs);
  const blogCategories = usePhase5Store((state) => state.blogCategories);
  const blogPosts = usePhase5Store((state) => state.blogPosts);

  const deleteCmsPage = usePhase5Store((state) => state.deleteCmsPage);
  const deleteCmsBanner = usePhase5Store((state) => state.deleteCmsBanner);
  const deleteCmsFaq = usePhase5Store((state) => state.deleteCmsFaq);
  const deleteBlogPost = usePhase5Store((state) => state.deleteBlogPost);
  const createBlogCategory = usePhase5Store(
    (state) => state.createBlogCategory,
  );
  const deleteBlogCategory = usePhase5Store(
    (state) => state.deleteBlogCategory,
  );

  const [activeTab, setActiveTab] = useState<CmsTab>("pages");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | CmsPublishStatus>(
    "ALL",
  );
  const [feedback, setFeedback] = useState<{
    variant: "success" | "error";
    message: string;
  } | null>(null);

  const [isPageModalOpen, setIsPageModalOpen] = useState(false);
  const [editingPage, setEditingPage] = useState<CmsPage | null>(null);

  const [isBannerModalOpen, setIsBannerModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<CmsBanner | null>(null);

  const [isFaqModalOpen, setIsFaqModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<CmsFaq | null>(null);

  const [isBlogModalOpen, setIsBlogModalOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState<CmsBlogPost | null>(null);

  const [newBlogCategoryName, setNewBlogCategoryName] = useState("");

  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const filteredPages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cmsPages.filter((page) => {
      if (statusFilter !== "ALL" && page.status !== statusFilter) return false;
      if (!q) return true;
      return (
        page.title.toLowerCase().includes(q) ||
        page.slug.toLowerCase().includes(q)
      );
    });
  }, [cmsPages, searchQuery, statusFilter]);

  const blogCategoryMap = useMemo(
    () => new Map(blogCategories.map((c) => [c.id, c.name])),
    [blogCategories],
  );

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      if (deleteTarget.kind === "page") {
        await deleteCmsPage(deleteTarget.item.id, actor);
        setFeedback({
          variant: "success",
          message: `CMS page "${deleteTarget.item.title}" deleted.`,
        });
      } else if (deleteTarget.kind === "banner") {
        await deleteCmsBanner(deleteTarget.item.id, actor);
        setFeedback({
          variant: "success",
          message: `Banner "${deleteTarget.item.title}" deleted.`,
        });
      } else if (deleteTarget.kind === "faq") {
        await deleteCmsFaq(deleteTarget.item.id, actor);
        setFeedback({
          variant: "success",
          message: "FAQ entry deleted.",
        });
      } else {
        await deleteBlogPost(deleteTarget.item.id, actor);
        setFeedback({
          variant: "success",
          message: `Blog post "${deleteTarget.item.title}" deleted.`,
        });
      }
      setDeleteTarget(null);
    } catch (error) {
      setDeleteError(
        error instanceof MockPhase5Error
          ? error.message
          : "Unable to complete delete.",
      );
    } finally {
      setIsDeleting(false);
    }
  }

  async function handleAddBlogCategory() {
    const trimmed = newBlogCategoryName.trim();
    if (trimmed.length < 2) return;
    try {
      const created = await createBlogCategory(
        trimmed,
        slugifyCategoryName(trimmed),
      );
      setNewBlogCategoryName("");
      setFeedback({
        variant: "success",
        message: `Blog category "${created.name}" added.`,
      });
    } catch (error) {
      setFeedback({
        variant: "error",
        message:
          error instanceof MockPhase5Error
            ? error.message
            : "Could not add blog category.",
      });
    }
  }

  async function handleRemoveBlogCategory(id: string) {
    try {
      await deleteBlogCategory(id);
      setFeedback({ variant: "success", message: "Blog category removed." });
    } catch (error) {
      setFeedback({
        variant: "error",
        message:
          error instanceof MockPhase5Error
            ? error.message
            : "Could not remove blog category.",
      });
    }
  }

  const tabs: Array<{ id: CmsTab; label: string; icon: typeof FileText }> = [
    { id: "pages", label: `CMS Pages (${cmsPages.length})`, icon: FileText },
    { id: "banners", label: `Banners (${cmsBanners.length})`, icon: Image },
    { id: "faqs", label: `FAQs (${cmsFaqs.length})`, icon: HelpCircle },
    {
      id: "blogs",
      label: `Blog & Categories (${blogPosts.length})`,
      icon: BookOpen,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="CMS"
        description="Manage storefront content pages, promotional banners, FAQs, and blog articles."
        actions={
          <Button
            type="button"
            variant="primary"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => {
              setFeedback(null);
              if (activeTab === "pages") {
                setEditingPage(null);
                setIsPageModalOpen(true);
              } else if (activeTab === "banners") {
                setEditingBanner(null);
                setIsBannerModalOpen(true);
              } else if (activeTab === "faqs") {
                setEditingFaq(null);
                setIsFaqModalOpen(true);
              } else {
                setEditingBlog(null);
                setIsBlogModalOpen(true);
              }
            }}
          >
            {activeTab === "pages"
              ? "Create Page"
              : activeTab === "banners"
                ? "Add Banner"
                : activeTab === "faqs"
                  ? "Add FAQ"
                  : "Create Blog Post"}
          </Button>
        }
      />

      {feedback && (
        <Alert variant={feedback.variant}>{feedback.message}</Alert>
      )}

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="CMS sections"
        className="flex flex-wrap gap-2 border-b border-slate-200 pb-3"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors",
                isActive
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 hover:text-slate-900",
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. CMS Pages */}
      {activeTab === "pages" && (
        <div className="space-y-4">
          <Card>
            <CardContent className="grid gap-3 p-4 sm:grid-cols-12">
              <div className="sm:col-span-8">
                <SearchInput
                  aria-label="Search CMS pages"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search pages by title or slug..."
                />
              </div>

              <div className="sm:col-span-4">
                <select
                  aria-label="Filter CMS pages by status"
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(
                      event.target.value as "ALL" | CmsPublishStatus,
                    )
                  }
                  className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                >
                  <option value="ALL">All statuses</option>
                  <option value="Published">Published</option>
                  <option value="Draft">Draft</option>
                </select>
              </div>
            </CardContent>
          </Card>

          <Card className="overflow-hidden">
            {filteredPages.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  title="No CMS pages found"
                  description="Create a new page or adjust your search filter."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase">
                    <tr>
                      <th className="px-5 py-3.5">Page Title & Slug</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5">Last Updated</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {filteredPages.map((page) => (
                      <tr key={page.id}>
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-slate-900">
                            {page.title}
                          </p>
                          <p className="font-mono text-xs text-slate-500">
                            /{page.slug}
                          </p>
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge
                            variant={
                              page.status === "Published"
                                ? "success"
                                : "warning"
                            }
                          >
                            {page.status}
                          </Badge>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-600">
                          {formatShortDate(page.updatedAt)} · {page.updatedBy}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="flex justify-end gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              aria-label={`Edit ${page.title}`}
                              onClick={() => {
                                setEditingPage(page);
                                setIsPageModalOpen(true);
                              }}
                              leftIcon={<Edit2 className="h-3.5 w-3.5" />}
                            >
                              Edit
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              aria-label={`Delete ${page.title}`}
                              onClick={() => {
                                setDeleteError(null);
                                setDeleteTarget({ kind: "page", item: page });
                              }}
                              className="text-red-600 hover:bg-red-50 hover:text-red-700"
                              leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                            >
                              Delete
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* 2. Banners */}
      {activeTab === "banners" && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {cmsBanners.map((banner) => (
            <Card key={banner.id} className="overflow-hidden">
              <img
                src={banner.image}
                alt={banner.title}
                className="h-36 w-full border-b border-slate-200 object-cover"
              />
              <CardContent className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Badge variant="info">{banner.placement}</Badge>
                    <h3 className="mt-1.5 font-semibold text-slate-900">
                      {banner.title}
                    </h3>
                    <p className="text-xs text-slate-500">{banner.subtitle}</p>
                  </div>
                  <Badge variant={banner.active ? "success" : "neutral"}>
                    {banner.active ? "Active" : "Inactive"}
                  </Badge>
                </div>

                <p className="text-xs text-slate-500">
                  CTA: <span className="font-medium">{banner.ctaText}</span> →{" "}
                  <code>{banner.ctaUrl}</code>
                </p>

                <div className="flex justify-end gap-1.5 border-t border-slate-100 pt-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setEditingBanner(banner);
                      setIsBannerModalOpen(true);
                    }}
                    leftIcon={<Edit2 className="h-3.5 w-3.5" />}
                  >
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-red-600 hover:bg-red-50"
                    onClick={() => {
                      setDeleteError(null);
                      setDeleteTarget({ kind: "banner", item: banner });
                    }}
                    leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                  >
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* 3. FAQs */}
      {activeTab === "faqs" && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-3.5">Question & Answer</th>
                  <th className="px-5 py-3.5">Topic</th>
                  <th className="px-5 py-3.5">Order</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {cmsFaqs.map((faq) => (
                  <tr key={faq.id}>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">
                        {faq.question}
                      </p>
                      <p className="mt-1 max-w-xl text-xs text-slate-600">
                        {faq.answer}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant="neutral">{faq.category}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">
                      #{faq.sortOrder}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge
                        variant={
                          faq.status === "Published" ? "success" : "warning"
                        }
                      >
                        {faq.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEditingFaq(faq);
                            setIsFaqModalOpen(true);
                          }}
                          leftIcon={<Edit2 className="h-3.5 w-3.5" />}
                        >
                          Edit
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:bg-red-50"
                          onClick={() => {
                            setDeleteError(null);
                            setDeleteTarget({ kind: "faq", item: faq });
                          }}
                          leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* 4. Blogs & Blog Categories */}
      {activeTab === "blogs" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="overflow-hidden lg:col-span-8">
            <CardHeader>
              <CardTitle>Blog Posts</CardTitle>
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-3">Post</th>
                    <th className="px-5 py-3">Category</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {blogPosts.map((post) => (
                    <tr key={post.id}>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">
                          {post.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          /{post.slug} · {post.author}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant="neutral">
                          {blogCategoryMap.get(post.categoryId) ?? "General"}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge
                          variant={
                            post.status === "Published" ? "success" : "warning"
                          }
                        >
                          {post.status}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setEditingBlog(post);
                              setIsBlogModalOpen(true);
                            }}
                            leftIcon={<Edit2 className="h-3.5 w-3.5" />}
                          >
                            Edit
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:bg-red-50"
                            onClick={() => {
                              setDeleteError(null);
                              setDeleteTarget({ kind: "blog", item: post });
                            }}
                            leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                          >
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="lg:col-span-4">
            <CardHeader>
              <CardTitle>Blog Categories</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <TextInput
                  aria-label="New blog category name"
                  value={newBlogCategoryName}
                  onChange={(event) =>
                    setNewBlogCategoryName(event.target.value)
                  }
                  placeholder="New category..."
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void handleAddBlogCategory()}
                >
                  Add
                </Button>
              </div>

              <ul className="divide-y divide-slate-100">
                {blogCategories.map((cat) => (
                  <li
                    key={cat.id}
                    className="flex items-center justify-between py-2 text-sm"
                  >
                    <div>
                      <p className="font-medium text-slate-900">{cat.name}</p>
                      <p className="text-xs text-slate-400">/{cat.slug}</p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Delete blog category ${cat.name}`}
                      onClick={() => void handleRemoveBlogCategory(cat.id)}
                      className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      )}

      <CmsPageFormModal
        isOpen={isPageModalOpen}
        editingPage={editingPage}
        onClose={() => setIsPageModalOpen(false)}
        onSaved={(message) => setFeedback({ variant: "success", message })}
      />

      <CmsBannerFormModal
        isOpen={isBannerModalOpen}
        editingBanner={editingBanner}
        onClose={() => setIsBannerModalOpen(false)}
        onSaved={(message) => setFeedback({ variant: "success", message })}
      />

      <CmsFaqFormModal
        isOpen={isFaqModalOpen}
        editingFaq={editingFaq}
        onClose={() => setIsFaqModalOpen(false)}
        onSaved={(message) => setFeedback({ variant: "success", message })}
      />

      <CmsBlogFormModal
        isOpen={isBlogModalOpen}
        editingPost={editingBlog}
        onClose={() => setIsBlogModalOpen(false)}
        onSaved={(message) => setFeedback({ variant: "success", message })}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Confirm deletion"
        description="Are you sure you want to delete this CMS item?"
        confirmLabel="Delete"
        isLoading={isDeleting}
        errorMessage={deleteError}
        onConfirm={handleConfirmDelete}
        onClose={() => {
          setDeleteError(null);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}

