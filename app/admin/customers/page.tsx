
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Search,
  RefreshCw,
  Phone,
  Mail,
  ShoppingBag,
  Wallet,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  UserRound,
  Trash2,
  RotateCcw,
} from "lucide-react";

type Customer = {
  _id: string;
  name: string;
  email?: string;
  phone: string;
  totalOrders: number;
  totalSpent: number;
  lastOrderDate: string;
};

type Pagination = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 0,
  });

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showHidden, setShowHidden] = useState(false);
  const [deletingPhone, setDeletingPhone] = useState("");

  const fetchCustomers = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: String(page),
        limit: "20",
        showHidden: showHidden ? "1" : "0",
      });

      if (search.trim()) {
        params.set("search", search.trim());
      }

      const response = await fetch(
        `/api/admin/customers?${params.toString()}`,
        { cache: "no-store" }
      );

      if (response.status === 401) {
        window.location.href = "/admin/login";
        return;
      }

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load customers.");
      }

      setCustomers(data.customers || []);
      setPagination(data.pagination);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [search, showHidden]);

  const toggleCustomerVisibility = async (customer: Customer) => {
    const action = showHidden ? "restore" : "hide";
    const confirmed = window.confirm(
      showHidden
        ? `Restore ${customer.name || customer.phone} to the customers list?`
        : `Hide ${customer.name || customer.phone} from the customers list? Their order history will remain ?????.`
    );

    if (!confirmed) return;

    try {
      setDeletingPhone(customer.phone);
      setError("");

      const response = await fetch(
        `/api/admin/customers/${encodeURIComponent(customer.phone)}`,
        { method: showHidden ? "PATCH" : "DELETE" }
      );
      const data = await response.json();

      if (response.status === 401) {
        window.location.href = "/admin/login";
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || `Unable to ${action} customer.`);
      }

      await fetchCustomers(pagination.page);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setDeletingPhone("");
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCustomers(1);
    }, 300);

    return () => clearTimeout(timer);
  }, [fetchCustomers]);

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

  const totalOrders = customers.reduce(
    (sum, customer) => sum + customer.totalOrders,
    0
  );

  const totalSpent = customers.reduce(
    (sum, customer) => sum + customer.totalSpent,
    0
  );

  const stats = [
    {
      title: "Total Customers",
      value: pagination.total.toLocaleString("en-PK"),
      icon: Users,
      color: "text-[#D8A73B]",
    },
    {
      title: "Orders (Current Page)",
      value: totalOrders.toLocaleString("en-PK"),
      icon: ShoppingBag,
      color: "text-blue-400",
    },
    {
      title: "Spending (Current Page)",
      value: formatPrice(totalSpent),
      icon: Wallet,
      color: "text-green-400",
    },
  ];

  return (
    <main className="min-h-screen bg-[#080808] text-white">
      {/* Header */}
      <header className="h-[80px] border-b border-white/10 bg-[#101010] flex items-center justify-between px-5 sm:px-8">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold">
            Customers Records
          </h1>

          <p className="text-xs text-gray-500 mt-1">
            Manage your store customers and purchase history
          </p>
        </div>

                <div className="flex items-center gap-2">
          <button
            onClick={() => setShowHidden((current) => !current)}
            className="flex items-center gap-2 rounded-lg border border-white/10 px-3 sm:px-4 py-3 text-xs sm:text-sm text-gray-300 transition hover:border-[#D8A73B]/50 hover:text-[#D8A73B]"
          >
            {showHidden ? <Users size={16} /> : <Trash2 size={16} />}
            <span>{showHidden ? "Back to Customers" : "Show Hidden"}</span>
          </button>
          <button
            onClick={() => fetchCustomers(pagination.page)}
            disabled={loading}
            className="flex items-center gap-2 bg-[#D8A73B] hover:bg-[#D8A73B] text-black font-semibold text-xs sm:text-sm px-3 sm:px-5 py-3 rounded-lg transition-colors disabled:opacity-50"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
            <span>Refresh</span>
          </button>
        </div>
      </header>

      <div className="max-w-[1500px] mx-auto p-5 sm:p-8">
        {/* Stats */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-xl border border-white/10 bg-[#111111] p-5"
              >
                <div className="mb-4 flex items-center justify-between gap-3">
                  <p className="text-sm text-gray-500">
                    {stat.title}
                  </p>

                  <Icon size={19} className={stat.color} />
                </div>

                <h2 className="text-2xl font-semibold">
                  {stat.value}
                </h2>
              </div>
            );
          })}
        </div>

        {/* Search */}
        <div className="mb-6 rounded-xl border border-white/10 bg-[#111111] p-4">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer name, email or phone..."
              className="w-full rounded-lg border border-white/10 bg-[#080808] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-[#D8A73B]/60"
            />
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            {error}
          </div>
        )}

        {/* Customer Table */}
        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#111111]">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <div>
              <h2 className="font-semibold">{showHidden ? "Hidden Customers" : "All Customers"}</h2>
              <p className="mt-1 text-xs text-gray-500">
                {pagination.total} customers found
              </p>
            </div>

            <Users size={20} className="text-[#D8A73B]" />
          </div>

          {loading ? (
            <div className="flex min-h-[250px] items-center justify-center">
              <RefreshCw
                size={28}
                className="animate-spin text-[#D8A73B]"
              />
            </div>
          ) : customers.length === 0 ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center px-4 text-center">
              <UserRound size={40} className="mb-4 text-gray-700" />

              <h3 className="font-medium text-gray-300">
                No customers found
              </h3>

              <p className="mt-2 text-sm text-gray-600">
                Customers will appear here after placing orders.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/[0.02] text-xs uppercase tracking-wider text-gray-500">
                      <th className="px-5 py-4">Customer</th>
                      <th className="px-5 py-4">Contact</th>
                      <th className="px-5 py-4">Total Orders</th>
                      <th className="px-5 py-4">Total Spending</th>
                      <th className="px-5 py-4">Last Order</th>
                      <th className="px-5 py-4">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {customers.map((customer) => (
                      <tr
                        key={customer._id}
                        className="border-b border-white/[0.06] transition hover:bg-white/[0.02]"
                      >
                        <td className="px-5 py-5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D8A73B]/20 bg-[#D8A73B]/10">
                              <UserRound
                                size={18}
                                className="text-[#D8A73B]"
                              />
                            </div>

                            <Link
                              href={`/admin/customers/${encodeURIComponent(customer.phone)}`}
                              className="font-medium text-gray-200 transition hover:text-[#D8A73B]"
                            >
                              {customer.name || "Unknown Customer"}
                            </Link>
                          </div>
                        </td>

                        <td className="px-5 py-5">
                          <a
                            href={`tel:${customer.phone}`}
                            className="mb-2 flex items-center gap-2 text-sm text-gray-300 hover:text-[#D8A73B]"
                          >
                            <Phone size={14} />
                            {customer.phone}
                          </a>

                          {customer.email && (
                            <a
                              href={`mailto:${customer.email}`}
                              className="flex items-center gap-2 text-xs text-gray-500 hover:text-[#D8A73B]"
                            >
                              <Mail size={13} />
                              {customer.email}
                            </a>
                          )}
                        </td>

                        <td className="px-5 py-5">
                          <span className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-gray-300">
                            <ShoppingBag
                              size={14}
                              className="text-[#D8A73B]"
                            />
                            {customer.totalOrders}
                          </span>
                        </td>

                        <td className="px-5 py-5 font-medium text-[#D8A73B]">
                          {formatPrice(customer.totalSpent)}
                        </td>

                        <td className="px-5 py-5">
                          <span className="flex items-center gap-2 text-sm text-gray-400">
                            <CalendarDays size={14} />
                            {formatDate(customer.lastOrderDate)}
                          </span>
                        </td>

                        <td className="px-5 py-5">
                          <button
                            onClick={() => toggleCustomerVisibility(customer)}
                            disabled={deletingPhone === customer.phone}
                            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                              showHidden
                                ? "border-green-500/20 text-green-400 hover:bg-green-500/10"
                                : "border-red-500/20 text-red-400 hover:bg-red-500/10"
                            }`}
                          >
                            {deletingPhone === customer.phone ? (
                              <RefreshCw size={14} className="animate-spin" />
                            ) : showHidden ? (
                              <RotateCcw size={14} />
                            ) : (
                              <Trash2 size={14} />
                            )}
                            {showHidden ? "Restore" : "Delete"}
                          </button>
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
                    onClick={() => fetchCustomers(pagination.page - 1)}
                    disabled={pagination.page <= 1 || loading}
                    className="rounded-lg border border-white/10 p-2 text-gray-400 transition hover:border-[#D8A73B]/50 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ChevronLeft size={18} />
                  </button>

                  <button
                    onClick={() => fetchCustomers(pagination.page + 1)}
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
      </div>
    </main>
  );
}
  