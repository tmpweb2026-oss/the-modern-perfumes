import Link from "next/link";

export const metadata = {
  title: "Delivery Information | The Modern Perfumes",
  description:
    "Learn about nationwide delivery, shipping charges, payment methods and order tracking at The Modern Perfumes.",
};

export default function DeliveryInformationPage() {
  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-[1200px] px-5 py-8 md:px-8 md:py-10">
        <nav className="mb-10 flex items-center gap-1.5 text-[11px] text-gray-500">
          <Link href="/" className="transition hover:text-[#D8A73B]">
            Home
          </Link>
          <span>/</span>
          <span className="font-medium text-[#071B3A]">
            Delivery Information
          </span>
        </nav>

        <header className="mb-12 text-center">
          <h1 className="text-[28px] font-medium tracking-wide text-[#071B3A] sm:text-[34px] md:text-[38px]">
            Delivery Information
          </h1>
          <div className="mx-auto mt-5 h-px w-[90px] bg-gradient-to-r from-transparent via-[#D8A73B] to-transparent" />
        </header>

        <article className="mx-auto max-w-3xl">
          <section className="rounded-xl bg-[#F5F5F5] px-6 py-7 sm:px-8 sm:py-8">
            <h2 className="text-[18px] font-semibold text-[#071B3A] sm:text-[20px]">
              Nationwide Delivery
            </h2>
            <p className="mt-3 text-[13px] leading-5 text-gray-600 sm:text-[14px]">
              The Modern Perfumes delivers to major cities and towns across
              Pakistan through trusted courier partners, such as TCS, Leopard
              and Trax.
            </p>

            <ul className="mt-4 list-disc space-y-2 pl-5 text-[13px] leading-5 text-gray-600 sm:text-[14px]">
              <li>
                <span className="font-semibold text-[#071B3A]">Rawalpindi:</span>{" "}
                1–2 business days.
              </li>
              <li>
                <span className="font-semibold text-[#071B3A]">
                  Major Cities (Lahore, Islamabad, Karachi, etc.):
                </span>{" "}
                2–4 business days.
              </li>
              <li>
                <span className="font-semibold text-[#071B3A]">
                  Remote Areas:
                </span>{" "}
                4–6 business days.
              </li>
            </ul>
          </section>

          <section className="mt-9">
            <h2 className="text-[18px] font-semibold text-[#071B3A] sm:text-[20px]">
              Shipping &amp; Delivery Charges
            </h2>
            <p className="mt-3 text-[13px] leading-5 text-gray-600 sm:text-[14px]">
              Because we supply both individual bottles and bulk wholesale
              quantities, ranging from small tola vials to large perfume oil
              containers, delivery charges are calculated at actual courier
              rates based on the total parcel weight and your destination city.
            </p>
            <p className="mt-3 text-[13px] leading-5 text-gray-600 sm:text-[14px]">
              Once you submit your order request, our team will calculate the
              exact courier fee and confirm the complete payable total with
              you directly via WhatsApp before dispatch.
            </p>
          </section>

          <section className="mt-8">
            <h2 className="text-[18px] font-semibold text-[#071B3A] sm:text-[20px]">
              Payment Methods
            </h2>
            <p className="mt-3 text-[13px] leading-5 text-gray-600 sm:text-[14px]">
              We accept direct bank transfers as advance payment. After we
              confirm product availability with you, please transfer the full
              order amount and share your payment receipt on WhatsApp. We
              verify the advance payment before dispatching your order.
            </p>
          </section>

          <section className="mt-8">
            <h2 className="text-[18px] font-semibold text-[#071B3A] sm:text-[20px]">
              Order Tracking
            </h2>
            <p className="mt-3 text-[13px] leading-5 text-gray-600 sm:text-[14px]">
              Once your order is confirmed and dispatched from our shop in
              Sadiqabad, Rawalpindi, we will provide you with a tracking
              number so you can monitor your delivery online through our{" "}
              <Link
                href="/track-order"
                className="font-semibold text-[#D8A73B]"
              >
                Track Order page
              </Link>
              .
            </p>
          </section>

          <section className="mt-10 rounded-xl bg-[#F5F5F5] px-6 py-7 text-center sm:px-8 sm:py-8">
            <h2 className="text-[18px] font-semibold text-[#071B3A] sm:text-[20px]">
              Have Questions About Delivery?
            </h2>
            <p className="mt-3 text-[13px] leading-5 text-gray-600 sm:text-[14px]">
              Our team is ready to assist you. Contact us directly for any
              specific delivery requests.
            </p>

            <div className="mt-6">
              <Link
                href="https://wa.me/923361110247"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-md bg-[#071B3A] px-7 py-3 text-[12px] font-semibold tracking-wide text-white transition hover:bg-[#102c50]"
              >
                Message us on WhatsApp
              </Link>
            </div>
          </section>
        </article>
      </div>
    </main>
  );
}




