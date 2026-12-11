
import { useEffect, useState } from "react";
import {
  IndianRupee,
  ShoppingCart,
  Package,
  Clock,
  Bell,
  Search,
} from "lucide-react";

import StatCard from "./StatCard";
import RevenueChart from "./RevenueChart";
import SalesChart from "./SalesChart";
import "./Dashboard.css";

interface Summary {
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  totalRevenue: number;
}

interface RevenueItem {
  month: string;
  revenue: number;
}

interface SalesItem {
  month: string;
  orders: number;
  revenue: number;
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  createdAt: string;
}

interface TopProduct {
  id: number;
  name: string;
  sku: string;
  imageUrl: string | null;
  unitsSold: number;
  revenue: number;
}

interface BestCategory {
  categoryId: number;
  categoryName: string;
  unitsSold: number;
  revenue: number;
}

const API_URL = "http://localhost:5000/api/v1/dashboard";

export default function Dashboard() {
  const [summary, setSummary] = useState<Summary>({
    totalProducts: 0,
    totalOrders: 0,
    pendingOrders: 0,
    totalRevenue: 0,
  });

  const [revenue, setRevenue] = useState<RevenueItem[]>([]);
  const [sales, setSales] = useState<SalesItem[]>([]);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [bestCategories, setBestCategories] = useState<BestCategory[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const responses = await Promise.all([
          fetch(`${API_URL}/summary`),
          fetch(`${API_URL}/revenue`),
          fetch(`${API_URL}/sales`),
          fetch(`${API_URL}/recent-orders`),
          fetch(`${API_URL}/top-selling-products`),
          fetch(`${API_URL}/best-categories`),
        ]);

        if (responses.some((response) => !response.ok)) {
          throw new Error("Unable to fetch dashboard data");
        }

        const [
          summaryResult,
          revenueResult,
          salesResult,
          ordersResult,
          productsResult,
          categoriesResult,
        ] = await Promise.all(
          responses.map((response) => response.json())
        );

        setSummary(summaryResult.data);
        setRevenue(revenueResult.data);
        setSales(salesResult.data);
        setRecentOrders(ordersResult.data);
        setTopProducts(productsResult.data);
        setBestCategories(categoriesResult.data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const formatCurrency = (amount: number) =>
    `₹${amount.toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;

  return (
    <div className="dashboard-page">
      <header className="topbar">
        <div>
          <h1>Dashboard Overview</h1>
          <p>
            Welcome back! Here's what's happening with your store.
          </p>
        </div>

        <div className="topbar-actions">
          <button aria-label="Search">
            <Search />
          </button>
          <button aria-label="Notifications">
            <Bell />
          </button>
          <div className="avatar">A</div>
        </div>
      </header>

      {loading ? (
        <p className="status-message">Loading dashboard...</p>
      ) : error ? (
        <p className="error-message">{error}</p>
      ) : (
        <>
          <section className="stats-grid">
            <StatCard
              title="Total Revenue"
              value={formatCurrency(summary.totalRevenue)}
              icon={<IndianRupee />}
              description="From completed and delivered orders"
            />

            <StatCard
              title="Total Orders"
              value={summary.totalOrders.toLocaleString("en-IN")}
              icon={<ShoppingCart />}
              description="All orders received"
            />

            <StatCard
              title="Total Products"
              value={summary.totalProducts.toLocaleString("en-IN")}
              icon={<Package />}
              description="Products in your catalogue"
            />

            <StatCard
              title="Pending Orders"
              value={summary.pendingOrders.toLocaleString("en-IN")}
              icon={<Clock />}
              description="Orders awaiting processing"
            />
          </section>

          <section className="chart-section">
            <RevenueChart data={revenue} />
            <SalesChart data={sales} />
          </section>

          {/* Top-selling products */}
          <section className="performance-grid">
            <div className="chart-card">
              <div className="chart-heading">
                <h3>Top-selling Products</h3>
                <p>Top 5 products by units sold</p>
              </div>

              {topProducts.length === 0 ? (
                <div className="empty-orders">
                  No product sales available yet.
                </div>
              ) : (
                <div className="orders-table-wrapper">
                  <table className="orders-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>SKU</th>
                        <th>Units Sold</th>
                        <th>Revenue</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topProducts.map((product) => (
                        <tr key={product.id}>
                          <td>
                            <div className="product-cell">
                              {product.imageUrl ? (
                                <img
                                  src={product.imageUrl}
                                  alt={product.name}
                                  className="product-thumbnail"
                                />
                              ) : (
                                <div className="product-placeholder">
                                  <Package size={18} />
                                </div>
                              )}
                              <span className="order-number">
                                {product.name}
                              </span>
                            </div>
                          </td>
                          <td>{product.sku}</td>
                          <td>{product.unitsSold}</td>
                          <td>{formatCurrency(product.revenue)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Best-performing categories */}
            <div className="chart-card">
              <div className="chart-heading">
                <h3>Best-performing Categories</h3>
                <p>Top 5 categories by revenue</p>
              </div>

              {bestCategories.length === 0 ? (
                <div className="empty-orders">
                  No category sales available yet.
                </div>
              ) : (
                <div className="orders-table-wrapper">
                  <table className="orders-table">
                    <thead>
                      <tr>
                        <th>Category</th>
                        <th>Units Sold</th>
                        <th>Revenue</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bestCategories.map((category) => (
                        <tr key={category.categoryId}>
                          <td className="order-number">
                            {category.categoryName}
                          </td>
                          <td>{category.unitsSold}</td>
                          <td>{formatCurrency(category.revenue)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>

          {/* Recent Orders */}
          <section className="recent-orders-section">
            <div className="chart-card">
              <div className="chart-heading">
                <h3>Recent Orders</h3>
                <p>Latest 5 orders received by your store</p>
              </div>

              {recentOrders.length === 0 ? (
                <div className="empty-orders">
                  No orders available yet.
                </div>
              ) : (
                <div className="orders-table-wrapper">
                  <table className="orders-table">
                    <thead>
                      <tr>
                        <th>Order Number</th>
                        <th>Date</th>
                        <th>Amount</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentOrders.map((order) => (
                        <tr key={order.id}>
                          <td className="order-number">
                            {order.orderNumber}
                          </td>
                          <td>
                            {new Date(order.createdAt).toLocaleDateString(
                              "en-IN"
                            )}
                          </td>
                          <td>{formatCurrency(order.totalAmount)}</td>
                          <td>
                            <span
                              className={`order-status ${order.status.toLowerCase()}`}
                            >
                              {order.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

