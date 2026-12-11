import type {
  CustomerStatus,
  InventoryItem,
  OrderStatus,
  PaymentStatus,
} from "@/types/operations.types";

type BadgeVariant = "neutral" | "info" | "success" | "warning" | "danger";

export function getOrderStatusBadgeVariant(status: OrderStatus): BadgeVariant {
  switch (status) {
    case "Delivered":
      return "success";
    case "Processing":
    case "Shipped":
      return "info";
    case "Pending":
      return "warning";
    case "Cancelled":
      return "danger";
    default:
      return "neutral";
  }
}

export function getPaymentStatusBadgeVariant(
  status: PaymentStatus,
): BadgeVariant {
  switch (status) {
    case "Paid":
      return "success";
    case "Pending":
      return "warning";
    case "Refunded":
      return "info";
    case "Failed":
      return "danger";
    default:
      return "neutral";
  }
}

export function getCustomerStatusBadgeVariant(
  status: CustomerStatus,
): BadgeVariant {
  switch (status) {
    case "Active":
      return "success";
    case "Inactive":
      return "neutral";
    case "Blocked":
      return "danger";
    default:
      return "neutral";
  }
}

export function getInventoryStockBadge(item: InventoryItem): {
  label: "In Stock" | "Low Stock" | "Out of Stock";
  variant: BadgeVariant;
} {
  if (item.availableStock <= 0) {
    return { label: "Out of Stock", variant: "danger" };
  }
  if (item.availableStock <= item.reorderThreshold) {
    return { label: "Low Stock", variant: "warning" };
  }
  return { label: "In Stock", variant: "success" };
}

