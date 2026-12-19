import Link from "next/link";
import { notFound } from "next/navigation";

const articles = [
  { title: "Dior vs Chanel Perfumes – Which One Should You Choose?", category: "Comparison Guide" },
  { title: "Creed vs Tom Ford – A Fragrance Comparison", category: "Comparison Guide" },
  { title: "Attar vs Branded Perfume – Which Is Better?", category: "Comparison Guide" },
  { title: "Luxury Perfume Oils vs Designer Fragrances", category: "Comparison Guide" },
  { title: "Best Long-Lasting Perfumes for Pakistan's Climate", category: "Buying Guide" },
  { title: "Best Designer Perfume Alternatives in Pakistan", category: "Buying Guide" },
  { title: "How to Choose the Right Perfume for Men", category: "Buying Guide" },
  { title: "How to Choose the Right Perfume for Women", category: "Buying Guide" },
  { title: "How to Identify Authentic Perfumes", category: "Buying Guide" },
  { title: "Men's vs Women's Perfume Notes Explained", category: "Fragrance Education" },
  { title: "How to Apply Perfume for Long-Lasting Results", category: "Fragrance Education" },
  { title: "How to Store Perfumes in Pakistan's Climate", category: "Fragrance Education" },
  { title: "Summer vs Winter Fragrance Notes", category: "Fragrance Education" },
  { title: "Top Fragrance Notes and What They Mean", category: "Fragrance Education" },
  { title: "Difference Between Attar and Perfume", category: "Fragrance Education" },
  { title: "Understanding Perfume Concentrations", category: "Fragrance Education" },
];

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

export function generateStaticParams() {
  return articles.map((article) => ({ slug: makeSlug(article.title) }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = articles.find((item) => makeSlug(item.title) === slug);
  return {
    title: article ? `${article.title} | The Modern Perfumes` : "Perfume Blog | The Modern Perfumes",
    description: article?.title,
  };
}

export default async function BlogArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = articles.find((item) => makeSlug(item.title) === slug);

  if (!article) notFound();

  const related = articles.filter((item) => item.title !== article.title).slice(0, 3);

  const sections =
    article.category === "Comparison Guide"
      ? [
          { heading: "Understanding the Fragrance Profiles", text: "Every fragrance has its own character. Some are fresh and citrusy, while others are woody, spicy, floral or warm. Understanding these scent profiles helps you decide which fragrance matches your taste and personality." },
          { heading: "Performance and Longevity", text: "Fragrance performance depends on its ingredients, concentration, skin type and surrounding temperature. Apply perfume to clean, moisturised skin and allow the fragrance to develop naturally throughout the day." },
          { heading: "Price and Value in Pakistan", text: "When comparing fragrances, consider quality, performance and value rather than price alone. At The Modern Perfumes, you can explore fragrance oils inspired by popular designer scent profiles." },
          { heading: "Which Fragrance Should You Choose?", text: "The right choice depends on your personal preference, occasion and budget. Explore different fragrance profiles and choose the one that feels most suitable for your everyday routine." },
        ]
      : article.category === "Buying Guide"
      ? [
          { heading: "Understand Your Fragrance Preferences", text: "Start by identifying the scent families you enjoy. Fresh, woody, floral, oriental and spicy fragrances each create a different impression. Your preferred fragrance should feel comfortable and suit your everyday style." },
          { heading: "Consider Pakistan's Climate", text: "Temperature and humidity can influence how a fragrance develops and performs. Fresh and lighter profiles are often comfortable in warmer weather, while richer and warmer notes can be enjoyable during cooler evenings." },
          { heading: "Check Quality and Performance", text: "Pay attention to the fragrance profile, concentration, ingredients and overall performance. Whenever possible, test a fragrance on your skin and give it time to develop before making a decision." },
          { heading: "Make the Right Choice", text: "Choose a fragrance according to your personal taste, occasion and budget. A well-chosen scent should make you feel confident and comfortable throughout the day." },
        ]
      : [
          { heading: "Understanding Fragrance Basics", text: "A perfume is made from a combination of aromatic materials that create its overall scent. These materials work together to produce different impressions, from fresh and light to deep, warm and rich." },
          { heading: "Top, Middle and Base Notes", text: "Top notes are usually noticed first after application. Middle notes form the heart of the fragrance, while base notes provide depth and help create its lasting character as the scent develops." },
          { heading: "How to Get the Best Experience", text: "Apply fragrance to clean skin and avoid rubbing the application area. Store your perfumes away from direct sunlight, heat and humidity to help preserve their original character." },
          { heading: "Explore Different Fragrance Styles", text: "Learning about fragrance families, ingredients and concentrations makes it easier to discover scents you enjoy. Experiment with different profiles and find what suits your personal style." },
        ];

  return (
    <main className="min-h-screen bg-white pt-px text-[#071B3A]">
      <div className="mx-auto max-w-[1200px] px-5 pt-3 md:px-8">
        <nav className="flex flex-wrap items-center gap-2 text-[11px] text-gray-500">
          <Link href="/" className="transition hover:text-[#B58A2C]">Home</Link>
          <span>/</span>
          <Link href="/blog" className="transition hover:text-[#B58A2C]">Blog</Link>
          <span>/</span>
          <span className="text-[#071B3A]">{slug.split("-").map((word, index) => ["vs", "to", "for", "in", "and", "of"].includes(word) ? word : word.charAt(0).toUpperCase() + word.slice(1)).join(" ")}</span>
        </nav>
      </div>

      <article className="mx-auto max-w-[730px] px-5 pb-14 pt-12 sm:px-6 md:pt-14">
        <header className="mb-9 text-center">
          <p className="mb-2 text-[12px] sm:text-[11px] font-semibold uppercase tracking-[0.25em] text-[#B58A2C]">
            {article.category}
          </p>
          <h1 className="text-[26px] font-medium leading-tight tracking-wide text-[#071B3A] md:text-[26px]">
            {article.title}
          </h1>
          <div className="mx-auto mt-4 h-px w-[85px] bg-gradient-to-r from-transparent via-[#D8A73B] to-transparent" />
          <p className="mt-5 text-[11px] text-gray-500">Published November 2026 · 6 min read</p>
        </header>

        <div className="space-y-7 text-[14px] leading-[1.8] text-[#4B5563]">
          <p>
            Choosing the right fragrance is a personal experience. This guide explores <strong className="font-semibold text-[#071B3A]">{article.title}</strong> and explains the important details to consider when discovering fragrances in Pakistan. At The Modern Perfumes, we believe that understanding a scent helps you make a more confident choice.
          </p>

          {sections.map((section) => (
            <section key={section.heading}>
              <h2 className="mb-3 text-[19px] font-bold leading-snug text-[#071B3A]">
                {section.heading}
              </h2>
              <p>{section.text}</p>
            </section>
          ))}

          <p>
            Explore our <Link href="/products" className="text-[#B58A2C] transition hover:underline">products collection</Link> to discover fragrance options for different preferences and occasions.
          </p>
        </div>

        <div className="mt-10 border-t border-gray-200 pt-6">
          <h2 className="mb-4 text-[15px] font-medium text-[#071B3A]">Related Guides</h2>
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-[12px] text-[#B58A2C]">
            {related.map((item) => (
              <Link key={item.title} href={`/blog/${makeSlug(item.title)}`} className="transition hover:underline">
                {item.title}
              </Link>
            ))}
          </div>
        </div>
      </article>
    </main>
  );
}
