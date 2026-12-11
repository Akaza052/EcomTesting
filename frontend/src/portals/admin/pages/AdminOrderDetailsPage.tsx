import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  CreditCard,
  MapPin,
  ShoppingCart,
  Truck,
  User,
} from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useParams } from "react-router-dom";
import { Alert } from "@/components/feedback/Alert";
import { ConfirmDialog } from "@/components/feedback/ConfirmDialog";
import { EmptyState } from "@/components/feedback/EmptyState";
import { FormField } from "@/components/forms/FormField";
import { SelectField } from "@/components/forms/SelectField";
import { TextareaField } from "@/components/forms/TextareaField";
import { TextInput } from "@/components/forms/TextInput";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  getOrderStatusBadgeVariant,
  getPaymentStatusBadgeVariant,
} from "@/features/operations/utils/statusBadges";
import {
  orderStatusUpdateSchema,
  type OrderStatusUpdateValues,
} from "@/schemas/operations.schema";
import { useAuthStore } from "@/stores/authStore";
import {
  MockOperationsError,
  useOperationsStore,
} from "@/stores/operationsStore";
import { formatCurrency, formatShortDate } from "@/utils/formatters";

export function AdminOrderDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const adminUser = useAuthStore((state) => state.user);
  const orders = useOperationsStore((state) => state.orders);
  const updateOrderStatus = useOperationsStore(
    (state) => state.updateOrderStatus,
  );

  const order = orders.find((item) => item.id === id);

  const [pendingUpdate, setPendingUpdate] =
    useState<OrderStatusUpdateValues | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<OrderStatusUpdateValues>({
    resolver: zodResolver(orderStatusUpdateSchema),
    values: {
      status: order?.status ?? "Pending",
      trackingNumber: order?.shipping.trackingNumber ?? "",
      note: "",
    },
  });

  if (!order) {
    return (
      <Card>
        <CardContent className="p-8">
          <EmptyState
            icon={<ShoppingCart className="h-5 w-5" aria-hidden="true" />}
            title="Order not found"
            description="The requested order could not be found."
            action={
              <Link to="/admin/orders">
                <Button
                  type="button"
                  variant="primary"
                  leftIcon={<ArrowLeft className="h-4 w-4" />}
                >
                  Back to Orders
                </Button>
              </Link>
            }
          />
        </CardContent>
      </Card>
    );
  }

  function handleRequestUpdate(values: OrderStatusUpdateValues) {
    setFeedback(null);
    setUpdateError(null);
    setPendingUpdate(values);
  }

  async function handleConfirmUpdate() {
    if (!order || !pendingUpdate) return;
    setIsUpdating(true);
    setUpdateError(null);
    try {
      const updated = await updateOrderStatus({
        orderId: order.id,
        status: pendingUpdate.status,
        trackingNumber: pendingUpdate.trackingNumber,
        note: pendingUpdate.note,
        updatedBy: adminUser?.name ?? "Admin",
      });
      setFeedback(
        `Order ${updated.orderNumber} status updated to "${updated.status}".`,
      );
      setPendingUpdate(null);
      reset({
        status: updated.status,
        trackingNumber: updated.shipping.trackingNumber,
        note: "",
      });
    } catch (error) {
      if (error instanceof MockOperationsError) {
        setUpdateError(error.message);
      } else {
        setUpdateError("Unable to update order status. Please try again.");
      }
    } finally {
      setIsUpdating(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link to="/admin/orders">
            <Button
              type="button"
              variant="outline"
              size="sm"
              leftIcon={<ArrowLeft className="h-4 w-4" />}
            >
              Orders
            </Button>
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-semibold tracking-tight text-slate-900">
                {order.orderNumber}
              </h2>
              <Badge variant={getOrderStatusBadgeVariant(order.status)}>
                {order.status}
              </Badge>
              <Badge variant={getPaymentStatusBadgeVariant(order.payment.status)}>
                Payment: {order.payment.status}
              </Badge>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Placed on {formatShortDate(order.placedAt)} · Last updated{" "}
              {formatShortDate(order.updatedAt)}
            </p>
          </div>
        </div>
      </div>

      {feedback && <Alert variant="success">{feedback}</Alert>}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left column: Ordered products & status history */}
        <div className="space-y-6 lg:col-span-8">
          <Card>
            <CardHeader>
              <CardTitle>Ordered Products</CardTitle>
              <CardDescription>
                Itemized breakdown, quantities, and price totals.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase">
                    <tr>
                      <th scope="col" className="px-5 py-3">
                        Product
                      </th>
                      <th scope="col" className="px-5 py-3">
                        Unit Price
                      </th>
                      <th scope="col" className="px-5 py-3">
                        Qty
                      </th>
                      <th scope="col" className="px-5 py-3 text-right">
                        Line Total
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {order.items.map((item) => (
                      <tr key={item.id}>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <img
                              src={item.image}
                              alt={item.productName}
                              className="h-10 w-10 shrink-0 rounded-lg border border-slate-200 object-cover"
                            />
                            <div>
                              <p className="font-semibold text-slate-900">
                                {item.productName}
                              </p>
                              <p className="text-xs text-slate-500">
                                {item.variantName} · SKU {item.sku}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-slate-700">
                          {formatCurrency(item.unitPrice)}
                        </td>
                        <td className="px-5 py-3.5 text-slate-700">
                          {item.quantity}
                        </td>
                        <td className="px-5 py-3.5 text-right font-semibold text-slate-900">
                          {formatCurrency(item.lineTotal)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="border-t border-slate-200 bg-slate-50/70 px-5 py-4">
                <dl className="ml-auto max-w-xs space-y-1.5 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <dt>Subtotal</dt>
                    <dd>{formatCurrency(order.subtotal)}</dd>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <dt>Tax (GST)</dt>
                    <dd>{formatCurrency(order.taxAmount)}</dd>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <dt>Shipping</dt>
                    <dd>
                      {order.shippingFee === 0
                        ? "Free"
                        : formatCurrency(order.shippingFee)}
                    </dd>
                  </div>
                  {order.discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <dt>Discount</dt>
                      <dd>-{formatCurrency(order.discountAmount)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-semibold text-slate-900">
                    <dt>Total</dt>
                    <dd>{formatCurrency(order.totalAmount)}</dd>
                  </div>
                </dl>
              </div>
            </CardContent>
          </Card>

          {/* Status History */}
          <Card>
            <CardHeader>
              <CardTitle>Order Activity Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-4">
                {order.statusHistory.map((entry, idx) => (
                  <li
                    key={`${entry.status}-${entry.updatedAt}-${idx}`}
                    className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3 last:border-0 last:pb-0"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge variant={getOrderStatusBadgeVariant(entry.status)}>
                          {entry.status}
                        </Badge>
                        <span className="text-xs text-slate-500">
                          by {entry.updatedBy}
                        </span>
                      </div>
                      <p className="text-sm text-slate-700">{entry.note}</p>
                    </div>
                    <span className="shrink-0 text-xs text-slate-400">
                      {entry.updatedAt}
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Right column: Update Status, Customer, Payment, Shipping */}
        <div className="space-y-6 lg:col-span-4">
          {/* Update Order Status Interface */}
          <Card>
            <CardHeader>
              <CardTitle>Update Order Status</CardTitle>
              <CardDescription>
                Change fulfillment status and attach tracking or audit notes.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={handleSubmit(handleRequestUpdate)}
                noValidate
                className="space-y-4"
              >
                <FormField
                  id="order-status-select"
                  label="Order status"
                  required
                  error={errors.status?.message}
                >
                  <SelectField
                    id="order-status-select"
                    options={[
                      { value: "Pending", label: "Pending" },
                      { value: "Processing", label: "Processing" },
                      { value: "Shipped", label: "Shipped" },
                      { value: "Delivered", label: "Delivered" },
                      { value: "Cancelled", label: "Cancelled" },
                    ]}
                    hasError={Boolean(errors.status)}
                    {...register("status")}
                  />
                </FormField>

                <FormField
                  id="order-tracking-number"
                  label="Tracking number"
                  error={errors.trackingNumber?.message}
                >
                  <TextInput
                    id="order-tracking-number"
                    placeholder="e.g. BDX-550192837"
                    hasError={Boolean(errors.trackingNumber)}
                    {...register("trackingNumber")}
                  />
                </FormField>

                <FormField
                  id="order-status-note"
                  label="Status note"
                  error={errors.note?.message}
                >
                  <TextareaField
                    id="order-status-note"
                    rows={2}
                    placeholder="Optional note for audit timeline..."
                    hasError={Boolean(errors.note)}
                    {...register("note")}
                  />
                </FormField>

                <Button type="submit" variant="primary" className="w-full">
                  Update Order Status
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Customer Information */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-slate-500" aria-hidden="true" />
                <CardTitle>Customer Information</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p className="font-semibold text-slate-900">
                <Link
                  to={`/admin/customers/${order.customerId}`}
                  className="hover:text-blue-600 hover:underline"
                >
                  {order.customerName}
                </Link>
              </p>
              <p className="text-slate-600">{order.customerEmail}</p>
              <p className="text-slate-600">{order.customerPhone}</p>
            </CardContent>
          </Card>

          {/* Payment Information */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <CreditCard
                  className="h-4 w-4 text-slate-500"
                  aria-hidden="true"
                />
                <CardTitle>Payment Information</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Status</span>
                <Badge
                  variant={getPaymentStatusBadgeVariant(order.payment.status)}
                >
                  {order.payment.status}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Method</span>
                <span className="font-medium text-slate-900">
                  {order.payment.method}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Transaction ID</span>
                <code className="font-mono text-xs text-slate-700">
                  {order.payment.transactionId}
                </code>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Amount</span>
                <span className="font-semibold text-slate-900">
                  {formatCurrency(order.payment.paidAmount)}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Shipping Information */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-slate-500" aria-hidden="true" />
                <CardTitle>Shipping Information</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-start gap-2 text-slate-600">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-medium text-slate-900">
                    {order.shipping.recipientName}
                  </p>
                  <p>{order.shipping.addressLine}</p>
                  <p>
                    {order.shipping.city}, {order.shipping.state}{" "}
                    {order.shipping.postalCode}
                  </p>
                  <p className="text-xs text-slate-500">{order.shipping.phone}</p>
                </div>
              </div>

              <div className="space-y-1 border-t border-slate-100 pt-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Carrier</span>
                  <span className="font-medium text-slate-800">
                    {order.shipping.carrier} ({order.shipping.method})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Tracking #</span>
                  <span className="font-mono text-slate-800">
                    {order.shipping.trackingNumber || "Not assigned"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Est. Delivery</span>
                  <span className="font-medium text-slate-800">
                    {formatShortDate(order.shipping.estimatedDelivery)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        isOpen={Boolean(pendingUpdate)}
        variant="primary"
        title="Confirm order status update"
        description={`Update order ${order.orderNumber} from "${order.status}" to "${pendingUpdate?.status ?? ""}"?`}
        confirmLabel="Confirm update"
        isLoading={isUpdating}
        errorMessage={updateError}
        onConfirm={handleConfirmUpdate}
        onClose={() => {
          setUpdateError(null);
          setPendingUpdate(null);
        }}
      />
    </div>
  );
}

