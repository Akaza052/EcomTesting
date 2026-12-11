import { create } from "zustand";
import {
  INITIAL_CUSTOMERS,
  INITIAL_INVENTORY,
  INITIAL_ORDERS,
  INITIAL_STOCK_MOVEMENTS,
} from "@/services/mockOperationsData";
import type {
  Customer,
  CustomerStatus,
  InventoryItem,
  Order,
  OrderStatus,
  StockAdjustmentInput,
  StockMovement,
} from "@/types/operations.types";
import { delay } from "@/utils/async";
import { getTodayIsoDate } from "@/utils/formatters";

export class MockOperationsError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MockOperationsError";
  }
}

function formatCurrentTimestamp(): string {
  const now = new Date();
  const date = getTodayIsoDate();
  const hours = String(now.getHours()).padStart(2, "0");
  const mins = String(now.getMinutes()).padStart(2, "0");
  return `${date} ${hours}:${mins}`;
}

interface OperationsState {
  orders: Order[];
  customers: Customer[];
  inventory: InventoryItem[];
  stockMovements: StockMovement[];

  updateOrderStatus: (params: {
    orderId: string;
    status: OrderStatus;
    trackingNumber: string;
    note: string;
    updatedBy: string;
  }) => Promise<Order>;

  updateCustomerStatus: (
    customerId: string,
    status: CustomerStatus,
  ) => Promise<Customer>;

  adjustStock: (input: StockAdjustmentInput) => Promise<{
    item: InventoryItem;
    movement: StockMovement;
  }>;
}

export const useOperationsStore = create<OperationsState>((set, get) => ({
  orders: INITIAL_ORDERS,
  customers: INITIAL_CUSTOMERS,
  inventory: INITIAL_INVENTORY,
  stockMovements: INITIAL_STOCK_MOVEMENTS,

  updateOrderStatus: async ({
    orderId,
    status,
    trackingNumber,
    note,
    updatedBy,
  }) => {
    await delay(250);
    const { orders } = get();
    const target = orders.find((order) => order.id === orderId);
    if (!target) {
      throw new MockOperationsError("Order could not be found.");
    }

    const updatedAt = getTodayIsoDate();
    const historyNote =
      note.trim() || `Order status updated from ${target.status} to ${status}.`;

    const updatedOrder: Order = {
      ...target,
      status,
      updatedAt,
      shipping: {
        ...target.shipping,
        trackingNumber: trackingNumber.trim() || target.shipping.trackingNumber,
      },
      payment:
        status === "Cancelled" && target.payment.status === "Paid"
          ? { ...target.payment, status: "Refunded" }
          : target.payment,
      statusHistory: [
        {
          status,
          note: historyNote,
          updatedBy,
          updatedAt: formatCurrentTimestamp(),
        },
        ...target.statusHistory,
      ],
    };

    set((state) => ({
      orders: state.orders.map((item) =>
        item.id === orderId ? updatedOrder : item,
      ),
    }));

    return updatedOrder;
  },

  updateCustomerStatus: async (customerId, status) => {
    await delay(220);
    const { customers } = get();
    const target = customers.find((c) => c.id === customerId);
    if (!target) {
      throw new MockOperationsError("Customer could not be found.");
    }

    const updated: Customer = { ...target, status };
    set((state) => ({
      customers: state.customers.map((c) =>
        c.id === customerId ? updated : c,
      ),
    }));
    return updated;
  },

  adjustStock: async (input) => {
    await delay(260);
    const { inventory } = get();
    const target = inventory.find((item) => item.id === input.inventoryId);
    if (!target) {
      throw new MockOperationsError("Inventory item could not be found.");
    }

    const previousAvailable = target.availableStock;
    let newAvailable = previousAvailable;

    if (input.adjustmentType === "Increase") {
      newAvailable = previousAvailable + input.quantity;
    } else if (input.adjustmentType === "Decrease") {
      if (input.quantity > previousAvailable) {
        throw new MockOperationsError(
          `Cannot decrease by ${input.quantity} units because only ${previousAvailable} units are available.`,
        );
      }
      newAvailable = previousAvailable - input.quantity;
    } else {
      newAvailable = input.quantity;
    }

    const quantityDelta = newAvailable - previousAvailable;
    const today = getTodayIsoDate();

    const updatedItem: InventoryItem = {
      ...target,
      warehouse: input.warehouse,
      availableStock: newAvailable,
      updatedAt: today,
    };

    const movement: StockMovement = {
      id: `mov_${Date.now()}`,
      inventoryId: target.id,
      productId: target.productId,
      productName: target.productName,
      sku: target.sku,
      warehouse: input.warehouse,
      adjustmentType: input.adjustmentType,
      quantityDelta,
      previousAvailable,
      newAvailable,
      reason: input.reason,
      notes: input.notes.trim(),
      performedBy: input.performedBy,
      timestamp: formatCurrentTimestamp(),
    };

    set((state) => ({
      inventory: state.inventory.map((item) =>
        item.id === target.id ? updatedItem : item,
      ),
      stockMovements: [movement, ...state.stockMovements],
    }));

    return { item: updatedItem, movement };
  },
}));

