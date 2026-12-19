
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  RefreshCw,
  Eye,
  Package,
  Clock,
  Truck,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  XCircle,
  Trash2,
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
    quantity: number;
    price: number;
    image?: string;
  }[];
  subtotal: number;
  shippingFee: number;
  discount: number;
  total: number;
  paymentStatus: string;
  status: string;
  createdAt: string;
};

type Pagination = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

const statusStyles: Record<string, string> = {
  Pending: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  Processing: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  Shipped: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  Delivered: "bg-green-500/10 text-green-400 border-green-500/20",
  Cancelled: "bg-red-500/10 text-red-400 border-red-500/20",
};


export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 0,
  });

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState("");

  const fetchOrders = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: String(page),
        limit: "20",
      });

      if (search.trim()) {
        params.set("search", search.trim());
      }

      if (status !== "all") {
        params.set("status", status);
      }

      const response = await fetch(
        `/api/admin/orders?${params.toString()}`,
        { cache: "no-store" }
      );

      if (response.status === 401) {
        window.location.href = "/admin/login";
        return;
      }

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load orders.");
      }

      setOrders(data.orders || []);
      setPagination(data.pagination);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  const handleDeleteOrder = async (order: Order) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete order ${order.orderNumber}? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeletingId(order._id);
      setError("");

      const response = await fetch(`/api/admin/orders/${order._id}`, {
        method: "DELETE",
      });

      if (response.status === 401) {
        window.location.href = "/admin/login";
        return;
      }

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete order.");
      }

      const nextPage =
        orders.length === 1 && pagination.page > 1
          ? pagination.page - 1
          : pagination.page;

      await fetchOrders(nextPage);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete order."
      );
    } finally {
      setDeletingId("");
    }
  };
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchOrders(1);
    }, 300);

    return () => clearTimeout(timer);
  }, [fetchOrders]);

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat("en-PK", {
      style: "currency",
      currency: "PKR",
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-PK", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const stats = [
    {
      title: "Total Orders",
      value: pagination.total,
      icon: ShoppingBag,
      color: "text-[#D8A73B]",
    },
    {
      title: "Pending",
      value: orders.filter((order) => order.status === "Pending").length,
      icon: Clock,
      color: "text-yellow-400",
    },
    {
      title: "Processing",
      value: orders.filter((order) => order.status === "Processing").length,
      icon: Package,
      color: "text-blue-400",
    },
    {
      title: "Delivered",
      value: orders.filter((order) => order.status === "Delivered").length,
      icon: CheckCircle,
      color: "text-green-400",
    },
  ];

  return (
    <main className="min-h-screen bg-[#080808] text-white">

      {/* Header - Same as Products Page */}
      <header className="h-[80px] border-b border-white/10 bg-[#101010] flex items-center justify-between px-5 sm:px-8">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold">
            Orders Management
          </h1>

          <p className="text-xs text-gray-500 mt-1">
            Manage and track your customer orders
          </p>
        </div>

        <button
          onClick={() => fetchOrders(pagination.page)}
          disabled={loading}
          className="flex items-center gap-2 bg-[#D8A73B] hover:bg-[#D8A73B] text-black font-semibold text-xs sm:text-sm px-3 sm:px-5 py-3 rounded-lg transition-colors disabled:opacity-50"
        >
          <RefreshCw
            size={18}
            className={loading ? "animate-spin" : ""}
          />
          <span className="hidden sm:inline">Refresh</span>
          <span className="sm:hidden">Refresh</span>
        </button>
      </header>

      <div className="max-w-[1500px] mx-auto p-5 sm:p-8">

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="bg-[#111111] border border-white/10 rounded-xl p-5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-400">
                    {stat.title}
                  </p>

                  <Icon className={stat.color} size={21} />
                </div>

                <h2 className="text-3xl font-semibold mt-4">
                  {stat.value}
                </h2>
              </div>
            );
          })}
        </div>

        {/* Orders Table Container */}
        <div className="bg-[#111111] border border-white/10 rounded-xl overflow-hidden">

          {/* Search and Filters */}
          <div className="p-5 sm:p-6 border-b border-white/10 flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold">
                All Orders
              </h2>

              <p className="text-xs text-gray-500 mt-1">
                {pagination.total} orders found
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 sm:w-[280px]">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search order number, customer or phone..."
                  className="w-full h-11 bg-[#080808] border border-white/10 rounded-lg pl-10 pr-4 text-sm outline-none focus:border-[#D8A73B] placeholder:text-gray-600"
                />
              </div>

              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="h-11 bg-[#080808] border border-white/10 rounded-lg px-4 text-sm text-gray-300 outline-none focus:border-[#D8A73B]"
              >
                <option value="all">All Orders</option>
                <option value="Pending">Pending</option>
                <option value="Processing">Processing</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="m-5 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-400">
              <div className="flex items-center gap-2">
                <XCircle size={18} />
                {error}
              </div>
            </div>
          )}

          {/* Loading */}
          {loading ? (
            <div className="py-24 flex justify-center">
              <RefreshCw
                size={30}
                className="text-[#D8A73B] animate-spin"
              />
            </div>
          ) : orders.length === 0 ? (
            <div className="py-24 text-center px-5">
              <ShoppingBag
                size={38}
                className="mx-auto text-gray-600 mb-4"
              />

              <h3 className="text-lg font-medium">
                No orders found
              </h3>

              <p className="text-sm text-gray-500 mt-2">
                Customer orders will appear here.
              </p>
            </div>
          ) : (
            <>
              {/* Orders Table */}
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left">
                  <thead className="bg-[#080808] text-xs text-gray-500 uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-4">Order</th>
                      <th className="px-6 py-4">Customer</th>
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4">Total</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-white/5">
                    {orders.map((order) => (
                      <tr
                        key={order._id}
                        className="hover:bg-white/[0.02] transition-colors"
                      >
                        <td className="px-6 py-5">
                          <p className="font-medium text-[#D8A73B]">
                            {order.orderNumber}
                          </p>

                          <p className="text-xs text-gray-500 mt-1">
                            {order.items?.length || 0} products
                          </p>
                        </td>

                        <td className="px-6 py-5">
                          <p className="text-sm font-medium text-gray-200">
                            {order.customer?.name || "N/A"}
                          </p>

                          <p className="text-xs text-gray-500 mt-1">
                            {order.customer?.phone || ""}
                          </p>
                        </td>

                        <td className="px-6 py-5 text-sm text-gray-400">
                          {formatDate(order.createdAt)}
                        </td>

                        <td className="px-6 py-5 text-sm font-medium">
                          {formatPrice(order.total)}
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`inline-flex rounded-full border px-3 py-1.5 text-xs font-medium ${
                              statusStyles[order.status] ||
                              "border-white/10 text-gray-400"
                            }`}
                          >
                            {order.status}
                          </span>
                        </td>

                        <td className="px-6 py-5">
                          <div className="flex items-center justify-end gap-2">
                            <Link
                              href={`/admin/orders/${order._id}`}
                              className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-gray-300 transition hover:border-[#D8A73B]/50 hover:text-[#D8A73B]"
                            >
                              <Eye size={15} />
                              View
                            </Link>

                            <button
                              onClick={() => handleDeleteOrder(order)}
                              disabled={deletingId === order._id}
                              className="inline-flex items-center gap-2 rounded-lg border border-red-500/20 px-3 py-2 text-xs text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                            >
                              <Trash2 size={15} />
                              {deletingId === order._id ? "Deleting..." : "Delete"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 px-5 py-4">
                <p className="text-xs text-gray-500">
                  Page {pagination.page} of{" "}
                  {Math.max(1, pagination.totalPages)}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => fetchOrders(pagination.page - 1)}
                    disabled={pagination.page <= 1 || loading}
                    className="rounded-lg border border-white/10 p-2 text-gray-400 transition hover:border-[#D8A73B]/50 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ChevronLeft size={18} />
                  </button>

                  <button
                    onClick={() => fetchOrders(pagination.page + 1)}
                    disabled={
                      pagination.page >= pagination.totalPages || loading
                    }
                    className="rounded-lg border border-white/10 p-2 text-gray-400 transition hover:border-[#D8A73B]/50 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        <p className="text-center text-xs text-gray-600 mt-8">
          The Modern Perfumes Â· Order Management
        </p>
      </div>
    </main>
  );
}

