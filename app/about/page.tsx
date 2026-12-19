import Link from "next/link";

export const metadata = {
  title: "About Us | The Modern Perfumes",
  description:
    "Discover The Modern Perfumes, a fragrance destination in Sadiqabad, Rawalpindi, offering French Designer Impressions and Oriental Perfume Oils.",
};

const highlights = [
  {
    value: "2000+",
    label: "Fragrance Options",
  },
  {
    value: "9+",
    label: "Available Oil Sizes",
  },
  {
    value: "Nationwide",
    label: "Fast Delivery",
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-[1200px] px-5 pt-px pb-8 md:px-8">
        

        <header className="relative left-1/2 mb-0 w-screen -translate-x-1/2 bg-[#071B3A] px-5 py-16 text-center md:py-20">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#D8A73B]">
            Our Heritage
          </p>
          <h1 className="text-[29px] font-medium tracking-wide text-white md:text-[38px]">
            About Us
          </h1>

          <div className="mx-auto mt-5 h-px w-[90px] bg-gradient-to-r from-transparent via-[#D8A73B] to-transparent" />
        </header>

        <nav className="mt-5 mb-10 flex items-center gap-1.5 text-[11px] text-gray-500">
          <Link href="/" className="transition hover:text-[#D8A73B]">
            Home
          </Link>
          <span>/</span>
          <span className="font-medium text-[#071B3A]">About Us</span>
        </nav>

        <div className="mx-auto max-w-4xl space-y-10 [&>p+section]:mt-[50px]">
          <p className="mb-[10px] text-[17px] font-bold leading-6 text-[#071B3A] md:text-[17px] text-center">
            Discover a fragrance destination built around distinctive scents,
            carefully selected collections and a personal approach to finding
            the fragrance that feels right for you.
          </p>
          <section>
            <h2 className="text-xl font-semibold text-[#071B3A] md:text-2xl">
              Our Location: Sadiqabad, Rawalpindi
            </h2>
            <p className="mt-3 text-[13px] leading-7 text-gray-600">
              The Modern Perfumes is based at Muhammadi Plaza, Transformer
              Chowk, Sadiqabad, Rawalpindi. We welcome fragrance enthusiasts
              looking to explore different scent profiles, perfume oils and
              designer-inspired fragrance options. Our online collection also
              makes it convenient to browse products and submit order enquiries.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#071B3A] md:text-2xl">
              Our Commitment to Quality
            </h2>
            <p className="mt-3 text-[13px] leading-7 text-gray-600">
              Choosing a fragrance is a personal experience. We aim to make
              that experience easier by presenting product information,
              available sizes and fragrance details to help customers make
              informed choices. If you have questions about a particular
              product, our team is available to assist before you order.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#071B3A] md:text-2xl">
              Explore Our Collection
            </h2>
            <p className="mt-3 text-[13px] leading-7 text-gray-600">
              Our collection brings together French Designer Impressions and
              Oriental Perfume Oils. From fresh and elegant scent profiles to
              rich, warm and traditional compositions, there are different
              fragrance styles to explore. Browse the collection to discover
              available products, sizes and details.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#071B3A] md:text-2xl">
              A Personal Fragrance Experience
            </h2>
            <p className="mt-3 text-[13px] leading-7 text-gray-600">
              Whether you are exploring a new scent or looking for a fragrance
              you already love, our team can help with product enquiries and
              order assistance. We want every customer to have clear
              information before making a purchase.
            </p>
          </section>

          <div className="grid grid-cols-1 gap-4 border-y border-gray-200 py-7 sm:grid-cols-3">
            {highlights.map((item) => (
              <div key={item.label} className="py-3 text-center">
                <p className="text-xl font-semibold tracking-wide text-[#D8A73B] md:text-2xl">
                  {item.value}
                </p>
                <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#071B3A]">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}























