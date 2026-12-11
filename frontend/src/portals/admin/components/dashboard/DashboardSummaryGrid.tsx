import {
  AlertTriangle,
  Clock,
  IndianRupee,
  Package,
  ShoppingCart,
  Users,
} from "lucide-react";
import { StatCard } from "@/components/ui/StatCard";
import type { DashboardSummaryMetrics } from "@/types/dashboard.types";
import { formatCurrency, formatNumber } from "@/utils/formatters";

interface DashboardSummaryGridProps {
  summary?: DashboardSummaryMetrics;
  periodLabel: string;
  isLoading: boolean;
}

export function DashboardSummaryGrid({
  summary,
  periodLabel,
  isLoading,
}: DashboardSummaryGridProps) {
  const safeSummary: DashboardSummaryMetrics = summary ?? {
    totalRevenue: 0,
    revenueDeltaPercent: 0,
    totalOrders: 0,
    ordersDeltaPercent: 0,
    totalProducts: 0,
    newProductsCount: 0,
    totalCustomers: 0,
    customersDeltaPercent: 0,
    lowStockProducts: 0,
    pendingOrders: 0,
  };

  return (
    <section aria-label="Dashboard summary metrics">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Revenue"
          value={formatCurrency(safeSummary.totalRevenue)}
          description={`Net sales · ${periodLabel}`}
          deltaPercent={safeSummary.revenueDeltaPercent}
          tone="info"
          icon={<IndianRupee className="h-4 w-4" aria-hidden="true" />}
          isLoading={isLoading}
        />

        <StatCard
          title="Total Orders"
          value={formatNumber(safeSummary.totalOrders)}
          description={`Orders placed · ${periodLabel}`}
          deltaPercent={safeSummary.ordersDeltaPercent}
          tone="default"
          icon={<ShoppingCart className="h-4 w-4" aria-hidden="true" />}
          isLoading={isLoading}
        />

        <StatCard
          title="Total Products"
          value={formatNumber(safeSummary.totalProducts)}
          description={`${formatNumber(safeSummary.newProductsCount)} added this period`}
          statusLabel="Active Catalogue"
          tone="success"
          icon={<Package className="h-4 w-4" aria-hidden="true" />}
          isLoading={isLoading}
        />

        <StatCard
          title="Total Customers"
          value={formatNumber(safeSummary.totalCustomers)}
          description="Registered buyer accounts"
          deltaPercent={safeSummary.customersDeltaPercent}
          tone="info"
          icon={<Users className="h-4 w-4" aria-hidden="true" />}
          isLoading={isLoading}
        />

        <StatCard
          title="Low-Stock Products"
          value={formatNumber(safeSummary.lowStockProducts)}
          description="Below warehouse reorder point"
          statusLabel={
            safeSummary.lowStockProducts > 0 ? "Reorder Needed" : "Healthy"
          }
          tone={safeSummary.lowStockProducts > 0 ? "warning" : "success"}
          icon={<AlertTriangle className="h-4 w-4" aria-hidden="true" />}
          isLoading={isLoading}
        />

        <StatCard
          title="Pending Orders"
          value={formatNumber(safeSummary.pendingOrders)}
          description="Awaiting confirmation or dispatch"
          statusLabel={
            safeSummary.pendingOrders > 0 ? "Action Queue" : "All Clear"
          }
          tone={safeSummary.pendingOrders > 0 ? "warning" : "success"}
          icon={<Clock className="h-4 w-4" aria-hidden="true" />}
          isLoading={isLoading}
        />
      </div>
    </section>
  );
}

