import { create } from "zustand";
import {
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
} from "@/services/mockCatalogueData";
import type {
  Category,
  CategoryInput,
  Product,
  ProductInput,
} from "@/types/catalogue.types";
import { delay } from "@/utils/async";
import { getTodayIsoDate } from "@/utils/formatters";

export class MockCatalogueError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MockCatalogueError";
  }
}

interface CatalogueState {
  products: Product[];
  categories: Category[];
  createProduct: (input: ProductInput) => Promise<Product>;
  updateProduct: (id: string, input: ProductInput) => Promise<Product>;
  deleteProduct: (id: string) => Promise<void>;
  createCategory: (input: CategoryInput) => Promise<Category>;
  updateCategory: (id: string, input: CategoryInput) => Promise<Category>;
  deleteCategory: (id: string) => Promise<void>;
}

export const useCatalogueStore = create<CatalogueState>((set, get) => ({
  products: INITIAL_PRODUCTS,
  categories: INITIAL_CATEGORIES,

  createProduct: async (input) => {
    await delay(280);
    const { products } = get();
    const normalizedSku = input.sku.trim().toLowerCase();
    if (products.some((item) => item.sku.toLowerCase() === normalizedSku)) {
      throw new MockCatalogueError(
        `A product with SKU "${input.sku.trim()}" already exists.`,
      );
    }

    const today = getTodayIsoDate();
    const created: Product = {
      ...input,
      id: `prod_${Date.now()}`,
      sku: input.sku.trim(),
      name: input.name.trim(),
      brand: input.brand.trim(),
      description: input.description.trim(),
      createdAt: today,
      updatedAt: today,
    };

    set((state) => ({
      products: [created, ...state.products],
    }));

    return created;
  },

  updateProduct: async (id, input) => {
    await delay(280);
    const { products } = get();
    const existing = products.find((item) => item.id === id);
    if (!existing) {
      throw new MockCatalogueError("Product could not be found.");
    }

    const normalizedSku = input.sku.trim().toLowerCase();
    if (
      products.some(
        (item) => item.id !== id && item.sku.toLowerCase() === normalizedSku,
      )
    ) {
      throw new MockCatalogueError(
        `Another product already uses SKU "${input.sku.trim()}".`,
      );
    }

    const updated: Product = {
      ...existing,
      ...input,
      sku: input.sku.trim(),
      name: input.name.trim(),
      brand: input.brand.trim(),
      description: input.description.trim(),
      updatedAt: getTodayIsoDate(),
    };

    set((state) => ({
      products: state.products.map((item) => (item.id === id ? updated : item)),
    }));

    return updated;
  },

  deleteProduct: async (id) => {
    await delay(240);
    const { products } = get();
    if (!products.some((item) => item.id === id)) {
      throw new MockCatalogueError("Product was already removed.");
    }

    set((state) => ({
      products: state.products.filter((item) => item.id !== id),
    }));
  },

  createCategory: async (input) => {
    await delay(240);
    const { categories } = get();
    const normalizedSlug = input.slug.trim().toLowerCase();
    if (categories.some((cat) => cat.slug.toLowerCase() === normalizedSlug)) {
      throw new MockCatalogueError(
        `Category slug "${normalizedSlug}" is already in use.`,
      );
    }

    const today = getTodayIsoDate();
    const created: Category = {
      ...input,
      id: `cat_${Date.now()}`,
      name: input.name.trim(),
      slug: normalizedSlug,
      description: input.description.trim(),
      createdAt: today,
      updatedAt: today,
    };

    set((state) => ({
      categories: [created, ...state.categories],
    }));

    return created;
  },

  updateCategory: async (id, input) => {
    await delay(240);
    const { categories } = get();
    const existing = categories.find((cat) => cat.id === id);
    if (!existing) {
      throw new MockCatalogueError("Category could not be found.");
    }

    if (input.parentId === id) {
      throw new MockCatalogueError("A category cannot be its own parent.");
    }

    const normalizedSlug = input.slug.trim().toLowerCase();
    if (
      categories.some(
        (cat) => cat.id !== id && cat.slug.toLowerCase() === normalizedSlug,
      )
    ) {
      throw new MockCatalogueError(
        `Another category already uses slug "${normalizedSlug}".`,
      );
    }

    const updated: Category = {
      ...existing,
      ...input,
      name: input.name.trim(),
      slug: normalizedSlug,
      description: input.description.trim(),
      updatedAt: getTodayIsoDate(),
    };

    set((state) => ({
      categories: state.categories.map((cat) => (cat.id === id ? updated : cat)),
    }));

    return updated;
  },

  deleteCategory: async (id) => {
    await delay(240);
    const { categories, products } = get();
    const hasChildren = categories.some((cat) => cat.parentId === id);
    if (hasChildren) {
      throw new MockCatalogueError(
        "Cannot delete a category that has subcategories. Reassign or delete its subcategories first.",
      );
    }

    const assignedProductsCount = products.filter(
      (prod) => prod.categoryId === id,
    ).length;
    if (assignedProductsCount > 0) {
      throw new MockCatalogueError(
        `Cannot delete this category because ${assignedProductsCount} product(s) are assigned to it.`,
      );
    }

    set((state) => ({
      categories: state.categories.filter((cat) => cat.id !== id),
    }));
  },
}));

