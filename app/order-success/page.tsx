import Link from "next/link";
import { Suspense } from "react";

export const metadata = {
  title: "Order Confirmed | The Modern Perfumes",
  description: "Your order has been received by The Modern Perfumes.",
};

async function OrderSuccessContent({
  searchParams,
}: {
  searchParams: Promise<{ orderNumber?: string }>;
}) {
  const params = await searchParams;
  const orderNumber =
    typeof params.orderNumber === "string" &&
    /^TMP-[0-9]+-[0-9]{4}$/.test(params.orderNumber)
      ? params.orderNumber
      : "";

  return (
    <main className="flex min-h-[65vh] items-center justify-center bg-[#F7F8FA] px-4 py-14">
      <section className="w-full max-w-xl rounded-xl border border-gray-200 bg-white px-6 py-12 text-center shadow-sm sm:px-10">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#D8A73B]/10 text-[#A9823F]">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-10 w-10">
            <path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4 4L19 6" />
          </svg>
        </div>

        <p className="mt-7 text-xs font-semibold uppercase tracking-[0.22em] text-[#B38A2E]">
          The Modern Perfumes
        </p>

        <h1 className="mt-3 text-3xl font-semibold text-[#071B3A]">
          {orderNumber ? "Thank You for Your Order!" : "Order Confirmation"}
        </h1>

        <p className="mt-3 text-sm leading-6 text-gray-500">
          {orderNumber
            ? "Your order request has been received successfully. Our team will contact you on WhatsApp to confirm product availability and delivery charges. After confirmation, advance bank transfer is required before dispatch. Advance Bank Transfer is not available."
            : "We could not find a valid order number in this link. If you have placed an order, please contact our team."}
        </p>

        {orderNumber && (
          <div className="mt-7 rounded-lg border border-[#D8A73B]/30 bg-[#D8A73B]/5 p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
              Your Order Number
            </p>
            <p className="mt-2 break-all text-xl font-bold tracking-wide text-[#071B3A]">
              {orderNumber}
            </p>
          </div>
        )}

        <div className="mt-7 space-y-3 rounded-lg bg-[#F7F8FA] p-5 text-left">

          <div className="flex justify-between gap-4 text-sm">
            <span className="text-gray-500">Order Status</span>
            <span className="font-medium text-[#A9823F]">Pending Confirmation</span>
          </div>
          <div className="border-t border-gray-200 pt-3 text-xs leading-5 text-gray-500">
            Our team will contact you on WhatsApp regarding your order. Advance bank transfer is required before dispatch. Cash on Delivery is not available.
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/products"
            className="rounded-md bg-[#071B3A] px-7 py-3 text-sm font-medium text-white transition hover:bg-[#102C50]"
          >
            Continue Shopping
          </Link>
          <Link
            href="/"
            className="rounded-md border border-gray-200 px-7 py-3 text-sm font-medium text-[#071B3A] transition hover:bg-gray-50"
          >
            Back to Home
          </Link>
        </div>
      </section>
    </main>
  );
}

export default function OrderSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ orderNumber?: string }>;
}) {
  return (
    <Suspense fallback={<main className="flex min-h-[65vh] items-center justify-center bg-[#F7F8FA] px-4">Loading order confirmation...</main>}>
      <OrderSuccessContent searchParams={searchParams} />
    </Suspense>
  );
}