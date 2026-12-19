
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Settings,
  LogOut,
  LoaderCircle,
  RefreshCw,
  Clock,
  Truck,
  CheckCircle,
  XCircle,
  AlertCircle,
  ArrowUpRight,
  Eye,
} from "lucide-react";

type DashboardStats = {
  totalProducts: number;
  activeProducts: number;
  inactiveProducts: number;
  totalOrders: number;
  pendingOrders: number;
  processingOrders: number;
  shippedOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  todayVisitors: number;
};

type RecentOrder = {
  _id: string;
  orderNumber: string;
  customer?: {
    name?: string;
    phone?: string;
    email?: string;
  };
  total: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
};

const initialStats: DashboardStats = {
  totalProducts: 0,
  activeProducts: 0,
  inactiveProducts: 0,
  totalOrders: 0,
  pendingOrders: 0,
  processingOrders: 0,
  shippedOrders: 0,
  deliveredOrders: 0,
  cancelledOrders: 0,
  todayVisitors: 0,
};

function formatCurrency(value: number) {
  return `Rs. ${Number(value || 0).toLocaleString("en-PK")}`;
}

function formatDate(value: string) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function statusStyle(status: string) {
  switch (status) {
    case "Pending":
      return "bg-yellow-500/10 text-yellow-400";
    case "Processing":
      return "bg-blue-500/10 text-blue-400";
    case "Shipped":
      return "bg-purple-500/10 text-purple-400";
    case "Delivered":
      return "bg-green-500/10 text-green-400";
    case "Cancelled":
      return "bg-red-500/10 text-red-400";
    default:
      return "bg-gray-500/10 text-gray-400";
  }
}

export default function AdminDashboardPage() {
  const router = useRouter();

  const [stats, setStats] = useState<DashboardStats>(initialStats);
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/dashboard", {
        cache: "no-store",
      });

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load dashboard.");
      }

      setStats({
        ...initialStats,
        ...data.stats,
      });

      setRecentOrders(data.recentOrders || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function handleLogout() {
    const confirmed = window.confirm(
      "Are you sure you want to log out?"
    );

    if (!confirmed) return;

    setLoggingOut(true);

    try {
      await fetch("/api/admin/logout", {
        method: "POST",
      });
    } finally {
      router.replace("/admin/login");
    }
  }

  const statCards = [
    {
      title: "Total Products",
      value: stats.totalProducts.toLocaleString("en-PK"),
      icon: Package,
      color: "text-[#D8A73B]",
      description: `${stats.activeProducts} active products`,
      href: "/admin/products",
    },
    {
      title: "Total Orders",
      value: stats.totalOrders.toLocaleString("en-PK"),
      icon: ShoppingCart,
      color: "text-blue-400",
      description: "All orders received",
      href: "/admin/orders",
    },
    {
      title: "Cancelled Orders",
      value: stats.cancelledOrders.toLocaleString("en-PK"),
      icon: XCircle,
      color: "text-red-400",
      description: "Total cancelled orders",
      href: "/admin/orders",
    },
    {
      title: "Today's Visitors",
      value: stats.todayVisitors.toLocaleString("en-PK"),
      icon: Eye,
      color: "text-purple-400",
      description: "Unique visitors today",
      href: "/admin",
    },
  ];

  const orderStatuses = [
    {
      label: "Pending",
      count: stats.pendingOrders,
      icon: Clock,
      color: "text-yellow-400",
    },
    {
      label: "Processing",
      count: stats.processingOrders,
      icon: AlertCircle,
      color: "text-blue-400",
    },
    {
      label: "Shipped",
      count: stats.shippedOrders,
      icon: Truck,
      color: "text-purple-400",
    },
    {
      label: "Delivered",
      count: stats.deliveredOrders,
      icon: CheckCircle,
      color: "text-green-400",
    },
    {
      label: "Cancelled",
      count: stats.cancelledOrders,
      icon: XCircle,
      color: "text-red-400",
    },
  ];

  return (
    <main className="min-h-screen bg-[#080808] text-white">
      <div className="flex min-h-screen">

        {/* MAIN CONTENT */}
        <div className="min-w-0 flex-1">

          {/* HEADER */}
          <header className="border-b border-white/10 bg-[#101010] px-5 py-5 sm:px-8">

            {/* PAGE TITLE AND REFRESH */}
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold sm:text-2xl">
                  Dashboard
                </h2>
              </div>

              <button
                onClick={loadDashboard}
                disabled={loading}
                className="flex h-10 items-center gap-2 rounded-lg border border-white/10 px-3 text-sm text-gray-300 transition hover:border-[#D8A73B] hover:text-[#D8A73B] disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />
                <span className="hidden sm:inline">Refresh</span>
              </button>
            </div>
          </header>

          <div className="mx-auto max-w-[1500px] p-5 sm:p-8">

            {/* WELCOME */}
            <div className="mb-7">
              <h3 className="text-lg font-semibold sm:text-xl">
                Welcome Back, Admin
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Here's what's happening with your store.
              </p>
            </div>

            {/* ERROR */}
            {error && (
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                <span>{error}</span>

                <button
                  onClick={loadDashboard}
                  className="font-medium underline"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* STATS */}
            <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {statCards.map((card) => {
                const Icon = card.icon;

                return (
                  <Link
                    href={card.href}
                    key={card.title}
                    className="group rounded-xl border border-white/10 bg-[#111111] p-5 transition hover:border-[#D8A73B]/30"
                  >
                    <div className="mb-5 flex items-center justify-between">
                      <p className="text-sm text-gray-400">
                        {card.title}
                      </p>

                      <Icon size={21} className={card.color} />
                    </div>

                    <h3 className="break-words text-2xl font-semibold sm:text-3xl">
                      {loading ? (
                        <span className="text-gray-600">...</span>
                      ) : (
                        card.value
                      )}
                    </h3>

                    <div className="mt-3 flex items-center justify-between">
                      <p className="text-xs text-gray-500">
                        {card.description}
                      </p>

                      <ArrowUpRight
                        size={16}
                        className="text-gray-600 transition group-hover:text-[#D8A73B]"
                      />
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* ORDER STATUS */}
            <section className="mb-8 rounded-xl border border-white/10 bg-[#111111] p-5 sm:p-6">
              <div className="mb-6">
                <h3 className="font-semibold">Order Overview</h3>

                <p className="mt-1 text-xs text-gray-500">
                  Current order status breakdown
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
                {orderStatuses.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.label}
                      className="rounded-lg border border-white/5 bg-[#080808] p-4"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <p className="text-xs text-gray-500">
                          {item.label}
                        </p>

                        <Icon size={17} className={item.color} />
                      </div>

                      <h4 className="text-2xl font-semibold">
                        {loading ? "..." : item.count}
                      </h4>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* PRODUCT SUMMARY */}
            <section className="mb-8 rounded-xl border border-white/10 bg-[#111111] p-5 sm:p-6">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">Product Overview</h3>

                  <p className="mt-1 text-xs text-gray-500">
                    Your current product inventory
                  </p>
                </div>

                <Package size={21} className="text-[#D8A73B]" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg bg-[#080808] p-4">
                  <p className="text-xs text-gray-500">
                    Active Products
                  </p>

                  <p className="mt-2 text-2xl font-semibold text-green-400">
                    {loading ? "..." : stats.activeProducts}
                  </p>
                </div>

                <div className="rounded-lg bg-[#080808] p-4">
                  <p className="text-xs text-gray-500">
                    Inactive Products
                  </p>

                  <p className="mt-2 text-2xl font-semibold text-red-400">
                    {loading ? "..." : stats.inactiveProducts}
                  </p>
                </div>
              </div>

              <Link
                href="/admin/products"
                className="mt-5 inline-flex items-center gap-2 text-sm text-[#D8A73B] transition hover:text-[#D8A73B]"
              >
                Manage Products
                <ArrowUpRight size={16} />
              </Link>
            </section>

            {/* RECENT ORDERS */}
            <section className="overflow-hidden rounded-xl border border-white/10 bg-[#111111]">
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-5 sm:px-6">
                <div>
                  <h3 className="font-semibold">Recent Orders</h3>

                  <p className="mt-1 text-xs text-gray-500">
                    Latest orders received by your store
                  </p>
                </div>

                <Link
                  href="/admin/orders"
                  className="text-xs font-medium text-[#D8A73B] hover:text-[#D8A73B]"
                >
                  View All
                </Link>
              </div>

              {loading ? (
                <div className="flex justify-center py-16">
                  <LoaderCircle
                    size={28}
                    className="animate-spin text-[#D8A73B]"
                  />
                </div>
              ) : recentOrders.length === 0 ? (
                <div className="px-5 py-16 text-center">
                  <ShoppingCart
                    size={35}
                    className="mx-auto mb-4 text-gray-600"
                  />

                  <h4 className="font-medium">No Orders Yet</h4>

                  <p className="mt-2 text-sm text-gray-500">
                    Your latest orders will appear here.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[750px] text-left">
                    <thead>
                      <tr className="border-b border-white/10 text-xs text-gray-500">
                        <th className="px-5 py-4 font-medium">Order</th>
                        <th className="px-5 py-4 font-medium">Customer</th>
                        <th className="px-5 py-4 font-medium">Date</th>
                        <th className="px-5 py-4 font-medium">Total</th>
                        <th className="px-5 py-4 font-medium">Status</th>
                        <th className="px-5 py-4 font-medium">Payment</th>
                      </tr>
                    </thead>

                    <tbody>
                      {recentOrders.map((order) => (
                        <tr
                          key={order._id}
                          onClick={() =>
                            router.push(`/admin/orders/${order._id}`)
                          }
                          className="cursor-pointer border-b border-white/5 transition hover:bg-white/[0.02]"
                        >
                          <td className="px-5 py-4 text-sm font-medium text-[#D8A73B]">
                            {order.orderNumber || "—"}
                          </td>

                          <td className="px-5 py-4">
                            <p className="text-sm text-white">
                              {order.customer?.name || "Customer"}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                              {order.customer?.phone ||
                                order.customer?.email ||
                                "—"}
                            </p>
                          </td>

                          <td className="px-5 py-4 text-sm text-gray-400">
                            {formatDate(order.createdAt)}
                          </td>

                          <td className="px-5 py-4 text-sm text-gray-300">
                            {formatCurrency(order.total)}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`rounded-full px-3 py-1.5 text-xs ${statusStyle(order.status)}`}
                            >
                              {order.status}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-sm text-gray-400">
                            {order.paymentStatus || "Pending"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <p className="mt-8 text-center text-xs text-gray-700">
              The Modern Perfumes · Admin Dashboard
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
