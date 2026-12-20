import Link from "next/link";
import { MapPin, Clock, ExternalLink } from "lucide-react";

export const metadata = {
  title: "Visit Our Store",
  description:
    "Visit The Modern Perfumes in Rawalpindi and explore our fragrance collection in person.",
};

const address =
  "Shop # 5, Ground Floor, Muhammadi Plaza, Service Road, Transformer Chowk, Sadiqabad, Rawalpindi";

const mapsUrl =
  "https://www.google.com/maps/place/The+Modern+Perfumes+(SMC-Private)+Limited./@33.6337904,73.0849105,17z/data=!4m6!3m5!1s0x38dff31891568c31:0xa49bee850b20c1c1!8m2!3d33.6340653!4d73.0872828!16s%2Fg%2F11n061595j?entry=ttu&g_ep=EgoyMDI2MTEyMy4wIKXMDSoASAFQAw%3D%3D";

const whatsapp = "https://wa.me/923361110247";

export default function StorePage() {
  return (
    <main className="min-h-screen bg-white pt-px">

      {/* Hero */}
      <section className="flex min-h-[245px] flex-col items-center justify-center bg-[#071B3A] px-5 text-center">
        <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#D8A73B]">
          THE MODERN PERFUMES
        </p>
        <h1 className="text-[32px] font-medium tracking-wide text-white md:text-[38px]">
          Visit Our Store
        </h1>
        <div className="mt-4 h-px w-[85px] bg-gradient-to-r from-transparent via-[#D8A73B] to-transparent" />
      </section>

{/* Breadcrumb */}
      <div className="mx-auto max-w-[1500px] mt-[10px] px-5 pb-0 pt-[5px] md:px-8">
        <nav className="flex items-center gap-1.5 text-[11px] text-gray-500">
          <Link href="/" className="transition hover:text-[#B58A2C]">
            Home
          </Link>
          <span className="text-gray-400">/</span>
          <span className="font-medium text-[#071B3A]">Our Store</span>
        </nav>
      </div>

      {/* Store Information */}
      <section className="mx-auto max-w-[1200px] px-5 pb-14 pt-14 sm:px-6 sm:pb-16">
        <div className="grid items-start gap-9 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          {/* Left Column */}
          <div>
            <h2 className="text-[21px] font-medium text-[#071B3A]">
              Experience the Scents in Person
            </h2>

            <p className="mt-3 text-[14px] leading-[1.85] text-[#555555]">
              Finding your signature scent is a deeply personal journey.
              While we do our best to help you discover the right fragrance,
              nothing compares to experiencing it in person. Visit our store
              to explore our collection and find a fragrance that feels
              uniquely yours.
            </p>

            {/* Location Card */}
            <div className="mt-8 border border-[#E3E3E3] bg-white p-6 shadow-sm sm:p-7">
              <div className="flex items-center gap-2">
                <MapPin size={19} className="text-[#B58A2C]" />
                <h3 className="text-[18px] font-medium text-[#071B3A]">
                  Location
                </h3>
              </div>

              <div className="mt-5">
                <p className="text-[14px] font-semibold text-[#333333]">
                  The Modern Perfumes
                </p>
                <p className="mt-1 text-[14px] leading-[1.8] text-[#555555]">
                  {address}
                </p>
              </div>

              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-md border border-[#071B3A] px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-[#071B3A] transition hover:bg-[#071B3A] hover:text-white"
              >
                <MapPin size={15} />
                Open in Google Maps
                <ExternalLink size={13} />
              </a>
            </div>

            {/* Opening Hours */}
            <div className="mt-8">
              <div className="flex items-center gap-2">
                <Clock size={17} className="text-[#B58A2C]" />
                <h3 className="text-[18px] font-medium text-[#071B3A]">
                  Opening Hours
                </h3>
              </div>

              <div className="mt-4 flex items-center justify-between gap-4 border-b border-[#E5E5E5] pb-3">
                <span className="text-[13px] text-[#555555]">Timing</span>
                <span className="text-[14px] font-semibold text-[#071B3A]">
                  Mon-Sat | 9:00 AM - 6:00 PM
                </span>
              </div>
            </div>
          </div>

          {/* Right Column - Google Map */}
          <div className="h-[360px] overflow-hidden border border-[#E3E3E3] bg-[#F5F5F5] sm:h-[430px] lg:h-[470px]">
            <iframe
              title="The Modern Perfumes Store Location"
              src="https://maps.google.com/maps?q=The%20Modern%20Perfumes%20(SMC-Private)%20Limited.,33.6340653,73.0872828&z=17&output=embed"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </main>
  );
}
