import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import { AppRoutes } from "@/app/router/AppRouter";
import { useAuthStore } from "@/stores/authStore";

function renderAuthenticatedDashboard() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  useAuthStore.setState({
    user: {
      id: "adm_01",
      name: "Aarav Menon",
      email: "admin@zecser.com",
      role: "Super Admin",
      department: "Platform Administration",
      lastLoginAt: "Today, 09:42 AM",
    },
    token: "mock-token",
    rememberMe: true,
    isAuthenticated: true,
    isHydrated: true,
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={["/admin/dashboard"]}>
        <AppRoutes />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("Phase 2 — Admin Dashboard and Analytics", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  it("renders all 6 summary cards, 6 analytics charts, and 4 recent activity feeds", async () => {
    renderAuthenticatedDashboard();

    // Summary cards
    expect(
      await screen.findByText("Total Revenue", {}, { timeout: 2000 }),
    ).toBeInTheDocument();
    expect(screen.getByText("Total Orders")).toBeInTheDocument();
    expect(screen.getByText("Total Products")).toBeInTheDocument();
    expect(screen.getByText("Total Customers")).toBeInTheDocument();
    expect(screen.getByText("Low-Stock Products")).toBeInTheDocument();
    expect(screen.getByText("Pending Orders")).toBeInTheDocument();
    expect(screen.getByText("₹18,45,290")).toBeInTheDocument();

    // Analytics charts
    expect(screen.getByText("Sales Overview")).toBeInTheDocument();
    expect(screen.getByText("Revenue Trends")).toBeInTheDocument();
    expect(screen.getByText("Orders Overview")).toBeInTheDocument();
    expect(screen.getByText("Monthly Sales")).toBeInTheDocument();
    expect(screen.getByText("Best-Selling Products")).toBeInTheDocument();
    expect(screen.getByText("Order Status Distribution")).toBeInTheDocument();

    // Recent activities
    expect(screen.getByText("Recent Orders")).toBeInTheDocument();
    expect(
      screen.getByText("Recent Customer Registrations"),
    ).toBeInTheDocument();
    expect(screen.getByText("Recent Stock Updates")).toBeInTheDocument();
    expect(screen.getByText("Recent Admin Activities")).toBeInTheDocument();
  });

  it("updates dashboard metrics when switching date presets and validates custom date range", async () => {
    renderAuthenticatedDashboard();

    expect(
      await screen.findByText("₹18,45,290", {}, { timeout: 2000 }),
    ).toBeInTheDocument();

    // Switch to Today
    fireEvent.click(screen.getByRole("button", { name: "Today" }));
    expect(
      await screen.findByText("₹1,42,850", {}, { timeout: 2000 }),
    ).toBeInTheDocument();

    // Switch to Last 7 days
    fireEvent.click(screen.getByRole("button", { name: "Last 7 days" }));
    expect(
      await screen.findByText("₹6,84,920", {}, { timeout: 2000 }),
    ).toBeInTheDocument();

    // Open Custom date range and verify invalid range error
    fireEvent.click(screen.getByRole("button", { name: "Custom date range" }));
    fireEvent.change(screen.getByLabelText("Start date"), {
      target: { value: "2026-12-08" },
    });
    fireEvent.change(screen.getByLabelText("End date"), {
      target: { value: "2026-12-01" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Apply range" }));

    expect(
      await screen.findByText(/end date must be on or after start date/i),
    ).toBeInTheDocument();
  });

  it("displays empty states across charts and activity feeds when data is empty", async () => {
    renderAuthenticatedDashboard();

    expect(
      await screen.findByText("Total Revenue", {}, { timeout: 2000 }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /empty state/i }));

    expect(
      await screen.findAllByText(
        "No analytics data for this range",
        {},
        { timeout: 2000 },
      ),
    ).toHaveLength(6);
    expect(screen.getByText("No recent orders")).toBeInTheDocument();
    expect(screen.getByText("No customer registrations")).toBeInTheDocument();
    expect(screen.getByText("No stock movements")).toBeInTheDocument();
    expect(screen.getByText("No admin activities")).toBeInTheDocument();
  });
});
