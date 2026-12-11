import {
  ArrowLeft,
  Mail,
  MapPin,
  Phone,
  ShoppingBag,
  Users,
} from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Alert } from "@/components/feedback/Alert";
import { ConfirmDialog } from "@/components/feedback/ConfirmDialog";
import { EmptyState } from "@/components/feedback/EmptyState";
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
  getCustomerStatusBadgeVariant,
  getOrderStatusBadgeVariant,
  getPaymentStatusBadgeVariant,
} from "@/features/operations/utils/statusBadges";
import {
  MockOperationsError,
  useOperationsStore,
} from "@/stores/operationsStore";
import type { CustomerStatus } from "@/types/operations.types";
import { formatCurrency, formatShortDate } from "@/utils/formatters";
import { getInitials } from "@/utils/initials";

export function AdminCustomerDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const customers = useOperationsStore((state) => state.customers);
  const orders = useOperationsStore((state) => state.orders);
  const updateCustomerStatus = useOperationsStore(
    (state) => state.updateCustomerStatus,
  );

  const customer = customers.find((item) => item.id === id);

  const [pendingStatus, setPendingStatus] = useState<CustomerStatus | null>(
    null,
  );
  const [isUpdating, setIsUpdating] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!customer) {
    return (
      <Card>
        <CardContent className="p-8">
          <EmptyState
            icon={<Users className="h-5 w-5" aria-hidden="true" />}
            title="Customer not found"
            description="The requested customer profile could not be found."
            action={
              <Link to="/admin/customers">
                <Button
                  type="button"
                  variant="primary"
                  leftIcon={<ArrowLeft className="h-4 w-4" />}
                >
                  Back to Customers
                </Button>
              </Link>
            }
          />
        </CardContent>
      </Card>
    );
  }

  const customerOrders = orders.filter(
    (order) => order.customerId === customer.id,
  );
  const lifetimeSpend = customerOrders.reduce(
    (sum, order) =>
      order.status === "Cancelled" ? sum : sum + order.totalAmount,
    0,
  );

  async function handleConfirmStatusChange() {
    if (!customer || !pendingStatus) return;
    setIsUpdating(true);
    setStatusError(null);
    try {
      const updated = await updateCustomerStatus(customer.id, pendingStatus);
      setFeedback(
        `Customer "${updated.name}" status updated to ${updated.status}.`,
      );
      setPendingStatus(null);
    } catch (error) {
      if (error instanceof MockOperationsError) {
        setStatusError(error.message);
      } else {
        setStatusError("Failed to update customer status.");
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
          <Link to="/admin/customers">
            <Button
              type="button"
              variant="outline"
              size="sm"
              leftIcon={<ArrowLeft className="h-4 w-4" />}
            >
              Customers
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
              {getInitials(customer.name)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-semibold tracking-tight text-slate-900">
                  {customer.name}
                </h2>
                <Badge
                  variant={getCustomerStatusBadgeVariant(customer.status)}
                >
                  {customer.status}
                </Badge>
                <Badge variant="info">{customer.segment}</Badge>
              </div>
              <p className="text-xs text-slate-500">
                Customer since {formatShortDate(customer.joinedAt)}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {customer.status !== "Active" && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setStatusError(null);
                setPendingStatus("Active");
              }}
            >
              Mark Active
            </Button>
          )}
          {customer.status !== "Blocked" && (
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => {
                setStatusError(null);
                setPendingStatus("Blocked");
              }}
            >
              Block Customer
            </Button>
          )}
        </div>
      </div>

      {feedback && <Alert variant="success">{feedback}</Alert>}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Contact & Account Details */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
            <CardDescription>
              Verified profile, address, and marketing preferences.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="flex items-center gap-2.5 text-slate-700">
              <Mail className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              <span className="truncate">{customer.email}</span>
            </div>

            <div className="flex items-center gap-2.5 text-slate-700">
              <Phone className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              <span>{customer.phone}</span>
            </div>

            <div className="flex items-start gap-2.5 text-slate-700">
              <MapPin
                className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                aria-hidden="true"
              />
              <div>
                <p>{customer.addressLine}</p>
                <p>
                  {customer.city}, {customer.state} {customer.postalCode}
                </p>
              </div>
            </div>

            <dl className="space-y-2 border-t border-slate-100 pt-4 text-xs">
              <div className="flex justify-between">
                <dt className="text-slate-500">Total Orders</dt>
                <dd className="font-semibold text-slate-900">
                  {customerOrders.length}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Lifetime Spend</dt>
                <dd className="font-semibold text-slate-900">
                  {formatCurrency(lifetimeSpend)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Marketing Consent</dt>
                <dd className="font-medium text-slate-800">
                  {customer.marketingConsent ? "Opted in" : "Opted out"}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        {/* Customer Order History */}
        <Card className="lg:col-span-8">
          <CardHeader>
            <CardTitle>Order History ({customerOrders.length})</CardTitle>
            <CardDescription>
              All orders placed by {customer.name}.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {customerOrders.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={<ShoppingBag className="h-5 w-5" aria-hidden="true" />}
                  title="No orders yet"
                  description="This customer has not placed any orders yet."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase">
                    <tr>
                      <th scope="col" className="px-5 py-3">
                        Order #
                      </th>
                      <th scope="col" className="px-5 py-3">
                        Date
                      </th>
                      <th scope="col" className="px-5 py-3">
                        Total
                      </th>
                      <th scope="col" className="px-5 py-3">
                        Payment
                      </th>
                      <th scope="col" className="px-5 py-3">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {customerOrders.map((order) => (
                      <tr
                        key={order.id}
                        className="transition-colors hover:bg-slate-50/70"
                      >
                        <td className="px-5 py-3.5">
                          <Link
                            to={`/admin/orders/${order.id}`}
                            className="font-semibold text-blue-600 hover:underline"
                          >
                            {order.orderNumber}
                          </Link>
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">
                          {formatShortDate(order.placedAt)}
                        </td>
                        <td className="px-5 py-3.5 font-semibold text-slate-900">
                          {formatCurrency(order.totalAmount)}
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge
                            variant={getPaymentStatusBadgeVariant(
                              order.payment.status,
                            )}
                          >
                            {order.payment.status}
                          </Badge>
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge
                            variant={getOrderStatusBadgeVariant(order.status)}
                          >
                            {order.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog
        isOpen={Boolean(pendingStatus)}
        variant={pendingStatus === "Blocked" ? "danger" : "primary"}
        title="Confirm customer status change"
        description={`Change "${customer.name}" account status from ${customer.status} to ${pendingStatus ?? ""}?`}
        confirmLabel="Confirm change"
        isLoading={isUpdating}
        errorMessage={statusError}
        onConfirm={handleConfirmStatusChange}
        onClose={() => {
          setStatusError(null);
          setPendingStatus(null);
        }}
      />
    </div>
  );
}

