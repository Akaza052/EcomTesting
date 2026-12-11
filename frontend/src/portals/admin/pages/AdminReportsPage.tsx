import { useQuery } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { useState } from "react";
import { APP_CONFIG } from "@/app/config/appConfig";
import { BestSellingProductsChart } from "@/components/charts/BestSellingProductsChart";
import { OrdersOverviewChart } from "@/components/charts/OrdersOverviewChart";
import { RevenueTrendChart } from "@/components/charts/RevenueTrendChart";
import { SalesOverviewChart } from "@/components/charts/SalesOverviewChart";
import { Alert } from "@/components/feedback/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getInventoryStockBadge } from "@/features/operations/utils/statusBadges";
import { useActorMeta } from "@/hooks/useActorMeta";
import { DashboardFilterBar } from "@/portals/admin/components/dashboard/DashboardFilterBar";
import { fetchMockDashboardData } from "@/services/mockDashboardService";
import { useOperationsStore } from "@/stores/operationsStore";
import { usePhase5Store } from "@/stores/phase5Store";
import type {
  DashboardDateFilter,
  DateRangePreset,
} from "@/types/dashboard.types";
import type { ReportExportFormat, ReportTabId } from "@/types/phase5.types";
import { cn } from "@/utils/cn";
import { downloadTextFile, toCsv } from "@/utils/exportFile";
import {
  formatCurrency,
  formatNumber,
  getOffsetIsoDate,
  getTodayIsoDate,
} from "@/utils/formatters";

const REPORT_TABS: Array<{ id: ReportTabId; label: string }> = [
  { id: "sales", label: "Sales Reports" },
  { id: "revenue", label: "Revenue Reports" },
  { id: "orders", label: "Order Reports" },
  { id: "products", label: "Product Performance" },
  { id: "inventory", label: "Inventory Reports" },
  { id: "customers", label: "Customer Reports" },
];

export function AdminReportsPage() {
  const actor = useActorMeta();
  const recordActivity = usePhase5Store((state) => state.recordActivity);
  const orders = useOperationsStore((state) => state.orders);
  const customers = useOperationsStore((state) => state.customers);
  const inventory = useOperationsStore((state) => state.inventory);

  const [activeTab, setActiveTab] = useState<ReportTabId>("sales");
  const [exportFormat, setExportFormat] = useState<ReportExportFormat>(
    (APP_CONFIG.reportExportFormat as ReportExportFormat) || "CSV",
  );
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  const [filter, setFilter] = useState<DashboardDateFilter>(() => ({
    preset: "30d",
    startDate: getOffsetIsoDate(29),
    endDate: getTodayIsoDate(),
  }));
  const [simulateEmpty, setSimulateEmpty] = useState(false);
  const [refreshNonce, setRefreshNonce] = useState(0);

  const { data, isPending, isFetching, refetch } = useQuery({
    queryKey: ["admin-reports", filter, simulateEmpty, refreshNonce],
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

  function handleExportReport() {
    const slug = `${activeTab}-report-${getTodayIsoDate()}`;
    let headers: string[] = [];
    let rows: Array<Array<string | number>> = [];

    if (activeTab === "sales" && data) {
      headers = ["Period", "Gross Sales", "Net Sales", "Target"];
      rows = data.salesOverview.map((p) => [
        p.label,
        p.grossSales,
        p.netSales,
        p.target,
      ]);
    } else if (activeTab === "revenue" && data) {
      headers = ["Period", "Current Revenue", "Previous Period Revenue"];
      rows = data.revenueTrends.map((p) => [
        p.label,
        p.revenue,
        p.previousPeriodRevenue,
      ]);
    } else if (activeTab === "orders" && data) {
      headers = ["Status", "Count"];
      rows = data.orderStatusDistribution.map((s) => [s.status, s.count]);
    } else if (activeTab === "products" && data) {
      headers = ["Product", "SKU", "Category", "Units Sold", "Revenue"];
      rows = data.bestSellingProducts.map((p) => [
        p.name,
        p.sku,
        p.category,
        p.unitsSold,
        p.revenue,
      ]);
    } else if (activeTab === "inventory") {
      headers = ["Product", "SKU", "Warehouse", "Available", "Reserved"];
      rows = inventory.map((i) => [
        i.productName,
        i.sku,
        i.warehouse,
        i.availableStock,
        i.reservedStock,
      ]);
    } else {
      headers = ["Customer", "Email", "Segment", "City", "Status"];
      rows = customers.map((c) => [c.name, c.email, c.segment, c.city, c.status]);
    }

    if (exportFormat === "JSON") {
      downloadTextFile(
        `${slug}.json`,
        JSON.stringify({ report: activeTab, period: periodLabel, headers, rows }, null, 2),
        "application/json",
      );
    } else if (exportFormat === "PDF Summary") {
      const text = [
        `ZECser Commerce — ${activeTab.toUpperCase()} REPORT`,
        `Period: ${periodLabel}`,
        `Generated: ${getTodayIsoDate()}`,
        "",
        headers.join(" | "),
        ...rows.map((r) => r.join(" | ")),
      ].join("\n");
      downloadTextFile(`${slug}.txt`, text, "text/plain");
    } else {
      downloadTextFile(`${slug}.csv`, toCsv(headers, rows), "text/csv");
    }

    recordActivity({
      actor,
      module: "Reports & Analytics",
      action: `Exported ${activeTab} report (${exportFormat})`,
      target: periodLabel,
    });
    setExportMessage(
      `Exported ${activeTab} report (${exportFormat}) for ${periodLabel}.`,
    );
  }

  return (
    <div className="space-y-6">
      {/* Header + Export Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-900">
            Reports & Analytics
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Detailed commercial reports across sales, revenue, orders, products,
            inventory, and customers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Export format"
            value={exportFormat}
            onChange={(event) =>
              setExportFormat(event.target.value as ReportExportFormat)
            }
            className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
          >
            <option value="CSV">CSV</option>
            <option value="JSON">JSON</option>
            <option value="PDF Summary">PDF Summary</option>
          </select>

          <Button
            type="button"
            variant="primary"
            onClick={handleExportReport}
            leftIcon={<Download className="h-4 w-4" />}
          >
            Export Report
          </Button>
        </div>
      </div>

      {exportMessage && <Alert variant="success">{exportMessage}</Alert>}

      {/* Date Range Filters */}
      <DashboardFilterBar
        filter={filter}
        periodLabel={periodLabel}
        isFetching={isLoading}
        simulateEmpty={simulateEmpty}
        onSelectPreset={handleSelectPreset}
        onApplyCustomRange={(startDate, endDate) => {
          setSimulateEmpty(false);
          setFilter({ preset: "custom", startDate, endDate });
        }}
        onRefresh={() => {
          setRefreshNonce((prev) => prev + 1);
          void refetch();
        }}
        onToggleEmptyPreview={() => setSimulateEmpty((prev) => !prev)}
      />

      {/* Report Tabs */}
      <div
        role="tablist"
        aria-label="Report categories"
        className="flex flex-wrap gap-2 border-b border-slate-200 pb-3"
      >
        {REPORT_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "rounded-lg px-3.5 py-2 text-xs font-medium transition-colors",
                isActive
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 hover:text-slate-900",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Report Panels */}
      {activeTab === "sales" && (
        <div className="space-y-6">
          <SalesOverviewChart
            data={data?.salesOverview ?? []}
            periodLabel={periodLabel}
            isLoading={isLoading}
          />
          <Card>
            <CardHeader>
              <CardTitle>Sales Breakdown</CardTitle>
              <CardDescription>
                Gross vs net sales performance for {periodLabel}
              </CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto p-0">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-3">Interval</th>
                    <th className="px-5 py-3">Gross Sales</th>
                    <th className="px-5 py-3">Net Sales</th>
                    <th className="px-5 py-3">Target</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {(data?.salesOverview ?? []).map((row) => (
                    <tr key={row.label}>
                      <td className="px-5 py-3 font-medium text-slate-900">
                        {row.label}
                      </td>
                      <td className="px-5 py-3">
                        {formatCurrency(row.grossSales)}
                      </td>
                      <td className="px-5 py-3 font-semibold text-slate-900">
                        {formatCurrency(row.netSales)}
                      </td>
                      <td className="px-5 py-3 text-slate-600">
                        {formatCurrency(row.target)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "revenue" && (
        <div className="space-y-6">
          <RevenueTrendChart
            data={data?.revenueTrends ?? []}
            periodLabel={periodLabel}
            isLoading={isLoading}
          />
          <Card>
            <CardHeader>
              <CardTitle>Revenue Comparison Ledger</CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto p-0">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-3">Bucket</th>
                    <th className="px-5 py-3">Current Period</th>
                    <th className="px-5 py-3">Previous Period</th>
                    <th className="px-5 py-3">Variance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {(data?.revenueTrends ?? []).map((row) => {
                    const diff = row.revenue - row.previousPeriodRevenue;
                    return (
                      <tr key={row.label}>
                        <td className="px-5 py-3 font-medium">{row.label}</td>
                        <td className="px-5 py-3 font-semibold">
                          {formatCurrency(row.revenue)}
                        </td>
                        <td className="px-5 py-3 text-slate-600">
                          {formatCurrency(row.previousPeriodRevenue)}
                        </td>
                        <td className="px-5 py-3">
                          <Badge variant={diff >= 0 ? "success" : "danger"}>
                            {diff >= 0 ? "+" : ""}
                            {formatCurrency(diff)}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "orders" && (
        <div className="space-y-6">
          <OrdersOverviewChart
            data={data?.ordersOverview ?? []}
            periodLabel={periodLabel}
            isLoading={isLoading}
          />
          <Card>
            <CardHeader>
              <CardTitle>Order Fulfillment Summary</CardTitle>
              <CardDescription>
                {orders.length} active mock orders tracked across statuses
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-3">
              {(data?.orderStatusDistribution ?? []).map((item) => (
                <div
                  key={item.status}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                >
                  <p className="text-xs font-medium text-slate-500">
                    {item.status}
                  </p>
                  <p className="mt-1 text-2xl font-semibold text-slate-900">
                    {formatNumber(item.count)}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "products" && (
        <div className="space-y-6">
          <BestSellingProductsChart
            data={data?.bestSellingProducts ?? []}
            periodLabel={periodLabel}
            isLoading={isLoading}
          />
          <Card>
            <CardHeader>
              <CardTitle>Product Performance Table</CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto p-0">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-3">Product</th>
                    <th className="px-5 py-3">SKU</th>
                    <th className="px-5 py-3">Category</th>
                    <th className="px-5 py-3">Units Sold</th>
                    <th className="px-5 py-3 text-right">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {(data?.bestSellingProducts ?? []).map((prod) => (
                    <tr key={prod.id}>
                      <td className="px-5 py-3 font-semibold text-slate-900">
                        {prod.name}
                      </td>
                      <td className="px-5 py-3 font-mono text-xs text-slate-600">
                        {prod.sku}
                      </td>
                      <td className="px-5 py-3 text-slate-600">
                        {prod.category}
                      </td>
                      <td className="px-5 py-3 font-medium">
                        {formatNumber(prod.unitsSold)}
                      </td>
                      <td className="px-5 py-3 text-right font-semibold">
                        {formatCurrency(prod.revenue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "inventory" && (
        <Card>
          <CardHeader>
            <CardTitle>Inventory Valuation & Stock Health Report</CardTitle>
            <CardDescription>
              Warehouse-by-warehouse available and reserved stock positions
            </CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto p-0">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-3">Product</th>
                  <th className="px-5 py-3">Warehouse</th>
                  <th className="px-5 py-3">Available</th>
                  <th className="px-5 py-3">Reserved</th>
                  <th className="px-5 py-3">Health</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {inventory.map((item) => {
                  const badge = getInventoryStockBadge(item);
                  return (
                    <tr key={item.id}>
                      <td className="px-5 py-3 font-semibold text-slate-900">
                        {item.productName}{" "}
                        <span className="font-mono text-xs font-normal text-slate-500">
                          ({item.sku})
                        </span>
                      </td>
                      <td className="px-5 py-3 text-slate-600">
                        {item.warehouse}
                      </td>
                      <td className="px-5 py-3 font-medium">
                        {item.availableStock}
                      </td>
                      <td className="px-5 py-3 text-slate-600">
                        {item.reservedStock}
                      </td>
                      <td className="px-5 py-3">
                        <Badge variant={badge.variant}>{badge.label}</Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {activeTab === "customers" && (
        <Card>
          <CardHeader>
            <CardTitle>Customer Segment & Retention Report</CardTitle>
            <CardDescription>
              Distribution across Retail, VIP, and B2B buyer accounts
            </CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto p-0">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Segment</th>
                  <th className="px-5 py-3">City</th>
                  <th className="px-5 py-3">Marketing Consent</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {customers.map((customer) => (
                  <tr key={customer.id}>
                    <td className="px-5 py-3 font-semibold text-slate-900">
                      {customer.name}
                    </td>
                    <td className="px-5 py-3">
                      <Badge variant="info">{customer.segment}</Badge>
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {customer.city}
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {customer.marketingConsent ? "Opted in" : "Opted out"}
                    </td>
                    <td className="px-5 py-3">
                      <Badge
                        variant={
                          customer.status === "Active"
                            ? "success"
                            : customer.status === "Blocked"
                              ? "danger"
                              : "neutral"
                        }
                      >
                        {customer.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

