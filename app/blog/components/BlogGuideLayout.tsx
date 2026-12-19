import Link from "next/link";

type BlogGuideLayoutProps = {
  category: string;
  title: string;
  subtitle: string;
  readTime: string;
  intro: string;
  sections: {
    heading: string;
    paragraphs: string[];
  }[];
  conclusion: string;
};

export default function BlogGuideLayout({
  category,
  title,
  subtitle,
  readTime,
  intro,
  sections,
  conclusion,
}: BlogGuideLayoutProps) {
  return (
    <main className="min-h-screen bg-white text-[#071B3A]">
      <div className="mx-auto max-w-[1200px] px-5 pt-4 md:px-8">
        <nav className="flex flex-wrap items-center gap-2 text-[11px] text-gray-500">
          <Link href="/" className="transition hover:text-[#B58A2C]">Home</Link>
          <span>/</span>
          <Link href="/blog" className="transition hover:text-[#B58A2C]">Blog</Link>
          <span>/</span>
          <span className="text-[#071B3A]">{title}</span>
        </nav>
      </div>

      <article className="mx-auto max-w-[780px] px-5 pb-16 pt-12 sm:px-7 md:pt-16">
        <header className="mb-10 text-center">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#B58A2C]">
            {category}
          </p>

          <h1 className="text-[27px] font-medium leading-tight tracking-wide text-[#071B3A] sm:text-[34px]">
            {title}
          </h1>

          <p className="mx-auto mt-4 max-w-[620px] text-[14px] leading-7 text-gray-500">
            {subtitle}
          </p>

          <div className="mx-auto mt-5 h-px w-[85px] bg-gradient-to-r from-transparent via-[#D8A73B] to-transparent" />

          <p className="mt-4 text-[11px] text-gray-400">
            The Modern Perfumes · November 2026 · {readTime}
          </p>
        </header>

        <div className="space-y-6 text-[13px] leading-[1.75] text-[#596273] sm:text-[14px]">
          <p>{intro}</p>

          {sections.map((section) => (
            <section key={section.heading}>
              <h2 className="mb-3 text-[19px] font-semibold leading-snug text-[#071B3A] sm:text-[21px]">
                {section.heading}
              </h2>

              <div className="space-y-3">
                {section.paragraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}

          <section className="border-l-2 border-[#D8A73B] bg-[#FAF8F2] px-5 py-5">
            <h2 className="mb-2 text-[18px] font-semibold text-[#071B3A]">
              Final Thoughts
            </h2>
            <p>{conclusion}</p>
          </section>
        </div>

        <div className="mt-10 border-t border-gray-200 pt-7">
          <h2 className="text-[18px] font-semibold text-[#071B3A]">
            Explore More at The Modern Perfumes
          </h2>
          <p className="mt-2 text-[13px] leading-6 text-gray-500">
            Discover different fragrance styles and explore our collection.
          </p>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/products"
              className="inline-flex items-center justify-center bg-[#071B3A] px-6 py-3 text-[12px] font-semibold text-white transition hover:bg-[#B58A2C]"
            >
              Explore Products
            </Link>

            <Link
              href="/blog"
              className="inline-flex items-center justify-center border border-[#071B3A] px-6 py-3 text-[12px] font-semibold text-[#071B3A] transition hover:border-[#B58A2C] hover:text-[#B58A2C]"
            >
              More Fragrance Guides
            </Link>
          </div>
        </div>
      </article>
    </main>
  );
}

