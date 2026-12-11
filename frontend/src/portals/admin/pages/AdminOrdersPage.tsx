import { Eye, ShoppingCart } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { EmptyState } from "@/components/feedback/EmptyState";
import { TableSkeleton } from "@/components/feedback/Skeleton";
import { SearchInput } from "@/components/forms/SearchInput";
import { PageHeader } from "@/components/layout/PageHeader";
import { Pagination } from "@/components/tables/Pagination";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/card";
import {
  getOrderStatusBadgeVariant,
  getPaymentStatusBadgeVariant,
} from "@/features/operations/utils/statusBadges";
import { useOperationsStore } from "@/stores/operationsStore";
import type { OrderStatus, PaymentStatus } from "@/types/operations.types";
import { formatCurrency, formatShortDate } from "@/utils/formatters";

export function AdminOrdersPage() {
  const orders = useOperationsStore((state) => state.orders);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | OrderStatus>("ALL");
  const [paymentFilter, setPaymentFilter] = useState<"ALL" | PaymentStatus>(
    "ALL",
  );
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [isLoadingView, setIsLoadingView] = useState(false);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== "ALL" && order.status !== statusFilter) {
        return false;
      }
      if (paymentFilter !== "ALL" && order.payment.status !== paymentFilter) {
        return false;
      }
      if (startDate && order.placedAt < startDate) {
        return false;
      }
      if (endDate && order.placedAt > endDate) {
        return false;
      }
      if (!q) return true;
      return (
        order.orderNumber.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.customerEmail.toLowerCase().includes(q) ||
        order.items.some(
          (item) =>
            item.productName.toLowerCase().includes(q) ||
            item.sku.toLowerCase().includes(q),
        )
      );
    });
  }, [endDate, orders, paymentFilter, searchQuery, startDate, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedOrders = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredOrders.slice(start, start + pageSize);
  }, [filteredOrders, pageSize, safePage]);

  function resetFilters() {
    setSearchQuery("");
    setStatusFilter("ALL");
    setPaymentFilter("ALL");
    setStartDate("");
    setEndDate("");
    setCurrentPage(1);
  }

  function handleSimulateRefresh() {
    setIsLoadingView(true);
    setTimeout(() => setIsLoadingView(false), 260);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Orders"
        description="Monitor order lifecycle, payment verification, shipping status, and fulfillment updates."
        actions={
          <Button
            type="button"
            variant="outline"
            onClick={handleSimulateRefresh}
            disabled={isLoadingView}
          >
            Refresh
          </Button>
        }
      />

      {/* Search & Filters */}
      <Card>
        <CardContent className="space-y-3 p-4">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="md:col-span-6">
              <SearchInput
                aria-label="Search orders"
                value={searchQuery}
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search by order #, customer, email, or SKU..."
              />
            </div>

            <div className="md:col-span-3">
              <select
                aria-label="Filter by order status"
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value as "ALL" | OrderStatus);
                  setCurrentPage(1);
                }}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              >
                <option value="ALL">All order statuses</option>
                <option value="Pending">Pending</option>
                <option value="Processing">Processing</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                aria-label="Filter by payment status"
                value={paymentFilter}
                onChange={(event) => {
                  setPaymentFilter(event.target.value as "ALL" | PaymentStatus);
                  setCurrentPage(1);
                }}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              >
                <option value="ALL">All payment statuses</option>
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
                <option value="Refunded">Refunded</option>
                <option value="Failed">Failed</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-3 border-t border-slate-100 pt-3">
            <div>
              <label
                htmlFor="orders-start-date"
                className="mb-1 block text-xs font-medium text-slate-600"
              >
                From date
              </label>
              <input
                id="orders-start-date"
                type="date"
                value={startDate}
                onChange={(event) => {
                  setStartDate(event.target.value);
                  setCurrentPage(1);
                }}
                className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label
                htmlFor="orders-end-date"
                className="mb-1 block text-xs font-medium text-slate-600"
              >
                To date
              </label>
              <input
                id="orders-end-date"
                type="date"
                value={endDate}
                onChange={(event) => {
                  setEndDate(event.target.value);
                  setCurrentPage(1);
                }}
                className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {(searchQuery ||
              statusFilter !== "ALL" ||
              paymentFilter !== "ALL" ||
              startDate ||
              endDate) && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={resetFilters}
              >
                Clear filters
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Orders Table */}
      <Card className="overflow-hidden">
        {isLoadingView ? (
          <TableSkeleton rows={5} />
        ) : paginatedOrders.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<ShoppingCart className="h-5 w-5" aria-hidden="true" />}
              title="No orders found"
              description="No orders match the current search query, status, or date range."
              action={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={resetFilters}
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
                      Order
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Customer
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Items & Total
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Payment
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Order Status
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-right">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {paginatedOrders.map((order) => {
                    const totalQty = order.items.reduce(
                      (sum, item) => sum + item.quantity,
                      0,
                    );
                    return (
                      <tr
                        key={order.id}
                        className="transition-colors hover:bg-slate-50/70"
                      >
                        <td className="px-5 py-3.5">
                          <Link
                            to={`/admin/orders/${order.id}`}
                            className="font-semibold text-slate-900 hover:text-blue-600"
                          >
                            {order.orderNumber}
                          </Link>
                          <p className="text-xs text-slate-500">
                            {formatShortDate(order.placedAt)}
                          </p>
                        </td>

                        <td className="px-5 py-3.5">
                          <Link
                            to={`/admin/customers/${order.customerId}`}
                            className="font-medium text-slate-800 hover:text-blue-600"
                          >
                            {order.customerName}
                          </Link>
                          <p className="text-xs text-slate-500">
                            {order.shipping.city}, {order.shipping.state}
                          </p>
                        </td>

                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-slate-900">
                            {formatCurrency(order.totalAmount)}
                          </p>
                          <p className="text-xs text-slate-500">
                            {totalQty} {totalQty === 1 ? "unit" : "units"}
                          </p>
                        </td>

                        <td className="px-5 py-3.5">
                          <div className="space-y-1">
                            <Badge
                              variant={getPaymentStatusBadgeVariant(
                                order.payment.status,
                              )}
                            >
                              {order.payment.status}
                            </Badge>
                            <p className="text-xs text-slate-500">
                              {order.payment.method}
                            </p>
                          </div>
                        </td>

                        <td className="px-5 py-3.5">
                          <Badge variant={getOrderStatusBadgeVariant(order.status)}>
                            {order.status}
                          </Badge>
                        </td>

                        <td className="px-5 py-3.5 text-right">
                          <Link
                            to={`/admin/orders/${order.id}`}
                            aria-label={`View ${order.orderNumber}`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            View
                          </Link>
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
              totalItems={filteredOrders.length}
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
    </div>
  );
}

