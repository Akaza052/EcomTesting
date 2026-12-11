import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { AppRoutes } from "@/app/router/AppRouter";

vi.mock("@/features/catalogue/services/catalogue.service", () => ({
  catalogueService: {
    getCategories: vi.fn().mockResolvedValue({
      data: { success: true, data: [] },
    }),
    getCollection: vi.fn().mockResolvedValue({
      data: { data: { products: [] } },
    }),
  },
}));

describe("customer authentication entry points", () => {
  it("shows login and register links on the home page and opens each form", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("heading", { name: "Make room for things you love." }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: "Login" }));
    expect(
      screen.getByRole("heading", { name: "Customer sign in" }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("link", { name: "Register" }));
    expect(
      screen.getByRole("heading", { name: "Create your account" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Full name")).toBeInTheDocument();
  });
});
