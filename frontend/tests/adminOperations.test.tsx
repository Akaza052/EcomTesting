import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import { AppRoutes } from "@/app/router/AppRouter";
import {
  INITIAL_CUSTOMERS,
  INITIAL_INVENTORY,
  INITIAL_ORDERS,
  INITIAL_STOCK_MOVEMENTS,
} from "@/services/mockOperationsData";
import { useAuthStore } from "@/stores/authStore";
import { useOperationsStore } from "@/stores/operationsStore";

function renderAdminAt(path: string) {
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
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("Phase 4 — Orders, Customers and Inventory", () => {
  beforeEach(() => {
    useOperationsStore.setState({
      orders: INITIAL_ORDERS.map((o) => ({
        ...o,
        items: o.items.map((i) => ({ ...i })),
        payment: { ...o.payment },
        shipping: { ...o.shipping },
        statusHistory: o.statusHistory.map((h) => ({ ...h })),
      })),
      customers: INITIAL_CUSTOMERS.map((c) => ({ ...c })),
      inventory: INITIAL_INVENTORY.map((i) => ({ ...i })),
      stockMovements: INITIAL_STOCK_MOVEMENTS.map((m) => ({ ...m })),
    });
  });

  it("filters orders by search, status, and date and updates order status with confirmation", async () => {
    renderAdminAt("/admin/orders");

    expect(screen.getByText("ORD-94821")).toBeInTheDocument();
    expect(screen.getByLabelText("Next page")).toBeEnabled();

    fireEvent.change(screen.getByLabelText("Search orders"), {
      target: { value: "ORD-94821" },
    });
    expect(screen.getByText("Ananya Sharma")).toBeInTheDocument();
    expect(screen.queryByText("ORD-94820")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("link", { name: "View ORD-94821" }));

    expect(
      await screen.findByRole("heading", { name: "ORD-94821" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Ordered Products")).toBeInTheDocument();
    expect(screen.getByText("Payment Information")).toBeInTheDocument();
    expect(screen.getByText("Shipping Information")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/order status/i), {
      target: { value: "Shipped" },
    });
    fireEvent.change(screen.getByLabelText(/tracking number/i), {
      target: { value: "BDX-999111222" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Update Order Status" }),
    );

    expect(
      await screen.findByRole("heading", {
        name: /confirm order status update/i,
      }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Confirm update" }));

    expect(
      await screen.findByText(
        /order ORD-94821 status updated to "Shipped"\./i,
        {},
        { timeout: 3000 },
      ),
    ).toBeInTheDocument();
  }, 15000);

  it("searches customers and displays customer contact info and order history", async () => {
    renderAdminAt("/admin/customers");

    fireEvent.change(screen.getByLabelText("Search customers"), {
      target: { value: "Ananya" },
    });
    expect(screen.getByText("ananya.sharma@example.com")).toBeInTheDocument();
    expect(screen.queryByText("Rohan Kulkarni")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("link", { name: "View Ananya Sharma" }));

    expect(
      await screen.findByRole("heading", { name: "Ananya Sharma" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Contact Information")).toBeInTheDocument();
    expect(screen.getByText("ORD-94821")).toBeInTheDocument();
    expect(screen.getByText("ORD-94711")).toBeInTheDocument();
  });

  it("displays inventory stock indicators, validates stock adjustment, and logs movement history", async () => {
    renderAdminAt("/admin/inventory");

    expect(
      screen.getAllByText("AeroPulse ANC Headphones").length,
    ).toBeGreaterThan(0);
    expect(screen.getByText("Stock Movement History")).toBeInTheDocument();

    // Open stock adjustment modal for AeroPulse ANC Headphones (available: 9)
    fireEvent.click(
      screen.getByRole("button", {
        name: /adjust stock for aeropulse anc headphones/i,
      }),
    );

    expect(
      await screen.findByRole("heading", { name: "Stock Adjustment" }),
    ).toBeInTheDocument();

    // Attempting to decrease more than available stock shows validation error
    fireEvent.change(screen.getByLabelText(/adjustment type/i), {
      target: { value: "Decrease" },
    });
    fireEvent.change(screen.getByLabelText(/quantity/i), {
      target: { value: "50" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Review & Confirm" }));

    expect(
      await screen.findByText(/cannot decrease by 50 units/i),
    ).toBeInTheDocument();

    // Switch to Increase by 25 units and confirm
    fireEvent.change(screen.getByLabelText(/adjustment type/i), {
      target: { value: "Increase" },
    });
    fireEvent.change(screen.getByLabelText(/quantity/i), {
      target: { value: "25" },
    });
    fireEvent.change(screen.getByLabelText(/notes/i), {
      target: { value: "PO-2026-425 received" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Review & Confirm" }));

    expect(
      await screen.findByRole("heading", { name: /confirm stock adjustment/i }),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "Confirm adjustment" }),
    );

    expect(
      await screen.findByText(
        /stock adjusted for "aeropulse anc headphones" \(\+25 units → 34 available/i,
        {},
        { timeout: 3000 },
      ),
    ).toBeInTheDocument();
    expect(screen.getByText("PO-2026-425 received")).toBeInTheDocument();
  }, 15000);
});
