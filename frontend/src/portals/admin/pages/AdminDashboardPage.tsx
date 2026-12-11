import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { BestSellingProductsChart } from "@/components/charts/BestSellingProductsChart";
import { MonthlySalesChart } from "@/components/charts/MonthlySalesChart";
import { OrdersOverviewChart } from "@/components/charts/OrdersOverviewChart";
import { OrderStatusDistributionChart } from "@/components/charts/OrderStatusDistributionChart";
import { RevenueTrendChart } from "@/components/charts/RevenueTrendChart";
import { SalesOverviewChart } from "@/components/charts/SalesOverviewChart";
import { Alert } from "@/components/feedback/Alert";
import { DashboardFilterBar } from "@/portals/admin/components/dashboard/DashboardFilterBar";
import { DashboardSummaryGrid } from "@/portals/admin/components/dashboard/DashboardSummaryGrid";
import { RecentActivitiesSection } from "@/portals/admin/components/dashboard/RecentActivitiesSection";
import { fetchMockDashboardData } from "@/services/mockDashboardService";
import type {
  DashboardDateFilter,
  DateRangePreset,
} from "@/types/dashboard.types";
import { getOffsetIsoDate, getTodayIsoDate } from "@/utils/formatters";

export function AdminDashboardPage() {
  const [filter, setFilter] = useState<DashboardDateFilter>(() => ({
    preset: "30d",
    startDate: getOffsetIsoDate(29),
    endDate: getTodayIsoDate(),
  }));
  const [simulateEmpty, setSimulateEmpty] = useState(false);
  const [refreshNonce, setRefreshNonce] = useState(0);

  const { data, isPending, isFetching, isError, refetch } = useQuery({
    queryKey: ["admin-dashboard", filter, simulateEmpty, refreshNonce],
    queryFn: () => fetchMockDashboardData(filter, simulateEmpty),
  });

  const isLoading = isPending || isFetching;
  const periodLabel = data?.periodLabel ?? "Last 30 days";

  function handleSelectPreset(preset: DateRangePreset) {
    setSimulateEmpty(false);
    if (preset === "today") {
      const today = getTodayIsoDate();
      setFilter({ preset: "today", startDate: today, endDate: today });
      return;
    }
    if (preset === "7d") {
      setFilter({
        preset: "7d",
        startDate: getOffsetIsoDate(6),
        endDate: getTodayIsoDate(),
      });
      return;
    }
    if (preset === "30d") {
      setFilter({
        preset: "30d",
        startDate: getOffsetIsoDate(29),
        endDate: getTodayIsoDate(),
      });
      return;
    }
    setFilter((prev) => ({ ...prev, preset: "custom" }));
  }

  function handleApplyCustomRange(startDate: string, endDate: string) {
    setSimulateEmpty(false);
    setFilter({ preset: "custom", startDate, endDate });
  }

  function handleRefresh() {
    setRefreshNonce((prev) => prev + 1);
    void refetch();
  }

  return (
    <div className="space-y-6">
      {/* Date range filter bar */}
      <DashboardFilterBar
        filter={filter}
        periodLabel={periodLabel}
        isFetching={isLoading}
        simulateEmpty={simulateEmpty}
        onSelectPreset={handleSelectPreset}
        onApplyCustomRange={handleApplyCustomRange}
        onRefresh={handleRefresh}
        onToggleEmptyPreview={() => setSimulateEmpty((prev) => !prev)}
      />

      {isError && (
        <Alert variant="error" title="Unable to load dashboard analytics">
          Mock dashboard data failed to load. Please retry using the Refresh
          button.
        </Alert>
      )}

      {/* 1. Summary KPI cards */}
      <DashboardSummaryGrid
        summary={data?.summary}
        periodLabel={periodLabel}
        isLoading={isLoading}
      />

      {/* 2. Analytics charts */}
      <section aria-label="Dashboard analytics charts" className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          <SalesOverviewChart
            data={data?.salesOverview ?? []}
            periodLabel={periodLabel}
            isLoading={isLoading}
          />
          <RevenueTrendChart
            data={data?.revenueTrends ?? []}
            periodLabel={periodLabel}
            isLoading={isLoading}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <OrdersOverviewChart
            data={data?.ordersOverview ?? []}
            periodLabel={periodLabel}
            isLoading={isLoading}
          />
          <MonthlySalesChart
            data={data?.monthlySales ?? []}
            isLoading={isLoading}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <BestSellingProductsChart
              data={data?.bestSellingProducts ?? []}
              periodLabel={periodLabel}
              isLoading={isLoading}
            />
          </div>
          <div className="lg:col-span-5">
            <OrderStatusDistributionChart
              data={data?.orderStatusDistribution ?? []}
              periodLabel={periodLabel}
              isLoading={isLoading}
            />
          </div>
        </div>
      </section>

      {/* 3. Recent activities */}
      <RecentActivitiesSection data={data} isLoading={isLoading} />
    </div>
  );
}

