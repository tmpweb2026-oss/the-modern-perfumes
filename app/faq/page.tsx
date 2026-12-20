import Link from "next/link";

export const metadata = {
  title: "Frequently Asked Questions | The Modern Perfumes",
  description:
    "Frequently asked questions about The Modern Perfumes.",
};

const faqs = [
  {
    question: "Are your perfumes original and authentic?",
    answer:
      "We offer premium designer-inspired fragrances and oriental perfume oils. These are fragrance impressions and oils, not original branded perfume bottles. Our focus is on offering quality fragrances at accessible prices.",
  },
  {
    question:
      "What is the difference between your perfume oil and an alcohol spray?",
    answer:
      "Perfume oils are concentrated fragrance blends with an oil base and are generally applied in small amounts. Alcohol sprays use an alcohol-based formula and are applied as a mist. Both offer different application experiences.",
  },
  {
    question: "How do I pay for an order?",
    answer:
      "After you submit your order, our team contacts you on WhatsApp to confirm product availability and share bank transfer details. Full payment is required in advance after order confirmation.",
  },
  {
    question: "How long does delivery take?",
    answer:
      "Delivery time depends on your destination and order arrangements. Our team will confirm the estimated delivery time with you during order confirmation.",
  },
  {
    question: "Can I test the fragrances before buying?",
    answer:
      "You can contact our team to ask about fragrance testing options and availability at our store before visiting.",
  },
  {
    question: "Do your perfume oils stain clothes?",
    answer:
      "Perfume oils can leave marks on some fabrics, especially delicate or light-coloured materials. We recommend applying a small amount to your skin and allowing it to settle before wearing clothes.",
  },
  {
    question: "Do you offer wholesale pricing?",
    answer:
      "For wholesale enquiries, please contact our team with the fragrances and quantities you are interested in. We can guide you about availability and applicable pricing.",
  },
  {
    question: "What is your refund and exchange policy?",
    answer:
      "Please contact our team before placing an order if you have questions about returns or exchanges. Our team will explain the applicable policy and assist you with your enquiry.",
  },
];

export default function FAQPage() {
  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-[1200px] px-5 py-8 md:px-8 md:py-10">
        <nav className="mb-10 flex items-center gap-1.5 text-[11px] text-gray-500">
          <Link href="/" className="transition hover:text-[#D8A73B]">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#071B3A]">FAQ</span>
        </nav>

        <header className="mb-10 text-center">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D8A73B]">
            Support
          </p>
          <h1 className="text-[28px] font-medium tracking-wide text-[#071B3A] sm:text-[34px] md:text-[38px]">
            Frequently Asked Questions
          </h1>
          <div className="mx-auto mt-5 h-px w-[90px] bg-gradient-to-r from-transparent via-[#D8A73B] to-transparent" />
        </header>

        <section className="mx-auto max-w-3xl">
          <div className="space-y-4">
            {faqs.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-lg border border-gray-200 bg-white px-5 transition-colors open:border-[#D8A73B]/60"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 [&::-webkit-details-marker]:hidden">
                  <h2 className="text-[13.5px] font-semibold leading-6 text-[#071B3A] sm:text-[14px]">
                    {faq.question}
                  </h2>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-gray-200 text-[#071B3A] transition-transform duration-200 group-open:rotate-180">
                    <svg
                      viewBox="0 0 20 20"
                      fill="none"
                      className="h-3.5 w-3.5"
                      aria-hidden="true"
                    >
                      <path
                        d="M5 7.5L10 12.5L15 7.5"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </summary>

                <div className="border-t border-gray-100 pb-5 pt-3">
                  <p className="text-[13px] leading-6 text-gray-600">
                    {faq.answer}
                  </p>
                </div>
              </details>
            ))}
          </div>

          <div className="mt-10 border-t border-gray-200 pt-7 text-center">
            <h2 className="text-[13px] font-normal text-gray-600">
              Still have questions? We&apos;re here to help.
            </h2>
            <a
              href="https://wa.me/923361110247"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block text-[14px] font-bold text-[#D8A73B] transition hover:underline"
            >
              Message us on WhatsApp →
            </a>
          </div>
        </section>
      </div>
    </main>
  );
}


