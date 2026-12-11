import { useQuery } from "@tanstack/react-query";
import { ordersService } from "@/services/orders.service";

/** Loads the order; while a gateway payment is still pending (webhook not in yet) it re-checks every 3s, up to ~1 minute. */
export const useOrder = (orderId: string) =>
  useQuery({
    queryKey: ["order", orderId],
    queryFn: () => ordersService.get(orderId),
    enabled: !!orderId,
    refetchInterval: q => {
      const o = q.state.data;
      const waiting = o?.paymentMethod === "RAZORPAY" && o.paymentStatus === "PENDING";
      return waiting && q.state.dataUpdateCount < 20 ? 3000 : false;
    },
  });

