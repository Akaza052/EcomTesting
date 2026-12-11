import { Edit2, Plus, TicketPercent, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Alert } from "@/components/feedback/Alert";
import { ConfirmDialog } from "@/components/feedback/ConfirmDialog";
import { EmptyState } from "@/components/feedback/EmptyState";
import { SearchInput } from "@/components/forms/SearchInput";
import { PageHeader } from "@/components/layout/PageHeader";
import { Pagination } from "@/components/tables/Pagination";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/card";
import { CouponFormModal } from "@/features/coupons/components/CouponFormModal";
import { useActorMeta } from "@/hooks/useActorMeta";
import { MockPhase5Error, usePhase5Store } from "@/stores/phase5Store";
import type {
  Coupon,
  CouponDiscountType,
  CouponStatus,
} from "@/types/phase5.types";
import { formatCurrency, formatShortDate } from "@/utils/formatters";

function getCouponBadgeVariant(
  status: CouponStatus,
): "success" | "info" | "warning" | "neutral" | "danger" {
  switch (status) {
    case "Active":
      return "success";
    case "Scheduled":
      return "info";
    case "Expired":
      return "danger";
    default:
      return "neutral";
  }
}

export function AdminCouponsPage() {
  const actor = useActorMeta();
  const coupons = usePhase5Store((state) => state.coupons);
  const deleteCoupon = usePhase5Store((state) => state.deleteCoupon);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | CouponStatus>("ALL");
  const [typeFilter, setTypeFilter] = useState<"ALL" | CouponDiscountType>(
    "ALL",
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [deletingCoupon, setDeletingCoupon] = useState<Coupon | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filteredCoupons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return coupons.filter((coupon) => {
      if (statusFilter !== "ALL" && coupon.status !== statusFilter) {
        return false;
      }
      if (typeFilter !== "ALL" && coupon.discountType !== typeFilter) {
        return false;
      }
      if (!q) return true;
      return (
        coupon.code.toLowerCase().includes(q) ||
        coupon.description.toLowerCase().includes(q)
      );
    });
  }, [coupons, searchQuery, statusFilter, typeFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredCoupons.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedCoupons = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredCoupons.slice(start, start + pageSize);
  }, [filteredCoupons, pageSize, safePage]);

  async function handleConfirmDelete() {
    if (!deletingCoupon) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await deleteCoupon(deletingCoupon.id, actor);
      setFeedback(`Coupon "${deletingCoupon.code}" deleted.`);
      setDeletingCoupon(null);
    } catch (error) {
      setDeleteError(
        error instanceof MockPhase5Error
          ? error.message
          : "Unable to delete coupon.",
      );
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Coupons"
        description="Manage promotional codes, discount caps, usage limits, and product/category eligibility."
        actions={
          <Button
            type="button"
            variant="primary"
            onClick={() => {
              setFeedback(null);
              setEditingCoupon(null);
              setIsFormOpen(true);
            }}
            leftIcon={<Plus className="h-4 w-4" />}
          >
            Create Coupon
          </Button>
        }
      />

      {feedback && <Alert variant="success">{feedback}</Alert>}

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="md:col-span-6">
              <SearchInput
                aria-label="Search coupons"
                value={searchQuery}
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search by coupon code or description..."
              />
            </div>

            <div className="md:col-span-3">
              <select
                aria-label="Filter by discount type"
                value={typeFilter}
                onChange={(event) => {
                  setTypeFilter(
                    event.target.value as "ALL" | CouponDiscountType,
                  );
                  setCurrentPage(1);
                }}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              >
                <option value="ALL">All discount types</option>
                <option value="Percentage">Percentage</option>
                <option value="Fixed Amount">Fixed Amount</option>
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                aria-label="Filter by coupon status"
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value as "ALL" | CouponStatus);
                  setCurrentPage(1);
                }}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              >
                <option value="ALL">All statuses</option>
                <option value="Active">Active</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Inactive">Inactive</option>
                <option value="Expired">Expired</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Coupon Table */}
      <Card className="overflow-hidden">
        {paginatedCoupons.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<TicketPercent className="h-5 w-5" aria-hidden="true" />}
              title="No coupons found"
              description="No promotional coupons match your search or status filter."
              action={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchQuery("");
                    setStatusFilter("ALL");
                    setTypeFilter("ALL");
                  }}
                >
                  Clear filters
                </Button>
              }
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  <tr>
                    <th scope="col" className="px-5 py-3.5">
                      Code & Offer
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Discount & Rules
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Usage
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Validity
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
                  {paginatedCoupons.map((coupon) => {
                    const restrictionSummary =
                      coupon.applicableCategoryIds.length === 0 &&
                      coupon.applicableProductIds.length === 0
                        ? "All products"
                        : `${coupon.applicableCategoryIds.length} cat · ${coupon.applicableProductIds.length} prod`;

                    return (
                      <tr
                        key={coupon.id}
                        className="transition-colors hover:bg-slate-50/70"
                      >
                        <td className="px-5 py-3.5">
                          <code className="rounded bg-blue-50 px-2 py-0.5 font-mono text-xs font-bold text-blue-700">
                            {coupon.code}
                          </code>
                          <p className="mt-1 max-w-xs text-xs text-slate-600">
                            {coupon.description}
                          </p>
                        </td>

                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-slate-900">
                            {coupon.discountType === "Percentage"
                              ? `${coupon.discountValue}% off`
                              : `${formatCurrency(coupon.discountValue)} off`}
                          </p>
                          <p className="text-xs text-slate-500">
                            Min {formatCurrency(coupon.minOrderAmount)}
                            {coupon.maxDiscount
                              ? ` · Max ${formatCurrency(coupon.maxDiscount)}`
                              : ""}{" "}
                            · {restrictionSummary}
                          </p>
                        </td>

                        <td className="px-5 py-3.5 text-slate-700">
                          {coupon.usedCount} /{" "}
                          {coupon.usageLimit ?? "Unlimited"}
                        </td>

                        <td className="px-5 py-3.5 text-xs text-slate-600">
                          <p>{formatShortDate(coupon.startDate)}</p>
                          <p className="text-slate-400">
                            to {formatShortDate(coupon.expiryDate)}
                          </p>
                        </td>

                        <td className="px-5 py-3.5">
                          <Badge variant={getCouponBadgeVariant(coupon.status)}>
                            {coupon.status}
                          </Badge>
                        </td>

                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              aria-label={`Edit ${coupon.code}`}
                              onClick={() => {
                                setFeedback(null);
                                setEditingCoupon(coupon);
                                setIsFormOpen(true);
                              }}
                              leftIcon={<Edit2 className="h-3.5 w-3.5" />}
                            >
                              Edit
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              aria-label={`Delete ${coupon.code}`}
                              onClick={() => {
                                setDeleteError(null);
                                setDeletingCoupon(coupon);
                              }}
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

            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              totalItems={filteredCoupons.length}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setCurrentPage(1);
              }}
            />
          </>
        )}
      </Card>

      <CouponFormModal
        isOpen={isFormOpen}
        editingCoupon={editingCoupon}
        onClose={() => setIsFormOpen(false)}
        onSaved={(message) => setFeedback(message)}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingCoupon)}
        title="Delete coupon"
        description={`Are you sure you want to delete coupon "${deletingCoupon?.code ?? ""}"?`}
        confirmLabel="Delete coupon"
        isLoading={isDeleting}
        errorMessage={deleteError}
        onConfirm={handleConfirmDelete}
        onClose={() => {
          setDeleteError(null);
          setDeletingCoupon(null);
        }}
      />
    </div>
  );
}

