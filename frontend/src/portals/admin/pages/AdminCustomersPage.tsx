import { Eye, Users } from "lucide-react";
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
import { getCustomerStatusBadgeVariant } from "@/features/operations/utils/statusBadges";
import { useOperationsStore } from "@/stores/operationsStore";
import type {
  CustomerSegment,
  CustomerStatus,
} from "@/types/operations.types";
import { formatCurrency } from "@/utils/formatters";
import { getInitials } from "@/utils/initials";

export function AdminCustomersPage() {
  const customers = useOperationsStore((state) => state.customers);
  const orders = useOperationsStore((state) => state.orders);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | CustomerStatus>(
    "ALL",
  );
  const [segmentFilter, setSegmentFilter] = useState<"ALL" | CustomerSegment>(
    "ALL",
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [isLoadingView, setIsLoadingView] = useState(false);

  const orderStatsByCustomer = useMemo(() => {
    const map = new Map<string, { count: number; totalSpend: number }>();
    for (const order of orders) {
      const existing = map.get(order.customerId) ?? { count: 0, totalSpend: 0 };
      const spendToAdd =
        order.status === "Cancelled" ? 0 : order.totalAmount;
      map.set(order.customerId, {
        count: existing.count + 1,
        totalSpend: existing.totalSpend + spendToAdd,
      });
    }
    return map;
  }, [orders]);

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return customers.filter((customer) => {
      if (statusFilter !== "ALL" && customer.status !== statusFilter) {
        return false;
      }
      if (segmentFilter !== "ALL" && customer.segment !== segmentFilter) {
        return false;
      }
      if (!q) return true;
      return (
        customer.name.toLowerCase().includes(q) ||
        customer.email.toLowerCase().includes(q) ||
        customer.phone.toLowerCase().includes(q) ||
        customer.city.toLowerCase().includes(q)
      );
    });
  }, [customers, searchQuery, segmentFilter, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCustomers.length / pageSize),
  );
  const safePage = Math.min(currentPage, totalPages);

  const paginatedCustomers = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredCustomers.slice(start, start + pageSize);
  }, [filteredCustomers, pageSize, safePage]);

  function resetFilters() {
    setSearchQuery("");
    setStatusFilter("ALL");
    setSegmentFilter("ALL");
    setCurrentPage(1);
  }

  function handleSimulateRefresh() {
    setIsLoadingView(true);
    setTimeout(() => setIsLoadingView(false), 260);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        description="Inspect customer profiles, account status, segments, and purchase history."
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
        <CardContent className="p-4">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="md:col-span-6">
              <SearchInput
                aria-label="Search customers"
                value={searchQuery}
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search by name, email, phone, or city..."
              />
            </div>

            <div className="md:col-span-3">
              <select
                aria-label="Filter by customer segment"
                value={segmentFilter}
                onChange={(event) => {
                  setSegmentFilter(
                    event.target.value as "ALL" | CustomerSegment,
                  );
                  setCurrentPage(1);
                }}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              >
                <option value="ALL">All segments</option>
                <option value="Retail">Retail</option>
                <option value="VIP">VIP</option>
                <option value="B2B">B2B</option>
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                aria-label="Filter by customer status"
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value as "ALL" | CustomerStatus);
                  setCurrentPage(1);
                }}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              >
                <option value="ALL">All statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Blocked">Blocked</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Customer Table */}
      <Card className="overflow-hidden">
        {isLoadingView ? (
          <TableSkeleton rows={5} withThumbnail />
        ) : paginatedCustomers.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Users className="h-5 w-5" aria-hidden="true" />}
              title="No customers found"
              description="No customer records match your current search or filter criteria."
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
                      Customer
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Contact & Location
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Segment
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Orders & Spend
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Status
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-right">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {paginatedCustomers.map((customer) => {
                    const stats = orderStatsByCustomer.get(customer.id) ?? {
                      count: 0,
                      totalSpend: 0,
                    };

                    return (
                      <tr
                        key={customer.id}
                        className="transition-colors hover:bg-slate-50/70"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white">
                              {getInitials(customer.name)}
                            </div>
                            <div className="min-w-0">
                              <Link
                                to={`/admin/customers/${customer.id}`}
                                className="block truncate font-semibold text-slate-900 hover:text-blue-600"
                              >
                                {customer.name}
                              </Link>
                              <p className="truncate text-xs text-slate-500">
                                {customer.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-3.5">
                          <p className="text-sm text-slate-800">
                            {customer.phone}
                          </p>
                          <p className="text-xs text-slate-500">
                            {customer.city}, {customer.state}
                          </p>
                        </td>

                        <td className="px-5 py-3.5">
                          <Badge
                            variant={
                              customer.segment === "VIP"
                                ? "info"
                                : customer.segment === "B2B"
                                  ? "success"
                                  : "neutral"
                            }
                          >
                            {customer.segment}
                          </Badge>
                        </td>

                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-slate-900">
                            {formatCurrency(stats.totalSpend)}
                          </p>
                          <p className="text-xs text-slate-500">
                            {stats.count} {stats.count === 1 ? "order" : "orders"}
                          </p>
                        </td>

                        <td className="px-5 py-3.5">
                          <Badge
                            variant={getCustomerStatusBadgeVariant(
                              customer.status,
                            )}
                          >
                            {customer.status}
                          </Badge>
                        </td>

                        <td className="px-5 py-3.5 text-right">
                          <Link
                            to={`/admin/customers/${customer.id}`}
                            aria-label={`View ${customer.name}`}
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
              totalItems={filteredCustomers.length}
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

