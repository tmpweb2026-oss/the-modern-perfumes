"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import {
  Search,
  Trash2,
  Package,
  MessageCircle,
  CheckCircle2,
  Clock3,
  Truck,
  XCircle,
  ShieldCheck,
  Phone,
  CircleHelp,
} from "lucide-react";

type TrackedOrder = {
  orderNumber: string;
  status: string;
  items: {
    name: string;
    size: string;
    quantity: number;
  }[];
  createdAt: string;
  updatedAt: string;
};

const steps = [
  { label: "Order Received", description: "Your order has been received.", icon: Package },
  { label: "Processing & Packaging", description: "Your order is being prepared.", icon: Clock3 },
  { label: "Shipped", description: "Your order has been marked as dispatched.", icon: Truck },
  { label: "Delivered", description: "Your order has been delivered.", icon: CheckCircle2 },
];

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState("");

  const trackOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setOrder(null);

    try {
      const response = await fetch("/api/track-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ orderNumber, phone }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to find your order.");
      }

      setOrder(data.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };


  const deleteOrder = async () => {
    if (!order) return;

    const confirmed = window.confirm(
      `Are you sure you want to permanently delete order ${order.orderNumber}? This action cannot be undone.`
    );

    if (!confirmed) return;

    setDeleting(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/track-order", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber, phone }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete your order.");
      }

      setOrder(null);
      setOrderNumber("");
      setPhone("");
      setMessage("Your order has been deleted successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete your order."
      );
    } finally {
      setDeleting(false);
    }
  };
  const statusIndex = order
    ? steps.findIndex((step) => step.label === (
        order.status === "Pending" ? "Order Received" :
        order.status === "Processing" ? "Processing & Packaging" :
        order.status
      ))
    : -1;

  const isCancelled = order?.status === "Cancelled";

  const formatDate = (date: string) =>
    new Date(date).toLocaleString("en-PK", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });

  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-[1200px] px-5 pt-10 pb-7">
        <nav className="mb-[34px] flex items-center gap-2 text-[10px] text-gray-400">
          <Link href="/" className="transition hover:text-[#071B3A]">
            Home
          </Link>
          <span>/</span>
          <span className="font-medium text-[#333333]">Track Order</span>
        </nav>

        <div className="mx-auto max-w-[592px]">
          <form
            onSubmit={trackOrder}
            className="rounded-[7px] border border-[#E5E5E5] bg-white px-6 py-8 shadow-[0_1px_3px_rgba(0,0,0,0.04)] sm:px-7"
          >
            <div className="mb-5 text-center">
              <p className="mb-1.5 text-[9px] font-bold uppercase tracking-[0.28em] text-[#B58A2C]">
                Instant Customer Service
              </p>
              <h1 className="text-[20px] font-medium tracking-wide text-[#071B3A] sm:text-[21px]">
                Check Your Order Status
              </h1>
              <p className="mx-auto mt-2 max-w-[410px] text-[10px] leading-[1.9] text-[#777777]">
                Enter your Order Number (e.g. TMP-20260921-1234) to see live progress, packaging status, and courier dispatch.
              </p>
            </div>

            <div className="mb-4">
              <label htmlFor="orderNumber" className="mb-1.5 block text-[10px] font-semibold text-[#333333]">
                Order Number <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Package size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  id="orderNumber"
                  type="text"
                  required
                  value={orderNumber}
                  onChange={(event) => setOrderNumber(event.target.value)}
                  placeholder="e.g. TMP-20260921-1234"
                  className="h-[35px] w-full rounded-[3px] border border-[#DADDE0] bg-[#FCFCFC] pl-9 pr-3 text-[10px] text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-[#071B3A]"
                />
              </div>
            </div>

            <div className="mb-4">
              <label htmlFor="phone" className="mb-1.5 block text-[10px] font-semibold text-[#333333]">
                Phone Number (required unless using your private tracking link)
              </label>
              <div className="relative">
                <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  id="phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="e.g. 0300 1234567"
                  className="h-[35px] w-full rounded-[3px] border border-[#DADDE0] bg-[#FCFCFC] pl-9 pr-3 text-[10px] text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-[#071B3A]"
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="mb-4 rounded-[3px] border border-red-200 bg-red-50 px-3 py-2.5 text-[10px] leading-5 text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex h-[41px] w-full items-center justify-center gap-2 rounded-[4px] bg-[#071B3A] px-5 text-[11px] font-bold uppercase tracking-wide text-white transition hover:bg-[#102c50] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Search size={14} />
              {loading ? "Checking Order..." : "Track Order Now"}
            </button>
          </form>

          {message && (
            <p className="mt-4 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-[11px] text-green-700">
              {message}
            </p>
          )}
          {order && (
            <section className="mt-5 rounded-[7px] border border-[#E5E5E5] bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-100 pb-4">
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-wider text-gray-400">Order Number</p>
                  <h2 className="mt-1 text-base font-semibold text-[#071B3A]">{order.orderNumber}</h2>
                  <p className="mt-1 text-[10px] text-gray-500">Placed: {formatDate(order.createdAt)}</p>
                </div>
                <span className={`rounded-full px-3 py-1.5 text-[10px] font-semibold ${
                  isCancelled ? "bg-red-50 text-red-700" : "bg-[#F8F3E8] text-[#8A6826]"
                }`}>
                  {order.status}
                </span>
              </div>

              {isCancelled ? (
                <div className="mt-5 flex items-start gap-3 rounded-md bg-red-50 p-4 text-red-700">
                  <XCircle size={19} className="mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold">This order has been cancelled.</p>
                    <p className="mt-1 text-[11px] leading-5">Please contact our support team if you need assistance.</p>
                  </div>
                </div>
              ) : (
                <div className="mt-6">
                  <h3 className="mb-5 text-[13px] font-semibold text-[#071B3A]">Order Progress</h3>
                  <div className="space-y-5">
                    {steps.map((step, index) => {
                      const completed = index <= statusIndex;
                      const active = index === statusIndex;
                      const Icon = step.icon;

                      return (
                        <div key={step.label} className="flex gap-3">
                          <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                            completed ? "bg-[#071B3A] text-white" : "bg-gray-100 text-gray-400"
                          }`}>
                            <Icon size={15} />
                          </div>
                          <div className="flex-1 border-b border-gray-100 pb-4">
                            <p className={`text-[11px] font-semibold ${completed ? "text-[#071B3A]" : "text-gray-400"}`}>
                              {step.label}
                              {active && <span className="ml-2 text-[9px] font-medium text-[#B58A2C]">CURRENT STATUS</span>}
                            </p>
                            <p className="mt-1 text-[10px] leading-5 text-gray-500">{step.description}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="mt-6 border-t border-gray-100 pt-4">
                <h3 className="mb-3 text-[13px] font-semibold text-[#071B3A]">Order Items</h3>
                <div className="space-y-3">
                  {order.items.map((item, index) => (
                    <div key={`${item.name}-${index}`} className="flex justify-between gap-4 text-[11px]">
                      <span className="text-gray-600">
                        {item.name}{item.size ? ` (${item.size})` : ""}
                      </span>
                      <span className="shrink-0 font-semibold text-[#071B3A]">× {item.quantity}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={deleteOrder}
                disabled={deleting}
                className="mt-5 flex h-10 w-full items-center justify-center gap-2 rounded-[4px] border border-red-200 bg-red-50 text-[10px] font-bold uppercase tracking-wide text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Trash2 size={14} />
                {deleting ? "Deleting Order..." : "Delete This Order"}
              </button>
              <p className="mt-5 text-[9px] text-gray-400">
                Last updated: {formatDate(order.updatedAt)}
              </p>
            </section>
          )}

          <section className="mt-5 rounded-[7px] border border-[#E5E5E5] bg-white px-5 py-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] sm:px-6">
            <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
              <CircleHelp size={13} className="text-[#B58A2C]" />
              <h2 className="text-[10px] font-bold uppercase tracking-wide text-[#071B3A]">
                Where Can I Find My Order Number?
              </h2>
            </div>

            <ul className="mt-3 list-disc space-y-2 pl-4 text-[10px] leading-[1.8] text-[#555555]">
              <li>
                <strong className="text-[#374151]">Instant Confirmation Screen:</strong>{" "}
                Displayed right after clicking &quot;Place Order&quot; on our website.
              </li>
              <li>
                <strong className="text-[#374151]">WhatsApp Message:</strong>{" "}
                If you ordered or contacted us via WhatsApp, your receipt contains your Order #.
              </li>
              <li>
                <strong className="text-[#374151]">Assistance:</strong>{" "}
                Cannot find your order number? Contact us with your delivery name or phone number on WhatsApp for immediate help.
              </li>
            </ul>

            <a
              href="https://wa.me/923322510815?text=Hello!%20I%20need%20help%20finding%20my%20order%20details.%20My%20phone%20number%20is%3A%20"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-[10px] font-semibold text-[#071B3A] transition hover:text-[#102c50]"
            >
              <MessageCircle size={14} />
              Chat with Support for Order Help →
            </a>
          </section>
        </div>
      </div>
    </main>
  );
}



