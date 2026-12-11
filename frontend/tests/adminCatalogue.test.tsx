import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import { AppRoutes } from "@/app/router/AppRouter";
import {
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
} from "@/services/mockCatalogueData";
import { useAuthStore } from "@/stores/authStore";
import { useCatalogueStore } from "@/stores/catalogueStore";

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

describe("Phase 3 — Product and Category Management", () => {
  beforeEach(() => {
    useCatalogueStore.setState({
      products: INITIAL_PRODUCTS.map((p) => ({
        ...p,
        images: [...p.images],
        variants: p.variants.map((v) => ({ ...v })),
        tax: { ...p.tax },
        stock: { ...p.stock },
      })),
      categories: INITIAL_CATEGORIES.map((c) => ({ ...c })),
    });
  });

  it("supports product search, filtering, sorting, pagination, and delete confirmation", async () => {
    renderAdminAt("/admin/products");

    expect(screen.getByText(/AeroPulse ANC Headphones/i)).toBeInTheDocument();
    expect(screen.getByLabelText("Next page")).toBeEnabled();

    fireEvent.click(screen.getByLabelText("Next page"));
    expect(screen.getByText(/Merino Crewneck Knit/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Search products"), {
      target: { value: "VoltDock" },
    });
    expect(screen.getByText(/VoltDock 7-in-1 USB-C Hub/i)).toBeInTheDocument();
    expect(screen.queryByText(/Merino Crewneck Knit/i)).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /delete voltdock 7-in-1 usb-c hub/i }),
    );
    expect(
      await screen.findByRole("heading", { name: /delete product/i }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Delete product" }));

    expect(
      await screen.findByText(/was deleted\./i, {}, { timeout: 3000 }),
    ).toBeInTheDocument();
  });

  it("validates product form and creates a new product with a variant", async () => {
    renderAdminAt("/admin/products/new");

    fireEvent.click(screen.getByRole("button", { name: "Create Product" }));
    expect(
      await screen.findByText(/product name must be at least 2 characters/i),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/product name/i), {
      target: { value: "Studio Mechanical Keyboard" },
    });
    fireEvent.change(screen.getByLabelText(/^sku/i), {
      target: { value: "KEY-9001" },
    });
    fireEvent.change(screen.getByLabelText(/brand/i), {
      target: { value: "KeyCraft" },
    });
    fireEvent.change(screen.getByLabelText(/description/i), {
      target: {
        value:
          "Hot-swappable wireless mechanical keyboard with aluminum frame.",
      },
    });
    fireEvent.change(screen.getByLabelText(/regular price/i), {
      target: { value: "4500" },
    });
    fireEvent.change(screen.getByLabelText(/discount price/i), {
      target: { value: "5000" },
    });
    fireEvent.change(screen.getByLabelText(/base stock quantity/i), {
      target: { value: "25" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Create Product" }));
    expect(
      await screen.findByText(
        /discount price must be less than the regular price/i,
      ),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/discount price/i), {
      target: { value: "3999" },
    });
    fireEvent.click(screen.getByRole("button", { name: /add variant/i }));
    fireEvent.change(screen.getByLabelText(/variant name/i), {
      target: { value: "Tactile Brown" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Create Product" }));

    expect(
      await screen.findByText(
        /product "studio mechanical keyboard" \(KEY-9001\) was created\./i,
        {},
        { timeout: 6000 },
      ),
    ).toBeInTheDocument();
  }, 15000);

  it("displays product details and allows editing via reusable ProductForm", async () => {
    renderAdminAt("/admin/products/prod_1");

    expect(
      await screen.findByRole("heading", { name: "AeroPulse ANC Headphones" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Matte Midnight")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("link", { name: /edit product/i }));
    expect(
      await screen.findByRole("heading", { name: "Edit Product", level: 2 }),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/product name/i), {
      target: { value: "AeroPulse ANC Headphones Gen 2" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save Changes" }));

    expect(
      await screen.findByText(/updated successfully\./i, {}, { timeout: 3000 }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "AeroPulse ANC Headphones Gen 2" }),
    ).toBeInTheDocument();
  }, 15000);

  it("creates, edits, and deletes a category and blocks deleting non-empty parent categories", async () => {
    renderAdminAt("/admin/categories");

    // 1. Add subcategory
    fireEvent.click(screen.getByRole("button", { name: "Add Category" }));
    expect(
      await screen.findByRole("heading", { name: "Add Category" }),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/category name/i), {
      target: { value: "Smart Watches" },
    });
    fireEvent.change(screen.getByLabelText(/parent category/i), {
      target: { value: "cat_electronics" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create category" }));

    expect(
      await screen.findByText(
        /category "smart watches" created successfully\./i,
        {},
        { timeout: 3000 },
      ),
    ).toBeInTheDocument();

    // 2. Blocking deletion of parent category with subcategories
    fireEvent.click(screen.getByRole("button", { name: "Delete Electronics" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete category" }));

    expect(
      await screen.findByText(
        /cannot delete a category that has subcategories/i,
        {},
        { timeout: 3000 },
      ),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    // 3. Edit newly created leaf category
    fireEvent.click(screen.getByRole("button", { name: "Edit Smart Watches" }));
    fireEvent.change(screen.getByLabelText(/category name/i), {
      target: { value: "Wearable Tech" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    expect(
      await screen.findByText(
        /category "wearable tech" updated successfully\./i,
        {},
        { timeout: 3000 },
      ),
    ).toBeInTheDocument();

    // 4. Delete leaf category
    fireEvent.click(
      screen.getByRole("button", { name: "Delete Wearable Tech" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Delete category" }));

    await waitFor(
      () => {
        expect(
          screen.getByText(/category "wearable tech" deleted\./i),
        ).toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  }, 15000);
});
