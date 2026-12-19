import Link from "next/link";
import { CalendarCheck2, ShieldCheck, Store, RefreshCw } from "lucide-react";

export const metadata = {
  title: "Refund & Exchange Policy | The Modern Perfumes",
  description:
    "Read our 7-day exchange policy, transit damage guarantee and refund process at The Modern Perfumes.",
};

export default function RefundPolicyPage() {
  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-[1200px] px-5 py-8 md:px-8 md:py-10">
        <nav className="mb-10 flex items-center gap-1.5 text-[11px] text-gray-500">
          <Link href="/" className="transition hover:text-[#D8A73B]">
            Home
          </Link>
          <span>/</span>
          <span className="font-medium text-[#071B3A]">
            Refund &amp; Exchange Policy
          </span>
        </nav>

        <header className="mb-10 text-center">
          <p className="mb-3 inline-flex items-center gap-1 rounded-full border border-[#D8A73B] bg-[#FFFBEB] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[2px] text-[#A9823F]">
            <RefreshCw className="h-2.5 w-2.5 shrink-0 text-[#A9823F]" />
            Customer Protection &amp; Guarantees
          </p>
          <h1 className="text-[23px] whitespace-nowrap font-medium tracking-wide text-[#071B3A] sm:text-[34px] md:text-[38px]">
            Refund &amp; Exchange Policy
          </h1>
          
          <p className="mx-auto mt-2 max-w-2xl text-[13px] leading-6 text-gray-400 sm:text-[14px]">
            We want you to feel confident when shopping with The Modern
            Perfumes. Please review our exchange terms and delivery protection
            guidelines.
          </p>
          <div className="mx-auto mt-5 h-px w-[90px] bg-gradient-to-r from-transparent via-[#D8A73B] to-transparent" />
        </header>

        <article className="mx-auto max-w-3xl">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
  <section className="rounded-none border border-gray-200 bg-white px-4 py-5 shadow-sm">
    <div className="flex items-start gap-3 text-left">
      <CalendarCheck2 className="mt-0.5 h-6 w-6 shrink-0 text-[#A9823F]" />
      <div>
        <h2 className="text-[14px] font-semibold text-[#071B3A]">7-Day Exchange</h2>
        <p className="mt-1.5 text-[12px] leading-[18px] text-gray-600">
          Exchange sealed bottles within 7 days of delivery.
        </p>
      </div>
    </div>
  </section>

  <section className="rounded-none border border-gray-200 bg-white px-4 py-5 shadow-sm">
    <div className="flex items-start gap-3 text-left">
      <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-[#A9823F]" />
      <div>
        <h2 className="text-[14px] font-semibold text-[#071B3A]">Zero-Leak Guarantee</h2>
        <p className="mt-1.5 text-[12px] leading-[18px] text-gray-600">
          Free replacement for verified courier damage or leaks.
        </p>
      </div>
    </div>
  </section>

  <section className="rounded-none border border-gray-200 bg-white px-4 py-5 shadow-sm">
    <div className="flex items-start gap-3 text-left">
      <Store className="mt-0.5 h-6 w-6 shrink-0 text-[#A9823F]" />
      <div>
        <h2 className="text-[14px] font-semibold text-[#071B3A]">In-Store Swaps</h2>
        <p className="mt-1.5 text-[12px] leading-[18px] text-gray-600">
          Visit our Rawalpindi store for inspection and exchanges.
        </p>
      </div>
    </div>
  </section>
</div>

                              <section className="mx-auto mt-9 w-full rounded-none border border-gray-200 bg-white px-6 py-8 shadow-md sm:px-9 sm:py-10">
            <div className="space-y-7 text-[20px] font-normal leading-8 text-[#071B3A]">
              <p className="text-[15px] leading-6 text-gray-600">
                At The Modern Perfumes, we take pride in delivering authentic,
                luxury French and Arabian perfume oils, pure attars, and
                premium bottles. Every product is individually inspected and
                safely packed in protective bubble wrap before courier dispatch.
              </p>
              <div className="h-px w-full bg-gray-200" />

                            <p className="relative pl-4 before:absolute before:left-0 before:top-1/2 before:h-[20px] before:w-px before:-translate-y-1/2 before:bg-[#A9823F] before:content-['']">
                We offer a 7-day exchange window from the date your package is
                marked delivered by the courier service. Fragrance bottles,
                attar vials, caps, and boxes must be completely unused and in
                their original packaging with factory seals intact. To
                initiate an exchange, provide your order number or receipt to
                our WhatsApp support team.
              </p>
              <div className="h-px w-full bg-gray-200" />

              <p className="relative pl-4 before:absolute before:left-0 before:top-1/2 before:h-[20px] before:w-px before:-translate-y-1/2 before:bg-[#A9823F] before:content-['']">
                Glass flacons and pure fragrance oils are delicate. If your
                parcel arrives damaged or leaking, take a clear photo or video
                while unboxing your package and contact our WhatsApp support
                at +92 336 1110247 within 24 hours of delivery. After reviewing
                the evidence, we will arrange a complimentary replacement at
                no extra courier charge, or discuss a refund if the item is
                out of stock.
              </p>
              <div className="h-px w-full bg-gray-200" />

              <p className="relative pl-4 before:absolute before:left-0 before:top-1/2 before:h-[20px] before:w-px before:-translate-y-1/2 before:bg-[#A9823F] before:content-['']">
                Due to hygiene, product quality, and fragrance preservation,
                sprayed, opened, or sampled perfume products cannot be
                exchanged once the seal is broken or the product has been
                used. Custom-decanted attar blends and specially prepared
                gift sets are not eligible for standard exchange unless
                damaged during courier transit.
              </p>
              <div className="h-px w-full bg-gray-200" />

              <p className="relative pl-4 before:absolute before:left-0 before:top-1/2 before:h-[20px] before:w-px before:-translate-y-1/2 before:bg-[#A9823F] before:content-['']">
                Customers can visit our physical store for in-person product
                inspection and exchange assistance. Please contact our team
                before visiting. Address: Shop #5, Ground Floor, Muhammadi
                Plaza, Service Road, Transformer Chowk, Sadiqabad, Rawalpindi,
                Pakistan. Approved refunds are generally processed within
                2–3 business days through direct bank transfer, JazzCash, or
                Easypaisa mobile wallets.
              </p>
              <div className="h-px w-full bg-gray-200" />
<p className="text-[14px] leading-6 text-[#071B3A]">
                Need assistance or have a question about your order? Chat with
                our team directly on WhatsApp at +92 336 1110247.
              </p>
            </div>
          </section>
<section className="mt-6 rounded-none bg-[#080808] px-5 py-5 text-left sm:px-7 sm:py-6">
  <p className="text-[10px] font-semibold uppercase tracking-[1.5px] text-[#D8A73B]">
    Instant Concierge Support
  </p>
  <h2 className="mt-2 text-[18px] font-normal text-white sm:text-[21px]">
    Need to exchange a bottle or report courier damage?
  </h2>
  <p className="mt-2 max-w-2xl text-[13px] leading-5 text-gray-400 sm:text-[14px]">
    Send your order number and unboxing photo directly to our
    WhatsApp support team. We will review your request and assist
    you during business hours.
  </p>

  <div className="mt-4 flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
    <Link
      href="https://wa.me/923361110247?text=Assalam-o-Alaikum!%20I%20have%20a%20question%20regarding%20an%20exchange%20or%20refund%20for%20my%20order."
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex w-full items-center justify-center rounded-md bg-[#25D366] px-5 py-2.5 text-[12px] font-semibold tracking-wide text-white transition hover:bg-[#20BA5A] sm:w-auto"
    >
      Chat on WhatsApp
    </Link>
    <Link
      href="/contact"
      className="inline-flex w-full items-center justify-center rounded-md border border-[#D8A73B] px-5 py-2.5 text-[12px] font-semibold tracking-wide text-[#D8A73B] transition hover:bg-[#D8A73B] hover:text-[#080808] sm:w-auto"
    >
      Store Location
    </Link>
  </div>
</section>
        </article>
      </div>
    </main>
  );
}








































