import {
  Activity,
  Boxes,
  ShoppingBag,
  UserPlus,
} from "lucide-react";
import type { ReactNode } from "react";
import { EmptyState } from "@/components/feedback/EmptyState";
import { Skeleton } from "@/components/feedback/Skeleton";
import { Badge } from "@/components/ui/Badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getOrderStatusBadgeVariant } from "@/features/operations/utils/statusBadges";
import type {
  AdminDashboardData,
  RecentStockUpdateActivity,
} from "@/types/dashboard.types";
import { formatCurrency } from "@/utils/formatters";
import { getInitials } from "@/utils/initials";

interface ActivityPanelProps {
  title: string;
  description: string;
  isLoading: boolean;
  isEmpty: boolean;
  emptyTitle: string;
  emptyDescription: string;
  children: ReactNode;
}

function ActivityPanel({
  title,
  description,
  isLoading,
  isEmpty,
  emptyTitle,
  emptyDescription,
  children,
}: ActivityPanelProps) {
  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 p-5">
        {isLoading ? (
          <div className="space-y-3.5">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 p-3"
              >
                <div className="space-y-1.5">
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="h-3 w-48" />
                </div>
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
            ))}
          </div>
        ) : isEmpty ? (
          <EmptyState title={emptyTitle} description={emptyDescription} />
        ) : (
          children
        )}
      </CardContent>
    </Card>
  );
}

function getStockStatusVariant(
  status: RecentStockUpdateActivity["status"],
): "success" | "warning" | "danger" | "neutral" {
  switch (status) {
    case "Restocked":
      return "success";
    case "Low Stock":
      return "warning";
    case "Out of Stock":
      return "danger";
    default:
      return "neutral";
  }
}

interface RecentActivitiesSectionProps {
  data?: AdminDashboardData;
  isLoading: boolean;
}

export function RecentActivitiesSection({
  data,
  isLoading,
}: RecentActivitiesSectionProps) {
  const recentOrders = data?.recentOrders ?? [];
  const recentCustomers = data?.recentCustomers ?? [];
  const recentStockUpdates = data?.recentStockUpdates ?? [];
  const recentAdminActivities = data?.recentAdminActivities ?? [];

  return (
    <section aria-label="Recent platform activities" className="space-y-4">
      <div>
        <h2 className="text-base font-semibold text-slate-900">
          Recent Activities
        </h2>
        <p className="text-xs text-slate-500">
          Live operational feed across orders, customers, stock movements, and
          administrator actions.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* 1. Recent Orders */}
        <ActivityPanel
          title="Recent Orders"
          description="Latest customer purchases and fulfillment status"
          isLoading={isLoading}
          isEmpty={recentOrders.length === 0}
          emptyTitle="No recent orders"
          emptyDescription="No orders matched the selected date window."
        >
          <ul className="divide-y divide-slate-100">
            {recentOrders.map((order) => (
              <li
                key={order.id}
                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {order.orderNumber} · {order.customerName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {order.itemsCount}{" "}
                      {order.itemsCount === 1 ? "item" : "items"} ·{" "}
                      {order.placedAt}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className="text-sm font-semibold text-slate-900">
                    {formatCurrency(order.totalAmount)}
                  </span>
                  <Badge variant={getOrderStatusBadgeVariant(order.status)}>
                    {order.status}
                  </Badge>
                </div>
              </li>
            ))}
          </ul>
        </ActivityPanel>

        {/* 2. Recent Customer Registrations */}
        <ActivityPanel
          title="Recent Customer Registrations"
          description="Newly registered buyers across Retail, VIP, and B2B segments"
          isLoading={isLoading}
          isEmpty={recentCustomers.length === 0}
          emptyTitle="No customer registrations"
          emptyDescription="No new customer signups recorded in this period."
        >
          <ul className="divide-y divide-slate-100">
            {recentCustomers.map((customer) => (
              <li
                key={customer.id}
                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white">
                    {getInitials(customer.name)}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {customer.name}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {customer.email} · {customer.city}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-1">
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
                  <span className="text-[11px] text-slate-400">
                    {customer.registeredAt}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </ActivityPanel>

        {/* 3. Recent Stock Updates */}
        <ActivityPanel
          title="Recent Stock Updates"
          description="Warehouse inventory adjustments and reorder alerts"
          isLoading={isLoading}
          isEmpty={recentStockUpdates.length === 0}
          emptyTitle="No stock movements"
          emptyDescription="No inventory adjustments found for this range."
        >
          <ul className="divide-y divide-slate-100">
            {recentStockUpdates.map((stock) => {
              const deltaText =
                stock.change > 0 ? `+${stock.change}` : `${stock.change}`;
              return (
                <li
                  key={stock.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                      <Boxes className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {stock.productName}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {stock.sku} · {stock.warehouse} · {stock.updatedAt}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className="text-xs font-semibold text-slate-900">
                      {deltaText} ({stock.remainingStock} left)
                    </span>
                    <Badge variant={getStockStatusVariant(stock.status)}>
                      {stock.status}
                    </Badge>
                  </div>
                </li>
              );
            })}
          </ul>
        </ActivityPanel>

        {/* 4. Recent Admin Activities */}
        <ActivityPanel
          title="Recent Admin Activities"
          description="Audit trail of administrative actions and updates"
          isLoading={isLoading}
          isEmpty={recentAdminActivities.length === 0}
          emptyTitle="No admin activities"
          emptyDescription="No administrative audit events logged in this range."
        >
          <ul className="divide-y divide-slate-100">
            {recentAdminActivities.map((activity) => (
              <li
                key={activity.id}
                className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                    {activity.module === "Customers" ? (
                      <UserPlus className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Activity className="h-4 w-4" aria-hidden="true" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900">
                      {activity.action}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {activity.adminName} ({activity.role}) ·{" "}
                      {activity.timestamp}
                    </p>
                  </div>
                </div>

                <Badge variant="neutral" className="shrink-0">
                  {activity.module}
                </Badge>
              </li>
            ))}
          </ul>
        </ActivityPanel>
      </div>
    </section>
  );
}

