import Link from "next/link";

export const metadata = {
  title: "Authenticity Guarantee | The Modern Perfumes",
  description:
    "Learn about our fragrance sourcing, product transparency and quality standards at The Modern Perfumes.",
};

export default function AuthenticityQualityPage() {
  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-[1200px] px-5 py-8 md:px-8 md:py-10">
        <nav className="mb-10 flex items-center gap-1.5 text-[11px] text-gray-500">
          <Link href="/" className="transition hover:text-[#D8A73B]">
            Home
          </Link>
          <span>/</span>
          <span className="font-medium text-[#071B3A]">
            Authenticity Guarantee
          </span>
        </nav>

        <header className="mb-12 text-center">
          <h1 className="text-[28px] font-medium tracking-wide text-[#071B3A] sm:text-[34px] md:text-[38px]">
            Our Authenticity Guarantee
          </h1>
          <div className="mx-auto mt-5 h-px w-[90px] bg-gradient-to-r from-transparent via-[#D8A73B] to-transparent" />
        </header>

        <article className="mx-auto max-w-3xl">
          <p className="text-center text-[15px] font-medium leading-6 text-[#071B3A] sm:text-[16px]">
            At The Modern Perfumes, we value supplier transparency and clear
            product information to help you make informed choices.
          </p>

          <div className="mt-9 grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-10">
            <section>
              <h2 className="text-[18px] font-semibold text-[#071B3A] sm:text-[20px]">
                Direct Sourcing
              </h2>
              <p className="mt-3 text-[13px] leading-5 text-gray-600 sm:text-[14px]">
                We identify the supplier shown on each product page and source
                fragrance oils through established perfume trade channels.
                Product names containing TYPE or referencing a designer scent
                describe an impression or inspired-by composition; they are not
                claims that the item is an original designer bottle.
              </p>
            </section>

            <section>
              <h2 className="text-[18px] font-semibold text-[#071B3A] sm:text-[20px]">
                No Dilution Policy
              </h2>
              <p className="mt-3 text-[13px] leading-5 text-gray-600 sm:text-[14px]">
                Concentration, carrier materials and performance can vary by
                supplier and product. We do not promise a fixed longevity
                figure. Contact us about the exact item, review its product
                information and pack details, and test the fragrance on skin
                where possible before buying.
              </p>
            </section>
          </div>

          <section className="mt-10 rounded-xl bg-[#F5F5F5] px-6 py-7 text-center sm:px-8 sm:py-8">
            <h2 className="text-[18px] font-semibold text-[#071B3A] sm:text-[20px]">
              Shop with Confidence
            </h2>
            <p className="mt-3 text-[13px] leading-5 text-gray-600 sm:text-[14px]">
              When you purchase from The Modern Perfumes, online or from our
              physical store in Sadiqabad, Rawalpindi, you can ask our team
              about the supplier, product code, pack information and whether
              a fragrance is an impression before placing your order.
            </p>

            <div className="mt-6">
              <Link
                href="/products"
                className="inline-flex items-center justify-center rounded-md bg-[#071B3A] px-7 py-3 text-[12px] font-semibold tracking-wide text-white transition hover:bg-[#102c50]"
              >
                Explore Our Collection
              </Link>
            </div>
          </section>
        </article>
      </div>
    </main>
  );
}












