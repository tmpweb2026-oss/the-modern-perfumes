import Link from "next/link";

function makeSlug(title: string) {
  const slugs: Record<string, string> = {
    "Dior vs Chanel Perfumes – Which One Should You Choose?": "dior-vs-chanel",
    "Creed vs Tom Ford – A Fragrance Comparison": "creed-vs-tom-ford",
    "Attar vs Branded Perfume – Which Is Better?": "attar-vs-branded-perfume",
    "Luxury Perfume Oils vs Designer Fragrances": "luxury-perfume-oils-vs-designer-fragrances",
    "Best Long-Lasting Perfumes for Pakistan's Climate": "long-lasting-perfumes-pakistan",
    "Best Designer Perfume Alternatives in Pakistan": "designer-perfume-alternatives",
    "How to Choose the Right Perfume for Men": "perfume-guide-for-men",
    "How to Choose the Right Perfume for Women": "perfume-guide-for-women",
    "How to Identify Authentic Perfumes": "authentic-perfumes-guide",
    "Men's vs Women's Perfume Notes Explained": "mens-vs-womens-perfume-notes",
    "How to Apply Perfume for Long-Lasting Results": "how-to-apply-perfume",
    "How to Store Perfumes in Pakistan's Climate": "how-to-store-perfumes",
    "Summer vs Winter Fragrance Notes": "summer-vs-winter-fragrances",
    "Top Fragrance Notes and What They Mean": "fragrance-notes-explained",
    "Difference Between Attar and Perfume": "attar-vs-perfume",
    "Understanding Perfume Concentrations": "perfume-concentrations"
  };

  return slugs[title] ?? title.toLowerCase().replace(/[–—]/g, "-").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
const blogSections = [
  {
    title: "Comparisons & Reviews",
    articles: [
      "Dior vs Chanel Perfumes – Which One Should You Choose?",
      "Creed vs Tom Ford – A Fragrance Comparison",
      "Attar vs Branded Perfume – Which Is Better?",
      "Luxury Perfume Oils vs Designer Fragrances",
    ],
  },
  {
    title: "Buying Guides",
    articles: [
      "Best Long-Lasting Perfumes for Pakistan's Climate",
      "Best Designer Perfume Alternatives in Pakistan",
      "How to Choose the Right Perfume for Men",
      "How to Choose the Right Perfume for Women",
      "How to Identify Authentic Perfumes",
    ],
  },
  {
    title: "Fragrance Education",
    articles: [
      "Men's vs Women's Perfume Notes Explained",
      "How to Apply Perfume for Long-Lasting Results",
      "How to Store Perfumes in Pakistan's Climate",
      "Summer vs Winter Fragrance Notes",
      "Top Fragrance Notes and What They Mean",
      "Difference Between Attar and Perfume",
      "Understanding Perfume Concentrations",
    ],
  },
  {
    title: "The Modern Perfumes",
    articles: [
      "The Modern Perfumes – Our Fragrance Story",
      "How to Choose the Right Fragrance",
    ],
  },
];

export const metadata = {
  title: "Perfume Blog & Guides | The Modern Perfumes",
  description:
    "Explore perfume comparisons, buying guides and fragrance education from The Modern Perfumes.",
};

export default function BlogPage() {
  return (
    <main className="min-h-screen bg-white pt-px text-[#071B3A]">
      <div className="mx-auto max-w-[1200px] px-5 pt-3 md:px-8">
        <nav className="flex items-center gap-2 text-[11px] text-gray-500">
          <a href="/" className="transition hover:text-[#B58A2C]">Home</a>
          <span>/</span>
          <span className="text-[#071B3A]">Blog</span>
        </nav>
      </div>

      <section className="mx-auto max-w-[1200px] px-5 pb-16 pt-12 sm:px-6 md:pt-14">
        <div className="mb-14 text-center">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#B58A2C]">
            Education & Inspiration
          </p>
          <h1 className="text-[30px] font-medium tracking-wide text-[#071B3A] md:text-[38px]">
            Perfume Blog & Guides
          </h1>
          <div className="mx-auto mt-3 h-px w-[85px] bg-gradient-to-r from-transparent via-[#D8A73B] to-transparent" />
        </div>

        <div className="mx-auto max-w-[900px] space-y-11">
          {blogSections.map((section) => (
            <section key={section.title}>
              <h2 className="mb-3 border-b border-gray-200 pb-2 text-[23px] font-medium text-[#071B3A]">
                {section.title}
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {section.articles.map((article, index) => (
                  <Link href={`/blog/${makeSlug(article)}`}
                    key={article}
                    className="group flex min-h-[95px] flex-col justify-center border border-gray-200 px-4 py-3 transition-colors duration-200 hover:border-[#B58A2C]"
                  >
                    <p className="mb-1.5 text-[9px] font-medium uppercase tracking-wide text-gray-400">
                      November 2026
                    </p>
                    <h3 className="text-[14px] font-semibold leading-6 text-[#071B3A] transition-colors duration-300 group-hover:text-[#B58A2C]">
                      {article}
                    </h3>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>
    </main>
  );
}
