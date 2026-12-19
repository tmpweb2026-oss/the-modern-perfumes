
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  UserRound,
  Phone,
  Mail,
  ShoppingBag,
  Wallet,
  CalendarDays,
  MapPin,
  Package,
  RefreshCw,
  CreditCard,
  Clock,
} from "lucide-react";

type Customer = {
  name: string;
  email: string;
  phone: string;
  totalOrders: number;
  totalSpent: number;
  lastOrderDate: string;
  firstOrderDate: string;
};

type OrderItem = {
  name: string;
  image?: string;
  price: number;
  quantity: number;
  subtotal: number;
};

type Order = {
  _id: string;
  orderNumber: string;
  items: OrderItem[];
  shippingAddress: {
    address: string;
    city: string;
    province?: string;
    postalCode?: string;
    country?: string;
  };
  paymentMethod: string;
  paymentStatus: string;
  subtotal: number;
  shippingFee: number;
  discount: number;
  total: number;
  status: string;
  notes?: string;
  createdAt: string;
};

export default function CustomerProfilePage() {
  const params = useParams<{ phone: string }>();
  const router = useRouter();

  const phone = params.phone;

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchHistory = useCallback(async () => {
    if (!phone) return;

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `/api/admin/customers/${encodeURIComponent(phone)}`,
        { cache: "no-store" }
      );

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to load customer history."
        );
      }

      setCustomer(data.customer);
      setOrders(data.orders || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [phone, router]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const formatPrice = (amount: number) =>
    new Intl.NumberFormat("en-PK", {
      style: "currency",
      currency: "PKR",
      maximumFractionDigits: 0,
    }).format(amount || 0);

  const formatDate = (date: string) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-PK", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const statusClass = (status: string) => {
    switch (status) {
      case "Delivered":
        return "border-green-500/20 bg-green-500/10 text-green-400";
      case "Shipped":
        return "border-blue-500/20 bg-blue-500/10 text-blue-400";
      case "Processing":
        return "border-yellow-500/20 bg-yellow-500/10 text-yellow-400";
      case "Cancelled":
        return "border-red-500/20 bg-red-500/10 text-red-400";
      default:
        return "border-white/10 bg-white/5 text-gray-400";
    }
  };

  const stats = [
    {
      title: "Total Orders",
      value: customer?.totalOrders ?? 0,
      icon: ShoppingBag,
      color: "text-blue-400",
    },
    {
      title: "Total Spending",
      value: formatPrice(customer?.totalSpent ?? 0),
      icon: Wallet,
      color: "text-[#D8A73B]",
    },
    {
      title: "Last Order",
      value: customer
        ? formatDate(customer.lastOrderDate)
        : "—",
      icon: CalendarDays,
      color: "text-green-400",
    },
  ];

  return (
    <main className="min-h-screen bg-[#080808] text-white">
      {/* Header */}
      <header className="flex h-[80px] items-center justify-between border-b border-white/10 bg-[#101010] px-5 sm:px-8">
        <div>
          <h1 className="text-lg font-semibold sm:text-xl">
            Customer Details
          </h1>
          <p className="mt-1 text-xs text-gray-500">
            Customer profile and complete purchase history
          </p>
        </div>

        <button
          onClick={fetchHistory}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-[#D8A73B] px-3 py-3 text-xs font-semibold text-black transition-colors hover:bg-[#D8A73B] disabled:opacity-50 sm:px-5 sm:text-sm"
        >
          <RefreshCw
            size={18}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </header>

      <div className="mx-auto max-w-[1500px] p-5 sm:p-8">
        {/* Back */}
        <Link
          href="/admin/customers"
          className="mb-6 inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-[#D8A73B]"
        >
          <ArrowLeft size={17} />
          Back to Customers
        </Link>

        {error && (
          <div className="mb-6 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex min-h-[350px] items-center justify-center">
            <RefreshCw
              size={30}
              className="animate-spin text-[#D8A73B]"
            />
          </div>
        ) : customer ? (
          <>
            {/* Customer Information */}
            <section className="mb-6 rounded-xl border border-white/10 bg-[#111111] p-5 sm:p-7">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#D8A73B]/20 bg-[#D8A73B]/10">
                  <UserRound
                    size={32}
                    className="text-[#D8A73B]"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <h2 className="text-xl font-semibold sm:text-2xl">
                    {customer.name || "Unknown Customer"}
                  </h2>

                  <div className="mt-3 flex flex-col gap-3 text-sm text-gray-400 sm:flex-row sm:flex-wrap sm:gap-6">
                    <a
                      href={`tel:${customer.phone}`}
                      className="flex items-center gap-2 transition hover:text-[#D8A73B]"
                    >
                      <Phone size={15} />
                      {customer.phone}
                    </a>

                    {customer.email && (
                      <a
                        href={`mailto:${customer.email}`}
                        className="flex items-center gap-2 break-all transition hover:text-[#D8A73B]"
                      >
                        <Mail size={15} />
                        {customer.email}
                      </a>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-6 border-t border-white/10 pt-5">
                <p className="text-xs text-gray-500">
                  Customer since
                </p>
                <p className="mt-1 text-sm text-gray-300">
                  {formatDate(customer.firstOrderDate)}
                </p>
              </div>
            </section>

            {/* Statistics */}
            <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.title}
                    className="rounded-xl border border-white/10 bg-[#111111] p-5"
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <p className="text-sm text-gray-500">
                        {stat.title}
                      </p>
                      <Icon size={19} className={stat.color} />
                    </div>

                    <h3 className="text-xl font-semibold">
                      {stat.value}
                    </h3>
                  </div>
                );
              })}
            </section>

            {/* Purchase History */}
            <section className="overflow-hidden rounded-xl border border-white/10 bg-[#111111]">
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
                <div>
                  <h2 className="font-semibold">
                    Complete Purchase History
                  </h2>
                  <p className="mt-1 text-xs text-gray-500">
                    {orders.length} orders recorded
                  </p>
                </div>

                <ShoppingBag
                  size={21}
                  className="text-[#D8A73B]"
                />
              </div>

              {orders.length === 0 ? (
                <div className="p-12 text-center text-sm text-gray-500">
                  No purchase history found.
                </div>
              ) : (
                <div className="divide-y divide-white/[0.06]">
                  {orders.map((order) => (
                    <div key={order._id} className="p-5 sm:p-6">
                      {/* Order Header */}
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                          <p className="text-xs text-gray-500">
                            Order Number
                          </p>
                          <Link
                            href={`/admin/orders/${order._id}`}
                            className="mt-1 inline-block font-semibold text-[#D8A73B] hover:underline"
                          >
                            #{order.orderNumber}
                          </Link>
                          <p className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                            <CalendarDays size={14} />
                            {formatDate(order.createdAt)}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <span
                            className={`rounded-full border px-3 py-1.5 text-xs font-medium ${statusClass(order.status)}`}
                          >
                            {order.status}
                          </span>

                          <span className="text-lg font-semibold text-white">
                            {formatPrice(order.total)}
                          </span>
                        </div>
                      </div>

                      {/* Products */}
                      <div className="mt-5 rounded-lg border border-white/[0.06] bg-[#080808] p-4">
                        <h3 className="mb-4 flex items-center gap-2 text-sm font-medium text-gray-300">
                          <Package
                            size={16}
                            className="text-[#D8A73B]"
                          />
                          Purchased Products
                        </h3>

                        <div className="space-y-4">
                          {order.items?.map((item, index) => (
                            <div
                              key={`${order._id}-${index}`}
                              className="flex items-center gap-3"
                            >
                              {item.image ? (
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="h-14 w-14 shrink-0 rounded-lg border border-white/10 object-cover"
                                />
                              ) : (
                                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03]">
                                  <Package
                                    size={20}
                                    className="text-gray-600"
                                  />
                                </div>
                              )}

                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium text-gray-200">
                                  {item.name}
                                </p>
                                <p className="mt-1 text-xs text-gray-500">
                                  {formatPrice(item.price)} × {item.quantity}
                                </p>
                              </div>

                              <p className="shrink-0 text-sm font-medium text-gray-300">
                                {formatPrice(item.subtotal)}
                              </p>
                            </div>
                          ))}
                        </div>

                        <div className="mt-5 space-y-2 border-t border-white/10 pt-4 text-sm">
                          <div className="flex justify-between text-gray-500">
                            <span>Subtotal</span>
                            <span>{formatPrice(order.subtotal)}</span>
                          </div>

                          <div className="flex justify-between text-gray-500">
                            <span>Shipping</span>
                            <span>{formatPrice(order.shippingFee)}</span>
                          </div>

                          {order.discount > 0 && (
                            <div className="flex justify-between text-green-400">
                              <span>Discount</span>
                              <span>
                                -{formatPrice(order.discount)}
                              </span>
                            </div>
                          )}

                          <div className="flex justify-between border-t border-white/10 pt-3 font-semibold text-white">
                            <span>Order Total</span>
                            <span className="text-[#D8A73B]">
                              {formatPrice(order.total)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Payment and Shipping */}
                      <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <div className="flex items-start gap-3">
                          <CreditCard
                            size={17}
                            className="mt-0.5 text-[#D8A73B]"
                          />
                          <div>
                            <p className="text-xs text-gray-500">
                              Payment
                            </p>
                            <p className="mt-1 text-sm text-gray-300">
                              {order.paymentMethod} · {order.paymentStatus}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <MapPin
                            size={17}
                            className="mt-0.5 text-[#D8A73B]"
                          />
                          <div>
                            <p className="text-xs text-gray-500">
                              Shipping Address
                            </p>
                            <p className="mt-1 text-sm leading-6 text-gray-300">
                              {order.shippingAddress?.address},{" "}
                              {order.shippingAddress?.city}
                              {order.shippingAddress?.province
                                ? `, ${order.shippingAddress.province}`
                                : ""}
                              {order.shippingAddress?.postalCode
                                ? `, ${order.shippingAddress.postalCode}`
                                : ""}
                              {order.shippingAddress?.country
                                ? `, ${order.shippingAddress.country}`
                                : ""}
                            </p>
                          </div>
                        </div>
                      </div>

                      {order.notes && (
                        <div className="mt-4 flex items-start gap-2 text-xs text-gray-500">
                          <Clock size={14} className="mt-0.5 shrink-0" />
                          <span>Note: {order.notes}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        ) : null}
      </div>
    </main>
  );
}
