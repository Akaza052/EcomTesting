export type DateRangePreset = "today" | "7d" | "30d" | "custom";

export interface DashboardDateFilter {
  preset: DateRangePreset;
  startDate: string;
  endDate: string;
}

export interface DashboardSummaryMetrics {
  totalRevenue: number;
  revenueDeltaPercent: number;
  totalOrders: number;
  ordersDeltaPercent: number;
  totalProducts: number;
  newProductsCount: number;
  totalCustomers: number;
  customersDeltaPercent: number;
  lowStockProducts: number;
  pendingOrders: number;
}

export interface SalesOverviewPoint {
  label: string;
  grossSales: number;
  netSales: number;
  target: number;
}

export interface RevenueTrendPoint {
  label: string;
  revenue: number;
  previousPeriodRevenue: number;
}

export interface OrdersOverviewPoint {
  label: string;
  completed: number;
  cancelled: number;
}

export interface MonthlySalesPoint {
  month: string;
  sales: number;
  orders: number;
}

export interface BestSellingProductItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  unitsSold: number;
  revenue: number;
}

export type OrderStatusCategory =
  | "Delivered"
  | "Processing"
  | "Shipped"
  | "Pending"
  | "Cancelled";

export interface OrderStatusDistributionItem {
  status: OrderStatusCategory;
  count: number;
  color: string;
}

export interface RecentOrderActivity {
  id: string;
  orderNumber: string;
  customerName: string;
  itemsCount: number;
  totalAmount: number;
  status: OrderStatusCategory;
  placedAt: string;
}

export interface RecentCustomerActivity {
  id: string;
  name: string;
  email: string;
  segment: "Retail" | "VIP" | "B2B";
  city: string;
  registeredAt: string;
}

export interface RecentStockUpdateActivity {
  id: string;
  sku: string;
  productName: string;
  warehouse: string;
  change: number;
  remainingStock: number;
  status: "Restocked" | "Low Stock" | "Out of Stock" | "Adjusted";
  updatedAt: string;
}

export interface RecentAdminActivity {
  id: string;
  adminName: string;
  role: string;
  action: string;
  module: string;
  timestamp: string;
}

export interface AdminDashboardData {
  periodLabel: string;
  summary: DashboardSummaryMetrics;
  salesOverview: SalesOverviewPoint[];
  revenueTrends: RevenueTrendPoint[];
  ordersOverview: OrdersOverviewPoint[];
  monthlySales: MonthlySalesPoint[];
  bestSellingProducts: BestSellingProductItem[];
  orderStatusDistribution: OrderStatusDistributionItem[];
  recentOrders: RecentOrderActivity[];
  recentCustomers: RecentCustomerActivity[];
  recentStockUpdates: RecentStockUpdateActivity[];
  recentAdminActivities: RecentAdminActivity[];
}

