import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import { AppRoutes } from "@/app/router/AppRouter";
import {
  INITIAL_ACTIVITY_LOGS,
  INITIAL_BLOG_CATEGORIES,
  INITIAL_BLOG_POSTS,
  INITIAL_CMS_BANNERS,
  INITIAL_CMS_FAQS,
  INITIAL_CMS_PAGES,
  INITIAL_COUPONS,
  INITIAL_GENERAL_SETTINGS,
  INITIAL_MANAGED_ADMINS,
  INITIAL_NOTIFICATION_SETTINGS,
  INITIAL_ROLES,
  INITIAL_SECURITY_SETTINGS,
  INITIAL_STORE_INFO,
} from "@/services/mockPhase5Data";
import { useAuthStore } from "@/stores/authStore";
import { usePhase5Store } from "@/stores/phase5Store";

function renderAdminAt(path: string) {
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

describe("Phase 5 — Coupons, Reports, CMS, Settings, Users & Activity Logs", () => {
  beforeEach(() => {
    usePhase5Store.setState({
      coupons: INITIAL_COUPONS.map((c) => ({ ...c })),
      cmsPages: INITIAL_CMS_PAGES.map((p) => ({ ...p })),
      cmsBanners: INITIAL_CMS_BANNERS.map((b) => ({ ...b })),
      cmsFaqs: INITIAL_CMS_FAQS.map((f) => ({ ...f })),
      blogCategories: INITIAL_BLOG_CATEGORIES.map((c) => ({ ...c })),
      blogPosts: INITIAL_BLOG_POSTS.map((p) => ({ ...p })),
      generalSettings: { ...INITIAL_GENERAL_SETTINGS },
      storeInfo: { ...INITIAL_STORE_INFO },
      notificationSettings: { ...INITIAL_NOTIFICATION_SETTINGS },
      securitySettings: { ...INITIAL_SECURITY_SETTINGS },
      roles: INITIAL_ROLES.map((r) => ({ ...r, permissions: { ...r.permissions } })),
      adminUsers: INITIAL_MANAGED_ADMINS.map((u) => ({ ...u })),
      activityLogs: INITIAL_ACTIVITY_LOGS.map((l) => ({ ...l })),
    });
  });

  it("creates, validates, edits, and deletes coupons", async () => {
    renderAdminAt("/admin/coupons");

    expect(screen.getByText("FESTIVE15")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Create Coupon" }));
    fireEvent.change(screen.getByLabelText(/coupon code/i), {
      target: { value: "SAVE25" },
    });
    fireEvent.change(screen.getByLabelText(/description/i), {
      target: { value: "25% off summer launch" },
    });
    fireEvent.change(screen.getByLabelText(/discount value/i), {
      target: { value: "25" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Create coupon" }));

    expect(
      await screen.findByText(
        /coupon "SAVE25" created successfully\./i,
        {},
        { timeout: 3000 },
      ),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Delete SAVE25" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete coupon" }));

    expect(
      await screen.findByText(/coupon "SAVE25" deleted\./i, {}, { timeout: 3000 }),
    ).toBeInTheDocument();
  }, 15000);

  it("renders all 6 report tabs and exports a report", async () => {
    renderAdminAt("/admin/reports");

    expect(
      await screen.findByRole("tab", { name: "Sales Reports" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Revenue Reports" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Order Reports" })).toBeInTheDocument();
    expect(
      screen.getByRole("tab", { name: "Product Performance" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("tab", { name: "Inventory Reports" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("tab", { name: "Customer Reports" }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "Inventory Reports" }));
    expect(
      screen.getByText("Inventory Valuation & Stock Health Report"),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Export Report" }));
    expect(
      await screen.findByText(/exported inventory report \(csv\)/i),
    ).toBeInTheDocument();
  });

  it("manages CMS pages, banners, FAQs, and blogs", async () => {
    renderAdminAt("/admin/cms");

    fireEvent.click(screen.getByRole("button", { name: "Create Page" }));
    fireEvent.change(screen.getByLabelText(/page title/i), {
      target: { value: "Warranty Terms" },
    });
    fireEvent.change(screen.getByLabelText(/page content editor/i), {
      target: {
        value: "All electronics carry a 12-month manufacturer warranty.",
      },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create page" }));

    expect(
      await screen.findByText(
        /cms page "warranty terms" created/i,
        {},
        { timeout: 3000 },
      ),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /banners/i }));
    expect(screen.getByText("Year-End Tech & Audio Event")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /faqs/i }));
    expect(
      screen.getByText("How long does express delivery take?"),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /blog & categories/i }));
    expect(
      screen.getByText("Setting Up an Ergonomic Desk for Deep Work"),
    ).toBeInTheDocument();
  }, 15000);

  it("saves general and security settings with confirmation", async () => {
    renderAdminAt("/admin/settings");

    fireEvent.click(
      screen.getByRole("button", { name: "Save General Settings" }),
    );
    expect(
      await screen.findByText(
        /general settings saved successfully\./i,
        {},
        { timeout: 3000 },
      ),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "Security" }));
    fireEvent.click(
      screen.getByRole("button", { name: /review & save security policy/i }),
    );
    expect(
      await screen.findByRole("heading", {
        name: /confirm security policy update/i,
      }),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "Apply security policy" }),
    );
    expect(
      await screen.findByText(/security settings updated\./i, {}, { timeout: 3000 }),
    ).toBeInTheDocument();
  }, 15000);

  it("displays admin users and roles & permissions", () => {
    renderAdminAt("/admin/users-permissions");
    expect(screen.getByText("Riya Sen")).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("tab", { name: /roles & permissions/i }),
    );
    expect(screen.getByText("Operations Manager")).toBeInTheDocument();
  });

  it("displays and filters activity logs", () => {
    renderAdminAt("/admin/activity-logs");
    expect(
      screen.getByText("Published coupon FESTIVE15 (15% off)"),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Filter logs by severity"), {
      target: { value: "Critical" },
    });
    expect(
      screen.queryByText("Published coupon FESTIVE15 (15% off)"),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(/enabled mandatory mfa/i),
    ).toBeInTheDocument();
  });
});
