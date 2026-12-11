import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Boxes,
  Plus,
  SlidersHorizontal,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Alert } from "@/components/feedback/Alert";
import { EmptyState } from "@/components/feedback/EmptyState";
import { TableSkeleton } from "@/components/feedback/Skeleton";
import { SearchInput } from "@/components/forms/SearchInput";
import { PageHeader } from "@/components/layout/PageHeader";
import { Pagination } from "@/components/tables/Pagination";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { StockAdjustmentFormModal } from "@/features/operations/components/StockAdjustmentFormModal";
import { getInventoryStockBadge } from "@/features/operations/utils/statusBadges";
import { WAREHOUSE_LIST } from "@/services/mockOperationsData";
import { useOperationsStore } from "@/stores/operationsStore";
import type { InventoryItem } from "@/types/operations.types";
import { formatNumber, formatShortDate } from "@/utils/formatters";

type StockLevelFilter = "ALL" | "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";

export function AdminInventoryPage() {
  const inventory = useOperationsStore((state) => state.inventory);
  const stockMovements = useOperationsStore((state) => state.stockMovements);

  const [searchQuery, setSearchQuery] = useState("");
  const [warehouseFilter, setWarehouseFilter] = useState("ALL");
  const [stockFilter, setStockFilter] = useState<StockLevelFilter>("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [isLoadingView, setIsLoadingView] = useState(false);

  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const summary = useMemo(() => {
    let totalAvailable = 0;
    let totalReserved = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;

    for (const item of inventory) {
      totalAvailable += item.availableStock;
      totalReserved += item.reservedStock;
      if (item.availableStock <= 0) {
        outOfStockCount += 1;
      } else if (item.availableStock <= item.reorderThreshold) {
        lowStockCount += 1;
      }
    }

    return {
      totalAvailable,
      totalReserved,
      lowStockCount,
      outOfStockCount,
    };
  }, [inventory]);

  const filteredInventory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inventory.filter((item) => {
      if (warehouseFilter !== "ALL" && item.warehouse !== warehouseFilter) {
        return false;
      }
      if (stockFilter === "OUT_OF_STOCK" && item.availableStock > 0) {
        return false;
      }
      if (
        stockFilter === "LOW_STOCK" &&
        (item.availableStock <= 0 ||
          item.availableStock > item.reorderThreshold)
      ) {
        return false;
      }
      if (
        stockFilter === "IN_STOCK" &&
        item.availableStock <= item.reorderThreshold
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.productName.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.warehouse.toLowerCase().includes(q) ||
        item.binLocation.toLowerCase().includes(q)
      );
    });
  }, [inventory, searchQuery, stockFilter, warehouseFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredInventory.length / pageSize),
  );
  const safePage = Math.min(currentPage, totalPages);

  const paginatedInventory = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredInventory.slice(start, start + pageSize);
  }, [filteredInventory, pageSize, safePage]);

  function openAdjustmentModal(item: InventoryItem | null) {
    setSelectedItem(item);
    setIsAdjustModalOpen(true);
  }

  function resetFilters() {
    setSearchQuery("");
    setWarehouseFilter("ALL");
    setStockFilter("ALL");
    setCurrentPage(1);
  }

  function handleSimulateRefresh() {
    setIsLoadingView(true);
    setTimeout(() => setIsLoadingView(false), 260);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory"
        description="Track available vs reserved stock across warehouses, low-stock alerts, and stock movement history."
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={handleSimulateRefresh}
              disabled={isLoadingView}
            >
              Refresh
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={() => openAdjustmentModal(null)}
              leftIcon={<Plus className="h-4 w-4" />}
            >
              Adjust Stock
            </Button>
          </>
        }
      />

      {feedback && <Alert variant="success">{feedback}</Alert>}

      {/* Stock Overview Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-slate-500">
              Available Stock
            </p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">
              {formatNumber(summary.totalAvailable)}
            </p>
            <p className="mt-1 text-xs text-slate-500">Sellable units</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-slate-500">Reserved Stock</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">
              {formatNumber(summary.totalReserved)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Held for pending orders
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">
                Low-Stock SKUs
              </p>
              <AlertTriangle
                className="h-4 w-4 text-amber-600"
                aria-hidden="true"
              />
            </div>
            <p className="mt-1 text-2xl font-semibold text-amber-700">
              {summary.lowStockCount}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              At or below reorder threshold
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-slate-500">
              Out-of-Stock SKUs
            </p>
            <p className="mt-1 text-2xl font-semibold text-red-600">
              {summary.outOfStockCount}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Requires immediate restock
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Search & Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="md:col-span-6">
              <SearchInput
                aria-label="Search inventory"
                value={searchQuery}
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search by product name, SKU, warehouse, or bin..."
              />
            </div>

            <div className="md:col-span-3">
              <select
                aria-label="Filter by warehouse"
                value={warehouseFilter}
                onChange={(event) => {
                  setWarehouseFilter(event.target.value);
                  setCurrentPage(1);
                }}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              >
                <option value="ALL">All warehouses</option>
                {WAREHOUSE_LIST.map((wh) => (
                  <option key={wh} value={wh}>
                    {wh}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                aria-label="Filter by inventory stock status"
                value={stockFilter}
                onChange={(event) => {
                  setStockFilter(event.target.value as StockLevelFilter);
                  setCurrentPage(1);
                }}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              >
                <option value="ALL">All stock levels</option>
                <option value="IN_STOCK">In Stock</option>
                <option value="LOW_STOCK">Low Stock</option>
                <option value="OUT_OF_STOCK">Out of Stock</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Inventory Listing */}
      <Card className="overflow-hidden">
        {isLoadingView ? (
          <TableSkeleton rows={5} withThumbnail />
        ) : paginatedInventory.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Boxes className="h-5 w-5" aria-hidden="true" />}
              title="No inventory items found"
              description="No stock records match your search or warehouse filters."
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
                      Product
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Warehouse
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Available
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Reserved
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Stock Status
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-right">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {paginatedInventory.map((item) => {
                    const badge = getInventoryStockBadge(item);
                    return (
                      <tr
                        key={item.id}
                        className="transition-colors hover:bg-slate-50/70"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <img
                              src={item.image}
                              alt={item.productName}
                              className="h-10 w-10 shrink-0 rounded-lg border border-slate-200 object-cover"
                            />
                            <div>
                              <p className="font-semibold text-slate-900">
                                {item.productName}
                              </p>
                              <p className="text-xs text-slate-500">
                                SKU {item.sku} · {item.categoryName}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-3.5">
                          <p className="font-medium text-slate-800">
                            {item.warehouse}
                          </p>
                          <p className="text-xs text-slate-500">
                            Bin {item.binLocation} · Updated{" "}
                            {formatShortDate(item.updatedAt)}
                          </p>
                        </td>

                        <td className="px-5 py-3.5">
                          <span className="font-semibold text-slate-900">
                            {item.availableStock}
                          </span>
                          <span className="ml-1 text-xs text-slate-500">
                            (min {item.reorderThreshold})
                          </span>
                        </td>

                        <td className="px-5 py-3.5 text-slate-700">
                          {item.reservedStock}
                        </td>

                        <td className="px-5 py-3.5">
                          <Badge variant={badge.variant}>{badge.label}</Badge>
                        </td>

                        <td className="px-5 py-3.5 text-right">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            aria-label={`Adjust stock for ${item.productName}`}
                            onClick={() => openAdjustmentModal(item)}
                            leftIcon={
                              <SlidersHorizontal className="h-3.5 w-3.5" />
                            }
                          >
                            Adjust Stock
                          </Button>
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
              totalItems={filteredInventory.length}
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

      {/* Stock Movement History */}
      <Card>
        <CardHeader>
          <CardTitle>Stock Movement History</CardTitle>
          <CardDescription>
            Auditable log of stock increases, deductions, and cycle count
            adjustments.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {stockMovements.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="No stock movements recorded"
                description="Stock adjustments will appear here once submitted."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase">
                  <tr>
                    <th scope="col" className="px-5 py-3">
                      Product
                    </th>
                    <th scope="col" className="px-5 py-3">
                      Warehouse
                    </th>
                    <th scope="col" className="px-5 py-3">
                      Change
                    </th>
                    <th scope="col" className="px-5 py-3">
                      Reason & Notes
                    </th>
                    <th scope="col" className="px-5 py-3">
                      Actor & Time
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {stockMovements.map((mov) => {
                    const isPositive = mov.quantityDelta >= 0;
                    const deltaLabel = isPositive
                      ? `+${mov.quantityDelta}`
                      : `${mov.quantityDelta}`;
                    return (
                      <tr key={mov.id}>
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-slate-900">
                            {mov.productName}
                          </p>
                          <p className="text-xs text-slate-500">
                            SKU {mov.sku}
                          </p>
                        </td>

                        <td className="px-5 py-3.5 text-slate-700">
                          {mov.warehouse}
                        </td>

                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-1.5">
                            <Badge variant={isPositive ? "success" : "warning"}>
                              {isPositive ? (
                                <ArrowUpRight
                                  className="mr-0.5 h-3 w-3"
                                  aria-hidden="true"
                                />
                              ) : (
                                <ArrowDownRight
                                  className="mr-0.5 h-3 w-3"
                                  aria-hidden="true"
                                />
                              )}
                              {deltaLabel}
                            </Badge>
                            <span className="text-xs text-slate-500">
                              ({mov.previousAvailable} → {mov.newAvailable})
                            </span>
                          </div>
                        </td>

                        <td className="px-5 py-3.5">
                          <p className="font-medium text-slate-800">
                            {mov.reason}
                          </p>
                          {mov.notes && (
                            <p className="text-xs text-slate-500">{mov.notes}</p>
                          )}
                        </td>

                        <td className="px-5 py-3.5">
                          <p className="text-xs font-medium text-slate-800">
                            {mov.performedBy}
                          </p>
                          <p className="text-xs text-slate-400">
                            {mov.timestamp}
                          </p>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <StockAdjustmentFormModal
        isOpen={isAdjustModalOpen}
        preselectedItem={selectedItem}
        onClose={() => setIsAdjustModalOpen(false)}
        onSuccess={(message) => setFeedback(message)}
      />
    </div>
  );
}

