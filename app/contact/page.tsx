import Link from "next/link";
import { MapPin, Phone, Mail } from "lucide-react";

export const metadata = {
  title: "Contact Us",
  description:
    "Contact The Modern Perfumes for fragrance inquiries, wholesale pricing and order assistance.",
};

const whatsapp = "https://wa.me/923361110247";

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-[1500px] px-5 pt-8 md:px-8">
        <nav className="mb-5 flex items-center gap-1.5 text-[11px] text-gray-500">
          <Link href="/" className="transition hover:text-[#D8A73B]">
            Home
          </Link>
          <span className="text-gray-400">/</span>
          <span className="font-medium text-[#071B3A]">Contact</span>
        </nav>
      </div>

      <section className="mb-2 bg-white px-6 pt-2 pb-4 text-center">
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#D8A73B]">
          Get in Touch
        </p>

        <h1 className="text-[30px] font-medium tracking-wide text-[#071B3A] md:text-[36px]">
          Contact Us
        </h1>

        <div className="mx-auto mt-3 h-px w-[90px] bg-gradient-to-r from-transparent via-[#D8A73B] to-transparent" />

        <p className="mx-auto mt-3 max-w-xl text-[14px] leading-6 text-gray-500">
          Whether you have a question about a fragrance, need wholesale pricing,
          or want to track an order, we're here to assist you.
        </p>
      </section>

      <section className="mx-auto max-w-[1200px] px-5 pb-16 pt-[40px] sm:px-6 sm:pb-20">
        <div className="grid items-start gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">

          <div>
            <h2 className="border-b border-[#E5E5E5] pb-3 text-[24px] font-normal text-[#202020]">
              Contact Information
            </h2>

            <div className="mt-6 space-y-6">

              <div className="flex items-start gap-3">
                <div className="mt-0.5 shrink-0 text-[#B58A2C]">
                  <MapPin size={19} strokeWidth={1.7} />
                </div>
                <div>
                  <h3 className="text-[16px] font-semibold text-[#202020]">
                    Visit Our Store
                  </h3>
                  <p className="mt-1.5 max-w-md text-[15px] leading-[1.8] text-[#555555]">
                    Shop # 5, Ground Floor, Muhammadi Plaza, Service Road, Transformer Chowk, Sadiqabad, Rawalpindi
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="mt-0.5 shrink-0 text-[#25D366]">
                  <svg viewBox="0 0 24 24" className="h-[19px] w-[19px]" fill="currentColor" aria-label="WhatsApp">
                    <path d="M12.04 2a9.93 9.93 0 0 0-8.52 15.04L2.2 21.8l4.88-1.28A9.95 9.95 0 1 0 12.04 2Zm0 18.1a8.1 8.1 0 0 1-4.13-1.13l-.3-.18-2.9.76.78-2.82-.2-.31A8.12 8.12 0 1 1 12.04 20.1Zm4.45-6.08c-.24-.12-1.43-.7-1.65-.78-.22-.08-.38-.12-.54.12-.16.24-.62.78-.76.94-.14.16-.28.18-.52.06-.24-.12-1.02-.38-1.95-1.2-.72-.64-1.2-1.43-1.34-1.67-.14-.24-.02-.37.1-.49.1-.1.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.2-.46-.4-.4-.54-.4h-.46c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.69 2.58 4.1 3.62.58.25 1.03.4 1.38.5.58.18 1.1.15 1.51.09.46-.07 1.43-.58 1.63-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28Z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-[16px] font-semibold text-[#202020]">
                    WhatsApp (Fastest Response)
                  </h3>
                  <p className="mt-1.5 text-[15px] leading-[1.8] text-[#555555]">
                    For orders, recommendations, and wholesale inquiries.
                  </p>
                  <a href={whatsapp} target="_blank" rel="noopener noreferrer"
                    className="mt-1.5 inline-block text-[15px] font-semibold text-[#9B741F] hover:text-[#071B3A]">
                    +92 336 1110247
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="mt-0.5 shrink-0 text-[#B58A2C]">
                  <Phone size={19} strokeWidth={1.7} />
                </div>
                <div>
                  <h3 className="text-[16px] font-semibold text-[#202020]">
                    Call Us
                  </h3>
                  <a href="tel:+923361110247"
                    className="mt-1.5 inline-block text-[14px] text-[#555555] hover:text-[#9B741F]">
                    +92 336 1110247
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="mt-0.5 shrink-0 text-[#B58A2C]">
                  <Mail size={19} strokeWidth={1.7} />
                </div>
                <div>
                  <h3 className="text-[16px] font-semibold text-[#202020]">
                    Email
                  </h3>
                  <a href="mailto:themodernperfumes@gmail.com"
                    className="mt-1.5 inline-block break-all text-[14px] text-[#555555] hover:text-[#9B741F]">
                    themodernperfumes@gmail.com
                  </a>
                </div>
              </div>

            </div>
          </div>

          <div className="flex min-h-[306px] flex-col border border-[#DDDDDD] bg-white p-7 sm:p-8">
            <h2 className="border-b border-[#E5E5E5] pb-3 text-[24px] font-normal text-[#202020]">
              Store Hours
            </h2>

            <div className="flex flex-1 items-center justify-between gap-3 border-b border-[#E5E5E5] py-2">
              <span className="text-[14px] text-[#555555]">Timing</span>
              <span className="text-[14px] font-semibold text-[#202020]">
                Mon-Sat | 9:00 AM - 6:00 PM
              </span>
            </div>

            <p className="mt-4 mb-4 text-left text-[12px] text-[#999999]">
              Note: WhatsApp support is available 7 days a week.
            </p>

            <a
              href={`${whatsapp}?text=${encodeURIComponent("Assalam-o-Alaikum! I would like to contact The Modern Perfumes.")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-0 flex w-full items-center justify-center gap-2 rounded-md bg-[#25D366] px-4 py-3 text-[11px] font-bold uppercase text-white transition hover:bg-[#20BD5A]"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-label="WhatsApp">
                <path d="M12.04 2a9.93 9.93 0 0 0-8.52 15.04L2.2 21.8l4.88-1.28A9.95 9.95 0 1 0 12.04 2Zm0 18.1a8.1 8.1 0 0 1-4.13-1.13l-.3-.18-2.9.76.78-2.82-.2-.31A8.12 8.12 0 1 1 12.04 20.1Zm4.45-6.08c-.24-.12-1.43-.7-1.65-.78-.22-.08-.38-.12-.54.12-.16.24-.62.78-.76.94-.14.16-.28.18-.52.06-.24-.12-1.02-.38-1.95-1.2-.72-.64-1.2-1.43-1.34-1.67-.14-.24-.02-.37.1-.49.1-.1.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.2-.46-.4-.4-.54-.4h-.46c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.69 2.58 4.1 3.62.58.25 1.03.4 1.38.5.58.18 1.1.15 1.51.09.46-.07 1.43-.58 1.63-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28Z" />
              </svg>
              Message on WhatsApp
            </a>
          </div>

        </div>
      </section>
    </main>
  );
}
