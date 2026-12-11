import type { Order } from "@/types/order";
import { api } from "./api";
export const ordersService = { get: (orderId: string) => api<Order>(`/orders/${orderId}`) };

