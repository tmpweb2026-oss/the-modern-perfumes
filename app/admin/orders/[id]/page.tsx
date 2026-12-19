
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Package,
  User,
  MapPin,
  CreditCard,
  RefreshCw,
  CheckCircle,
  Phone,
  Mail,
  Calendar,
  Truck,
  ShoppingBag,
  Save,
} from "lucide-react";

type Order = {
  _id: string;
  orderNumber: string;
  customer: {
    name: string;
    email?: string;
    phone: string;
  };
  items: {
    name: string;
    size?: string;
    image?: string;
    price: number;
    quantity: number;
    subtotal: number;
  }[];
  shippingAddress: {
    address: string;
    city: string;
    province?: string;
    postalCode?: string;
    country?: string;
  };
  subtotal: number;
  shippingFee: number;
  discount: number;
  total: number;
  paymentStatus: string;
  status: string;
  notes?: string;
  createdAt: string;
};

const orderStatuses = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const paymentStatuses = [
  "Pending",
  "Paid",
  "Failed",
  "Refunded",
];

export default function OrderDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const id = params.id as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [status, setStatus] = useState("Pending");
  const [paymentStatus, setPaymentStatus] = useState("Pending");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchOrder = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`/api/admin/orders/${id}`, {
        cache: "no-store",
      });

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load order.");
      }

      setOrder(data.order);
      setStatus(data.order.status);
      setPaymentStatus(data.order.paymentStatus);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  useEffect(() => {
    if (id) {
      fetchOrder();
    }
  }, [id, fetchOrder]);

  const formatPrice = (amount: number) =>
    new Intl.NumberFormat("en-PK", {
      style: "currency",
      currency: "PKR",
      maximumFractionDigits: 0,
    }).format(amount || 0);

  const saveChanges = async () => {
    if (!order) return;

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status,
          paymentStatus,
        }),
      });

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update order.");
      }

      setOrder(data.order);
      setStatus(data.order.status);
      setPaymentStatus(data.order.paymentStatus);
      setMessage("Order updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080808]">
        <RefreshCw size={30} className="animate-spin text-[#D8A73B]" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#080808] px-5 text-white">
        <Package size={42} className="mb-4 text-gray-600" />
        <h2 className="text-xl font-semibold">Order not found</h2>
        <p className="mt-2 text-sm text-gray-500">{error}</p>
        <Link
          href="/admin/orders"
          className="mt-6 rounded-lg bg-[#D8A73B] px-5 py-3 text-sm font-semibold text-black"
        >
          Back to Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080808] p-4 text-white sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1300px]">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="mb-2 text-xs uppercase tracking-[3px] text-[#D8A73B]">
                Order Management
              </p>

              <h1 className="text-2xl font-semibold sm:text-3xl">
                {order.orderNumber}
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                Order placed on{" "}
                {new Date(order.createdAt).toLocaleString("en-PK")}
              </p>
            </div>

            <button
              onClick={fetchOrder}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 text-sm text-gray-300 transition hover:border-[#D8A73B]/50 hover:text-[#D8A73B]"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 flex items-center gap-2 rounded-lg border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
            <CheckCircle size={17} />
            {message}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
          {/* Left Column */}
          <div className="space-y-6">
            {/* Products */}
            <section className="overflow-hidden rounded-xl border border-white/10 bg-[#111111]">
              <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
                <ShoppingBag size={19} className="text-[#D8A73B]" />
                <h2 className="font-semibold">Ordered Products</h2>
              </div>

              <div className="divide-y divide-white/[0.06]">
                {order.items.map((item, index) => (
                  <div
                    key={`${item.name}-${index}`}
                    className="flex items-center gap-4 p-5"
                  >
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-16 w-16 rounded-lg border border-white/10 bg-[#080808] object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-lg border border-white/10 bg-[#080808]">
                        <Package size={22} className="text-gray-600" />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-medium text-gray-200">
                        {item.name}
                      </h3>

                      {item.size && (
                        <p className="mt-1 text-xs text-[#D8A73B]">
                          Size: {item.size}
                        </p>
                      )}

                      <p className="mt-1 text-xs text-gray-500">
                        Quantity: {item.quantity}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {formatPrice(item.price)} each
                      </p>
                    </div>

                    <p className="text-sm font-semibold text-[#D8A73B]">
                      {formatPrice(item.subtotal)}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Customer */}
            <section className="rounded-xl border border-white/10 bg-[#111111]">
              <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
                <User size={19} className="text-[#D8A73B]" />
                <h2 className="font-semibold">Customer Information</h2>
              </div>

              <div className="grid gap-5 p-5 sm:grid-cols-2">
                <div>
                  <p className="mb-2 text-xs text-gray-500">Full Name</p>
                  <p className="text-sm text-gray-200">
                    {order.customer.name}
                  </p>
                </div>

                <div>
                  <p className="mb-2 text-xs text-gray-500">Phone Number</p>
                  <a
                    href={`tel:${order.customer.phone}`}
                    className="flex items-center gap-2 text-sm text-gray-200 hover:text-[#D8A73B]"
                  >
                    <Phone size={14} />
                    {order.customer.phone}
                  </a>
                </div>

                <div className="sm:col-span-2">
                  <p className="mb-2 text-xs text-gray-500">Email Address</p>
                  <p className="flex items-center gap-2 text-sm text-gray-200">
                    <Mail size={14} />
                    {order.customer.email || "Not provided"}
                  </p>
                </div>
              </div>
            </section>

            {/* Delivery */}
            <section className="rounded-xl border border-white/10 bg-[#111111]">
              <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
                <MapPin size={19} className="text-[#D8A73B]" />
                <h2 className="font-semibold">Delivery Address</h2>
              </div>

              <div className="p-5">
                <p className="text-sm leading-7 text-gray-300">
                  {order.shippingAddress.address}
                  <br />
                  {order.shippingAddress.city}
                  {order.shippingAddress.province
                    ? `, ${order.shippingAddress.province}`
                    : ""}
                  {order.shippingAddress.postalCode
                    ? ` - ${order.shippingAddress.postalCode}`
                    : ""}
                  <br />
                  {order.shippingAddress.country || "Pakistan"}
                </p>
              </div>
            </section>

            {/* Notes */}
            {order.notes && (
              <section className="rounded-xl border border-white/10 bg-[#111111] p-5">
                <h2 className="mb-3 font-semibold">Order Notes</h2>
                <p className="text-sm leading-6 text-gray-400">
                  {order.notes}
                </p>
              </section>
            )}
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Update Status */}
            <section className="rounded-xl border border-white/10 bg-[#111111] p-5">
              <div className="mb-5 flex items-center gap-3">
                <Truck size={19} className="text-[#D8A73B]" />
                <h2 className="font-semibold">Update Order</h2>
              </div>

              <label className="mb-2 block text-xs text-gray-500">
                Order Status
              </label>

              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="mb-5 w-full rounded-lg border border-white/10 bg-[#080808] px-4 py-3 text-sm text-white outline-none focus:border-[#D8A73B]"
              >
                {orderStatuses.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <label className="mb-2 block text-xs text-gray-500">
                Payment Status
              </label>

              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value)}
                className="mb-5 w-full rounded-lg border border-white/10 bg-[#080808] px-4 py-3 text-sm text-white outline-none focus:border-[#D8A73B]"
              >
                {paymentStatuses.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <button
                onClick={saveChanges}
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#D8A73B] px-4 py-3 text-sm font-semibold text-black transition hover:bg-[#D8A73B] disabled:opacity-50"
              >
                {saving ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </section>

            {/* Payment */}
            <section className="rounded-xl border border-white/10 bg-[#111111] p-5">
              <div className="mb-5 flex items-center gap-3">
                <CreditCard size={19} className="text-[#D8A73B]" />
                <h2 className="font-semibold">Payment Summary</h2>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">Subtotal</span>
                  <span>{formatPrice(order.subtotal)}</span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">Shipping</span>
                  <span>{formatPrice(order.shippingFee)}</span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">Discount</span>
                  <span className="text-green-400">
                    -{formatPrice(order.discount)}
                  </span>
                </div>

                <div className="border-t border-white/10 pt-4">
                  <div className="flex justify-between gap-3">
                    <span className="font-semibold">Total</span>
                    <span className="text-lg font-semibold text-[#D8A73B]">
                      {formatPrice(order.total)}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* Order Date */}
            <section className="rounded-xl border border-white/10 bg-[#111111] p-5">
              <div className="flex items-center gap-3 text-gray-400">
                <Calendar size={18} className="text-[#D8A73B]" />
                <div>
                  <p className="text-xs text-gray-500">Order Date</p>
                  <p className="mt-1 text-sm text-gray-200">
                    {new Date(order.createdAt).toLocaleString("en-PK")}
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>

        <p className="mt-8 text-center text-xs text-gray-700">
          The Modern Perfumes Admin Panel
        </p>
      </div>
    </div>
  );
}

