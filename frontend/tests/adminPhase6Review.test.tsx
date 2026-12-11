import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ADMIN_NAV_ITEMS } from "@/app/config/navigation";
import { AppRoutes } from "@/app/router/AppRouter";
import { useAuthStore } from "@/stores/authStore";

function renderAt(path: string) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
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

describe("Phase 6 — Final Route, Navigation, and Console Review", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("navigates across all 12 sidebar items without console errors", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    renderAt("/admin/dashboard");

    for (const item of ADMIN_NAV_ITEMS) {
      fireEvent.click(screen.getByRole("link", { name: item.label }));
      expect(
        await screen.findByRole("heading", { name: item.label, level: 1 }),
      ).toBeInTheDocument();
    }

    expect(errorSpy).not.toHaveBeenCalled();
  }, 15000);

  it("renders the 404 fallback page for unknown routes", () => {
    renderAt("/unknown-admin-route");

    expect(
      screen.getByRole("heading", { name: /this route does not exist/i }),
    ).toBeInTheDocument();
  });

  it("opens and closes the responsive mobile sidebar drawer", () => {
    renderAt("/admin/dashboard");

    fireEvent.click(
      screen.getByRole("button", { name: /open navigation menu/i }),
    );
    expect(
      screen.getByRole("dialog", { name: /mobile navigation drawer/i }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /close navigation menu/i }),
    );
    expect(
      screen.queryByRole("dialog", { name: /mobile navigation drawer/i }),
    ).not.toBeInTheDocument();
  });
});
