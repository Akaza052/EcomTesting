import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import { AppRoutes } from "@/app/router/AppRouter";
import { APP_CONFIG } from "@/app/config/appConfig";
import { useAuthStore } from "@/stores/authStore";

function renderApp(initialEntries: string[] = ["/admin/login"]) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  useAuthStore.getState().hydrateSession();

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={initialEntries}>
        <AppRoutes />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("Phase 1 — Admin Authentication and Layout", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    useAuthStore.setState({
      user: null,
      token: null,
      rememberMe: false,
      isAuthenticated: false,
      isHydrated: true,
    });
  });

  it("redirects unauthenticated users from protected admin routes to /admin/login", async () => {
    renderApp(["/admin/products"]);

    expect(
      await screen.findByRole("heading", { name: /admin sign in/i }),
    ).toBeInTheDocument();
  });

  it("validates required email and password fields on submit", async () => {
    renderApp(["/admin/login"]);

    fireEvent.click(
      screen.getByRole("button", { name: /sign in to admin portal/i }),
    );

    expect(
      await screen.findByText(/email address is required/i),
    ).toBeInTheDocument();
    expect(
      await screen.findByText(/password is required/i),
    ).toBeInTheDocument();
  });

  it("toggles password visibility", () => {
    renderApp(["/admin/login"]);

    const passwordInput = screen.getByLabelText(/password/i, {
      selector: "input",
    }) as HTMLInputElement;
    expect(passwordInput.type).toBe("password");

    const toggleBtn = screen.getByRole("button", { name: /show password/i });
    fireEvent.click(toggleBtn);
    expect(passwordInput.type).toBe("text");

    fireEvent.click(screen.getByRole("button", { name: /hide password/i }));
    expect(passwordInput.type).toBe("password");
  });

  it("shows invalid credentials error when mock authentication fails", async () => {
    renderApp(["/admin/login"]);

    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "wrong@zecser.com" },
    });
    fireEvent.change(
      screen.getByLabelText(/password/i, { selector: "input" }),
      {
        target: { value: "WrongPass123" },
      },
    );
    fireEvent.click(
      screen.getByRole("button", { name: /sign in to admin portal/i }),
    );

    expect(
      await screen.findByText(/invalid email or password/i, {}, { timeout: 2000 }),
    ).toBeInTheDocument();
  });

  it("opens forgot password modal and simulates reset request", async () => {
    renderApp(["/admin/login"]);

    fireEvent.click(screen.getByRole("button", { name: /forgot password\?/i }));
    expect(
      await screen.findByRole("heading", { name: /reset admin password/i }),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/admin email address/i), {
      target: { value: "admin@zecser.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: /send reset link/i }));

    expect(
      await screen.findByText(/password reset instructions have been sent/i, {}, { timeout: 2000 }),
    ).toBeInTheDocument();
  });

  it("logs in with mock credentials, renders all 12 nav items, and logs out", async () => {
    renderApp(["/admin/login"]);

    fireEvent.click(screen.getByRole("button", { name: /use demo account/i }));
    fireEvent.click(
      screen.getByRole("button", { name: /sign in to admin portal/i }),
    );

    expect(
      await screen.findByText(/commerce analytics/i, {}, { timeout: 2500 }),
    ).toBeInTheDocument();

    expect(
      window.localStorage.getItem(APP_CONFIG.sessionStorageKey),
    ).not.toBeNull();

    const expectedNavLabels = [
      "Dashboard",
      "Products",
      "Categories",
      "Orders",
      "Customers",
      "Inventory",
      "Coupons",
      "Reports & Analytics",
      "CMS",
      "Settings",
      "Admin Users & Permissions",
      "Activity Logs",
    ];

    const nav = screen.getByRole("navigation", {
      name: /admin sidebar navigation/i,
    });
    for (const label of expectedNavLabels) {
      expect(nav).toHaveTextContent(label);
    }

    // Navigate to Activity Logs and check breadcrumb + route update
    fireEvent.click(screen.getByRole("link", { name: "Activity Logs" }));
    expect(
      await screen.findByRole("heading", { name: "Activity Logs", level: 1 }),
    ).toBeInTheDocument();

    // Open notifications and mark all read
    fireEvent.click(
      screen.getByRole("button", { name: /notifications \(2 unread\)/i }),
    );
    fireEvent.click(screen.getByRole("button", { name: /mark all read/i }));
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /^notifications$/i }),
      ).toBeInTheDocument();
    });

    // Open profile dropdown and sign out
    fireEvent.click(screen.getByRole("button", { name: /aarav menon/i }));
    fireEvent.click(screen.getByRole("menuitem", { name: /sign out/i }));

    expect(
      await screen.findByRole("heading", { name: /admin sign in/i }),
    ).toBeInTheDocument();
    expect(
      window.localStorage.getItem(APP_CONFIG.sessionStorageKey),
    ).toBeNull();
  });
});
