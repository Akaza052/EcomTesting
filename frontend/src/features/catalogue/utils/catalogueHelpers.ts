import type { Category, Product } from "@/types/catalogue.types";

/**
 * Generates a URL-friendly slug from a category name.
 */
export function slugifyCategoryName(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Returns the full hierarchical label for a category (e.g. "Electronics > Audio").
 */
export function getCategoryPathLabel(
  categoryId: string,
  categories: Category[],
): string {
  const byId = new Map(categories.map((cat) => [cat.id, cat]));
  const parts: string[] = [];
  const visited = new Set<string>();

  let current = byId.get(categoryId);
  while (current && !visited.has(current.id)) {
    visited.add(current.id);
    parts.unshift(current.name);
    current = current.parentId ? byId.get(current.parentId) : undefined;
  }

  return parts.join(" › ") || "Uncategorized";
}

/**
 * Collects a category's descendant IDs so it cannot be nested under itself.
 */
export function getDescendantCategoryIds(
  rootId: string,
  categories: Category[],
): Set<string> {
  const result = new Set<string>();
  const queue = [rootId];

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    for (const category of categories) {
      if (category.parentId === currentId && !result.has(category.id)) {
        result.add(category.id);
        queue.push(category.id);
      }
    }
  }

  return result;
}

export function getEffectiveStock(product: Product): number {
  if (product.variants.length > 0) {
    return product.variants.reduce((sum, variant) => sum + variant.stock, 0);
  }
  return product.stock.quantity;
}

export function getStockBadgeInfo(product: Product): {
  label: string;
  variant: "success" | "warning" | "danger" | "neutral";
} {
  if (!product.stock.trackInventory) {
    return { label: "Untracked", variant: "neutral" };
  }
  const qty = getEffectiveStock(product);
  if (qty <= 0) {
    return { label: "Out of Stock", variant: "danger" };
  }
  if (qty <= product.stock.lowStockThreshold) {
    return { label: "Low Stock", variant: "warning" };
  }
  return { label: "In Stock", variant: "success" };
}

