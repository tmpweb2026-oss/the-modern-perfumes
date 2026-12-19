"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/app/components/CartProvider";

type CheckoutForm = {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  notes: string;
};

function formatPrice(value: number) {
  return `PKR ${Number(value || 0).toLocaleString("en-PK")}`;
}

export default function CartPage() {
  const router = useRouter();
  const {
    cartItems,
    updateCartQuantity,
    removeCartItem,
    clearCart,
  } = useCart();

  const [form, setForm] = useState<CheckoutForm>({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    province: "",
    postalCode: "",
    notes: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const subtotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const updateField = (field: keyof CheckoutForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (cartItems.length === 0) {
      setError("Your cart is empty. Please add a product first.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          items: cartItems.map((item) => ({
            productId: item.productId,
            size: item.size || "",
            quantity: item.quantity,
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success || !data.order?.orderNumber) {
        setError(data.message || "Unable to place your order. Please try again.");
        return;
      }

      const orderNumber = data.order.orderNumber;
      clearCart();
      router.push(`/order-success?orderNumber=${encodeURIComponent(orderNumber)}`);
    } catch {
      setError("Something went wrong. Please check your internet connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "mt-1.5 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-[#071B3A] outline-none transition placeholder:text-gray-400 focus:border-[#D8A73B] focus:ring-1 focus:ring-[#D8A73B]";

  const labelClass = "block text-sm font-medium text-[#071B3A]";

  return (
    <main className="min-h-[65vh] bg-white px-3 py-8 sm:px-6 md:px-10 lg:py-9">
      <div className="mx-auto max-w-7xl">
        <div className="mb-5">
          <nav aria-label="Breadcrumb" className="mb-7 text-xs text-gray-400">
            <Link href="/" className="hover:text-[#A9823F]">Home</Link>
            <span className="mx-1.5">/</span>
            <Link href="/cart" className="hover:text-[#A9823F]">Shopping Cart</Link>
            <span className="mx-1.5">/</span>
            <span className="text-[#071B3A]">Checkout</span>
          </nav>
          <h1 className="text-3xl font-medium tracking-tight text-[#071B3A] sm:text-[34px]">
            Checkout & Shipping
          </h1>
          <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#A9823F]">
            Complete Your Purchase
          </p>
          <div className="mt-3 border-b border-gray-200" />
        </div>

        {cartItems.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white px-5 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#071B3A]/5 text-[#071B3A]">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-8 w-8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l2.2 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L21 7H6" />
                <circle cx="10" cy="20" r="1" />
                <circle cx="18" cy="20" r="1" />
              </svg>
            </div>
            <h2 className="mt-5 text-xl font-semibold text-[#071B3A]">Your cart is empty</h2>
            <p className="mt-2 text-sm text-gray-500">
              Explore our collection and find your next signature fragrance.
            </p>
            <Link
              href="/products"
              className="mt-6 inline-flex rounded-md bg-[#071B3A] px-7 py-3 text-sm font-medium text-white transition hover:bg-[#102C50]"
            >
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.45fr_1fr] lg:gap-8">
            <div className="space-y-6">

              <form id="checkout-form" onSubmit={handleSubmit} className="rounded-lg border border-gray-200 bg-white p-5 sm:p-5">
                <div className="mb-4 border-b border-gray-100 pb-3">
                  <h2 className="text-lg font-bold uppercase tracking-wide text-[#071B3A]">1. Delivery Address</h2>

                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className={labelClass + " sm:col-span-2"}>
                    Full Name <span className="text-red-500">*</span>
                    <input
                      required
                      maxLength={100}
                      autoComplete="name"
                      value={form.name}
                      onChange={(event) => updateField("name", event.target.value)}
                      placeholder="Enter your full name"
                      className={inputClass}
                    />
                  </label>

                  <label className={labelClass}>
                    WhatsApp / Phone Number <span className="text-red-500">*</span>
                    <input
                      required
                      type="tel"
                      maxLength={30}
                      autoComplete="tel"
                      value={form.phone}
                      onChange={(event) => updateField("phone", event.target.value)}
                      placeholder="03XX XXXXXXX"
                      className={inputClass}
                    />
                    <span className="mt-1 block text-xs font-normal text-gray-500">Used for courier delivery updates</span>
                  </label>

                  <label className={labelClass}>
                    Email Address (Optional)
                    <input
                      type="email"
                      maxLength={150}
                      autoComplete="email"
                      value={form.email}
                      onChange={(event) => updateField("email", event.target.value)}
                      placeholder="your@email.com (optional)"
                      className={inputClass}
                    />
                  </label>

                  <label className={labelClass + " sm:col-span-2"}>
                    Complete Street Address <span className="text-red-500">*</span>
                    <textarea
                      required
                      maxLength={300}
                      rows={2}
                      autoComplete="street-address"
                      value={form.address}
                      onChange={(event) => updateField("address", event.target.value)}
                      placeholder="House number, street, area and nearby landmark"
                      className={inputClass + " resize-none"}
                    />
                  </label>

                  <label className={labelClass}>
                    City <span className="text-red-500">*</span>
                    <input
                      required
                      maxLength={100}
                      autoComplete="address-level2"
                      value={form.city}
                      onChange={(event) => updateField("city", event.target.value)}
                      placeholder="Your city"
                      className={inputClass}
                    />
                  </label>

                  <label className={labelClass}>
                    Postal Code
                    <input
                      maxLength={20}
                      autoComplete="postal-code"
                      value={form.postalCode}
                      onChange={(event) => updateField("postalCode", event.target.value)}
                      placeholder="Postal code (optional)"
                      className={inputClass}
                    />
                  </label>

                  <label className={labelClass + " sm:col-span-2"}>
                    Order Notes / Delivery Instructions (Optional)
                    <textarea
                      maxLength={500}
                      rows={2}
                      value={form.notes}
                      onChange={(event) => updateField("notes", event.target.value)}
                      placeholder="Any delivery instructions? (optional)"
                      className={inputClass + " resize-none"}
                    />
                  </label>
                </div>
                {error && (
                  <p role="alert" className="mt-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                  </p>
                )}



              </form>
              <section className="rounded-lg border border-gray-200 bg-white px-5 py-5">
                <h2 className="text-lg font-bold uppercase tracking-wide text-[#071B3A]">2. Order Confirmation</h2>
                <p className="mt-3 text-[15px] leading-[1.8] text-gray-600">
                  Submit your order request. Our team will contact you on WhatsApp to confirm product availability and delivery charges. Advance bank transfer is required before dispatch. Cash on Delivery is not available.
                </p>
              </section>
            </div>

            <aside className="rounded-lg border border-gray-200 bg-white p-5 sm:p-5">
              <h2 className="border-b border-gray-100 pb-3 text-lg font-bold uppercase tracking-wide text-[#071B3A]">
                Order Review ({cartItems.length} {cartItems.length === 1 ? "item" : "items"})
              </h2>

              <div className="mt-5 space-y-4">
                {cartItems.map((item) => (
                  <div
                    key={`${item.productId}-${item.size}`}
                    className="flex gap-4 border-b border-gray-100 pb-5 last:border-0 last:pb-0"
                  >
                    <div className="h-10 w-10 flex-none overflow-hidden border border-gray-100 bg-white">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-gray-400">
                          No image
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="text-[15px] font-semibold text-[#071B3A]">
                        {item.name}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-[#A9823F]">
                        {item.name}{item.size ? ` - ${item.size}` : ""}
                      </p>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <p className="text-xs text-gray-500">
                          Qty: {item.quantity} pcs
                        </p>
                        <p className="whitespace-nowrap text-xs font-bold text-[#071B3A]">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
<div className="mt-5 space-y-2 border-t border-gray-200 pt-3">
                <div className="flex items-center justify-between gap-3 text-[15px]">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-semibold text-[#071B3A]">{formatPrice(subtotal)}</span>
                </div>

                <div className="flex items-center justify-between gap-3 text-[15px]">
                  <span className="text-gray-600">Delivery Charges</span>
                  <span className="text-right text-[15px] font-semibold text-[#A9823F]">
                    Confirmed After Order Submission
                  </span>
                </div>

                <p className="text-xs leading-4 text-gray-500">
                  Delivery fee is calculated based on parcel weight & destination city after order submission.
                </p>
              </div>

              <div className="mt-4 border-t border-gray-200 pt-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-[15px] font-semibold text-[#071B3A]">Total Payable</h3>
                    <p className="mt-1 text-xs text-gray-500">Excl. delivery charges</p>
                  </div>
                  <span className="text-base font-bold text-[#071B3A]">
                    {formatPrice(subtotal)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                form="checkout-form"
                disabled={loading || cartItems.length === 0}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-md bg-[#1D3D2D] px-4 py-3.5 text-[15px] font-bold uppercase tracking-wide text-white transition hover:bg-[#142F22] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Submitting Order..." : "Submit Order Request"}
              </button>

              <div className="mt-4 space-y-2.5 border-t border-gray-100 pt-4">
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <span className="text-[#A9823F]">✓</span>
                  Safe & Secure Order Processing
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <span className="text-[#A9823F]">✓</span>
                  Fast Courier Dispatch with Tracking
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <span className="text-[#A9823F]">✓</span>
                  <span>
                    Protected by 7-Day{" "}
                    <Link
                      href="https://premiumperfumestore.com/refund-policy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-[#071B3A] underline underline-offset-2 hover:text-[#A9823F]"
                    >
                      Refund & Exchange Policy
                    </Link>
                  </span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}














