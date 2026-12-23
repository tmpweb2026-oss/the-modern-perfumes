import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  Headphones,
  Sparkles,
  MapPin,
  Clock,
  MessageCircle,
  ChevronDown,
} from "lucide-react";
import { connectDB } from "@/lib/mongodb";
import Product from "@/lib/models/Product";
import Testimonial from "@/lib/models/Testimonial";
import HomeProductCard from "./components/HomeProductCard";
import BrandSlider from "./components/BrandSlider";

type ProductSize = {
  size: string;
  regularPrice?: number | null;
  salePrice?: number | null;
  image?: string;
  stock?: number;
};

type HomeProduct = {
  _id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number;
  images: string[];
  sizes: ProductSize[];
  brand: string;
  manufacturer: string;
  category: string;
  featured: boolean;
  bestSeller: boolean;

  newArrival: boolean;
  createdAt?: string;};

const CATEGORY_COLLECTIONS = [
  {
    name: "French Designer Impressions",
    slug: "french-designer-impressions",
    eyebrow: "FEATURED COLLECTION",
    description:
      "Explore our comprehensive wholesale collection of concentrated French designer impression perfume oils. Compounded using premium ingredients from leading European Fragrance Manufacturers, including Charabot, Expressions Parfumees, Parfex, Only Fragrances, Kaawa, Iberchem, and Al Khaleej Perfumes, these uncut oils offer high-projection Extrait de Parfum blending bases for perfume artisans and boutique fragrance brands across Pakistan.",
  },
  {
    name: "Oriental Perfume Oils",
    slug: "oriental-perfume-oils",
    eyebrow: "FEATURED COLLECTION",
    description:
      "Discover our collection of rich Oriental perfume oils, pure attars, and captivating fragrance compositions. Explore distinctive scents crafted for fragrance lovers, perfume artisans, and boutique fragrance brands across Pakistan.",
  },
];

const BENEFITS = [
  {
    icon: ShieldCheck,
    title: "100% Authentic Guaranteed",
    description:
      "Every perfume oil and attar is direct from reputable global fragrance houses. Zero compromises on purity.",
  },
  {
    icon: Sparkles,
    title: "High Longevity & Sillage",
    description:
      "Concentrated alcohol-free formulations engineered to endure Pakistan's hot climate for 12 to 24+ hours.",
  },
  {
    icon: Truck,
    title: "Fast Nationwide Delivery",
    description:
      "Express 24-48h dispatch in Rawalpindi and 3-5 working days nationwide after advance payment confirmation.",
  },
  {
    icon: Headphones,
    title: "Personalized Scent Advice",
    description:
      "Direct guidance via WhatsApp from our Rawalpindi fragrance specialists to match your signature profile.",
  },
];

const GUIDES = [
  {
    title: "Attar vs Perfume: Which to Buy?",
    description: "Explore the key differences between attars and perfumes.",
    href: "/blog/difference-between-attar-and-perfume",
  },
  {
    title: "How to Apply Perfume Properly",
    description: "Discover the right way to apply fragrance for lasting performance.",
    href: "/blog/how-to-apply-perfume-properly",
  },
  {
    title: "The Modern Perfumes – Our Fragrance Story",
    description: "Discover The Modern Perfumes, our fragrance collection and Rawalpindi shop.",
    href: "/blog/why-bottle-gali-is-famous-for-perfumes",
  },
];

const FAQS = [
  {
    question: "Where can I buy authentic perfume oils and attars?",
    answer:
      "You can explore and order from our online collection or visit The Modern Perfumes at Shop No. 5, Ground Floor, Muhammadi Plaza, Service Road, Transformer Chowk, Sadiqabad, Rawalpindi. You can also contact us on WhatsApp for assistance.",
  },
  {
    question: "What is the difference between French Designer Impressions and Oriental Perfume Oils?",
    answer:
      "French Designer Impressions are inspired by popular designer fragrance profiles, while Oriental Perfume Oils feature traditional, rich and distinctive scent compositions. Explore both collections to find a fragrance that matches your taste.",
  },
  {
    question: "Which perfume oil size should I choose?",
    answer:
      "We offer multiple sizes, including 3g, 6g, 12g, 25g, 50g, 100g, 250g, 500g and 1000g. Smaller sizes are ideal for trying a fragrance, while larger sizes are suitable for regular use or bulk requirements.",
  },
  {
    question: "Do you offer nationwide delivery and WhatsApp ordering?",
    answer:
      "Yes, you can place your order through WhatsApp and we offer delivery across Pakistan. Contact our team to confirm product availability, pricing, payment details and delivery arrangements.",
  },
];

async function HomeContent() {
  let featuredProducts: HomeProduct[] = [];
  let bestSellers: HomeProduct[] = [];
  let categoryProductsBySlug: Record<string, HomeProduct[]> = {};
  let brandCounts: Record<string, number> = {};
  let testimonials: any[] = [];

  await connection();

  try {
    await connectDB();

    const publishedFilter = {
      active: true,
      $or: [
        { status: "published" },
        { status: { $exists: false } },
      ],
    };

    const fields = "_id name slug price compareAtPrice images sizes brand manufacturer category featured bestSeller newArrival createdAt";

    const [
      rawFeatured,
      rawBestSellers,
      rawFrench,
      rawOriental,
      rawBrandCounts,
    ] = await Promise.all([
      Product.find({ ...publishedFilter, featured: true })
        .select(fields).sort({ createdAt: -1 }).limit(4).lean(),
      Product.find({ ...publishedFilter, bestSeller: true })
        .select(fields).sort({ createdAt: -1 }).limit(8).lean(),
      Product.aggregate([
        { $match: { ...publishedFilter, category: "French Designer Impressions" } },
        { $sort: { createdAt: -1 } },
        {
          $group: {
            _id: { $toLower: { $trim: { input: { $ifNull: ["$manufacturer", ""] } } } },
            product: { $first: "$$ROOT" },
          },
        },
        { $match: { _id: { $ne: "" } } },
        { $match: { product: { $ne: null } } },
        { $limit: 4 },
        { $replaceRoot: { newRoot: "$product" } },
      ]),
      Product.find({ ...publishedFilter, category: "Oriental Perfume Oils" })
        .select(fields).sort({ createdAt: -1 }).limit(4).lean(),
      Product.aggregate([
        { $match: { ...publishedFilter, brand: { $type: "string", $ne: "" } } },
        {
          $group: {
            _id: { $toLower: { $trim: { input: "$brand" } } },
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const mapProduct = (product: any): HomeProduct => ({
      _id: String(product._id),
      name: product.name || "Untitled Product",
      slug: product.slug,
      price: product.price || 0,
      compareAtPrice: product.compareAtPrice || 0,
      images: product.images || [],
      sizes: (product.sizes || []).map((size: any) => ({
        size: size.size,
        regularPrice: size.regularPrice,
        salePrice: size.salePrice,
        image: size.image,
        stock: size.stock,
      })),
      brand: product.brand || "",
      manufacturer: product.manufacturer || "",
      category: product.category || "",
      featured: product.featured || false,
      bestSeller: product.bestSeller || false,
    
      newArrival: product.newArrival || false,
      createdAt: product.createdAt,});

    featuredProducts = rawFeatured.map(mapProduct);
    bestSellers = rawBestSellers.map(mapProduct);

    categoryProductsBySlug = {
      "french-designer-impressions": rawFrench.map(mapProduct),
      "oriental-perfume-oils": rawOriental.map(mapProduct),
    };

    brandCounts = Object.fromEntries(
      rawBrandCounts.map((item: any) => [item._id, item.count])
    );
  } catch (error) {
    console.error("Homepage products error:", error);
  }

  try {
    await connectDB();

    const rawTestimonials = await Testimonial.find({
      status: "published",
    })
      .sort({ createdAt: -1 })
      .limit(3)
      .lean();

    testimonials = rawTestimonials.map((item: any) => ({
      _id: String(item._id),
      customerName: item.customerName,
      designation: item.designation || "",
      review: item.review,
      rating: item.rating || 5,
      image: item.image || "",
    }));
  } catch (error) {
    console.error("Homepage testimonials error:", error);
  }
  const brands = [
    "Dior",
    "Chanel",
    "Gucci",
    "Hugo Boss",
    "Giorgio Armani",
    "Calvin Klein",
    "Versace",
    "Tom Ford",
  ];

return (
    <main className="min-h-screen bg-white text-[#10213d]">
      {/* HERO BANNER */}
      <section className="w-full overflow-hidden">
        <img
          src="/images/Header.jpeg"
          alt="The Modern Perfumes"
          className="block h-auto w-full object-contain"
        />
      </section>

      {/* SHOP BY CATEGORY */}
      <section id="categories" className="mx-auto max-w-[1300px] border-b border-gray-200 bg-white px-3 py-12 sm:px-6 sm:py-16 md:px-10">
        <div className="mb-8 text-center">
          <p className="inline-block rounded-full bg-[#071B3A] px-3 py-1 text-[9px] font-medium uppercase tracking-[0.2em] leading-[1.6] text-white">
            Curated Collections
          </p>
          <h2 className="mt-2 text-[22px] font-semibold text-black sm:text-[26px]">
            Shop by Category
          </h2>
          <p className="mx-auto mt-1 max-w-xl text-[13px] leading-[1.5] text-gray-600">
            Discover our handcrafted fragrance oils, pure attars, and luxury impression blends.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
          {CATEGORY_COLLECTIONS.map((category) => (
            <Link
              key={category.slug}
              href={`/categories/${category.slug}`}
              className="group block w-full max-w-[115px] text-center sm:max-w-[150px]"
            >
              <div className="h-[110px] w-full overflow-hidden sm:h-[149px] rounded-lg border border-black bg-white p-2 transition-colors duration-300 group-hover:border-gray-200"><img src="/images/Category.webp" alt={category.name} className="h-full w-full rounded-md object-contain" /></div>
              <h3 className="mt-2 text-[11px] font-semibold leading-tight text-black transition sm:mt-4 sm:text-[13px]">
                {category.name}
              </h3>
            </Link>
          ))}
        </div>
      </section>

   
      {/* SHOP BY BRAND */}
      <section className="bg-white px-2 py-12 sm:px-4 sm:py-16">
        <div className="mx-auto max-w-[1400px] lg:px-2">
          <div className="mb-8 text-center">
            <p className="mb-1 inline-block rounded-full bg-[#071B3A] px-3 py-1 text-[9px] font-medium uppercase tracking-[0.2em] leading-[1.6] text-white">
              Prestigious Fragrance Houses
            </p>
            <h2 className="mt-2 text-[22px] font-semibold text-black sm:text-[26px]">
              Shop by Brand
            </h2>
            
            <p className="mx-auto mt-1 max-w-xl text-[13px] leading-[1.5] text-gray-600">
              Explore authentic impressions and inspired perfume oils from
              world-renowned perfumers
            </p>
          </div>

          {brands.length > 0 ? (
            <>
              <BrandSlider brands={brands} brandCounts={brandCounts} />

              <div className="mt-8 text-center">
                <Link
                  href="/brands"
                  className="inline-flex items-center gap-2 rounded-full border border-[#071B3A] bg-white px-6 py-[9px] text-[10px] font-bold uppercase tracking-wider text-[#071B3A] no-underline transition-colors duration-300 hover:bg-[#071B3A] hover:text-white"
                >
                  View All Brands (136) <ArrowRight size={14} />
                </Link>
              </div>
            </>
          ) : (
            <p className="py-8 text-center text-sm text-gray-500">
              Our brand collection is being updated.
            </p>
          )}
        </div>
      </section>


      {/* TWO CATEGORY COLLECTIONS */}
      {CATEGORY_COLLECTIONS.map((category) => {
        const categoryProducts = categoryProductsBySlug[category.slug] || [];

        return (
          <section
            key={category.slug}
            className="mx-auto max-w-[1400px] border-b border-gray-200 bg-white px-3 py-12 sm:px-6 sm:py-16 md:px-10 lg:px-6"

          >
            <div className="mx-auto mb-8 max-w-4xl text-center">
              <p className="inline-block rounded-full bg-[#071B3A] px-3 py-1 text-[9px] font-medium uppercase tracking-[0.2em] leading-[1.6] text-white">
                {category.eyebrow}
              </p>
              <h2 className={`mt-2 text-[22px] font-semibold text-black sm:text-[26px] ${category.slug === "french-designer-impressions" ? "lg:text-[30px]" : ""}`}>
                {category.name}
              </h2>
              <p className="mx-auto mt-1 max-w-[90%] text-[13px] leading-[1.5] text-gray-600 lg:max-w-2xl lg:text-[14px] lg:leading-[1.7]">
                {category.description}
              </p>
            </div>

            {categoryProducts.length > 0 ? (
              <div className="grid grid-cols-2 gap-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 md:gap-6">
                {categoryProducts.map((product) => (
                  <HomeProductCard key={product._id} product={product} />
                ))}
              </div>
            ) : (
              <p className="border border-dashed border-[#ded5c4] py-12 text-center text-sm text-gray-500">
                Products from this collection will appear here when added in Admin.
              </p>
            )}

            <div className="mt-8 text-center">
              <Link
                href={`/categories/${category.slug}`}
                className="inline-flex items-center gap-2 rounded-full border border-[#071B3A] bg-white px-6 py-2 text-[10px] font-bold uppercase tracking-wider text-[#071B3A] transition-colors duration-200 hover:bg-[#071B3A] hover:text-white"
              >
                Explore {category.name} <ArrowRight size={15} />
              </Link>
            </div>
          </section>
        );
      })}

      {/* FEATURED CREATIONS */}
      <section id="featured" className="border-b border-gray-200 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-[1400px] px-3 sm:px-6 md:px-10 lg:px-6">
          <div className="mb-8 text-center">
            <div>
              <p className="inline-block rounded-full bg-[#071B3A] px-3 py-1 text-[9px] font-medium uppercase tracking-[0.2em] leading-[1.6] text-white">
                CURATED RELEASES
              </p>
              <h2 className="mt-2 text-[22px] font-semibold text-black sm:text-[26px]">
                Featured Creations
              </h2>
              <p className="mx-auto mt-1 max-w-[90%] text-[13px] leading-[1.5] text-gray-600 lg:max-w-2xl lg:text-[14px] lg:leading-[1.7]">
                Handcrafted essences, pure attars, and luxury artisan bottles.
              </p>
            </div>
          </div>

          {featuredProducts.length > 0 ? (
            <div className="grid grid-cols-2 gap-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 md:gap-6">
              {featuredProducts.map((product) => (
                <HomeProductCard key={product._id} product={product} />
              ))}
            </div>
          ) : (
            <p className="border border-dashed border-[#ded5c4] bg-white py-12 text-center text-sm text-gray-500">
              Featured creations will appear here when products are marked as Featured in Admin.
            </p>
          )}

          <div className="mt-10 text-center">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-full border border-[#071B3A] bg-white px-6 py-2 text-[10px] font-bold uppercase tracking-wider text-[#071B3A] transition-colors duration-200 hover:bg-[#071B3A] hover:text-white"
            >
              View All Products <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* BEST SELLERS */}
      <section className="border-b border-gray-200 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-[1400px] px-3 sm:px-6 md:px-10 lg:px-6">
        <div className="mb-8 text-center">
          <p className="inline-block rounded-full bg-[#071B3A] px-3 py-1 text-[9px] font-medium uppercase tracking-[0.2em] leading-[1.6] text-white">
            STORE FAVORITES
          </p>
          <h2 className="mt-2 text-[22px] font-semibold text-black sm:text-[26px]">
            Best Sellers
          </h2>
          <p className="mx-auto mt-1 max-w-[90%] text-[13px] leading-[1.5] text-gray-600 lg:max-w-2xl lg:text-[14px] lg:leading-[1.7]">
            Trending perfumes, concentrated oils, and customer favorites.
          </p>
        </div>

        {bestSellers.length > 0 ? (
          <div className="grid grid-cols-2 gap-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 md:gap-6">
            {bestSellers.map((product) => (
              <HomeProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <p className="border border-dashed border-[#ded5c4] py-12 text-center text-sm text-gray-500">
            Best sellers will appear here when marked as Best Seller in Admin.
          </p>
        )}
        <div className="mt-8 text-center">
          <Link
            href="/store"
            className="inline-flex items-center gap-2 rounded-full border border-[#071B3A] bg-white px-6 py-2 text-[10px] font-bold uppercase tracking-wider text-[#071B3A] transition-colors duration-200 hover:bg-[#071B3A] hover:text-white"
          >
            Browse Best Sellers <ArrowRight size={15} />
          </Link>
        </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="border-y border-black bg-[#FBFCFD] py-12 sm:py-14 text-[#071B3A]">
        <div className="mx-auto max-w-[1450px] px-3 sm:px-6 md:px-10">
          <div className="mb-8 text-center">
            <p className="inline-block rounded-full bg-[#071B3A] px-3 py-1 text-[9px] font-medium uppercase tracking-[0.2em] leading-[1.6] text-white">
              THE PREMIUM STANDARD
            </p>
            <h2 className="mt-2 text-[26px] font-semibold text-black sm:text-[30px]">
              Why Customers Choose Us
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-x-4 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {BENEFITS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-black bg-white px-5 py-[40px] text-center"
                >
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#ECFDF5] text-[#071B3A]">
                    <Icon size={25} strokeWidth={1.4} />
                  </div>
                  <h3 className="mt-2 text-sm font-semibold text-black">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-[13px] leading-5 text-gray-500">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="bg-white px-6 py-10 sm:py-14 md:px-10">
        <div className="mx-auto max-w-[1400px] rounded-xl border border-black bg-[#FBFCFD] px-6 py-10 text-center sm:px-10 sm:py-12">
          <p className="inline-block rounded-full bg-[#071B3A] px-3 py-1 text-[9px] font-medium uppercase tracking-[0.2em] leading-[1.6] text-white">
            VOICES OF DISTINCTION
          </p>

          <h2 className="mt-2 text-[26px] font-semibold text-black sm:text-[30px]">
            Customer Testimonials
          </h2>

          {testimonials.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-medium text-[#071B3A]">
                No testimonials available yet.
              </p>
              <p className="mt-2 text-[11px] leading-5 text-gray-500">
                Customer reviews will appear here soon.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid w-full grid-cols-1 gap-4 text-left sm:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((item) => {
                const sentenceEnd = item.review.indexOf(". ");
                const firstSentence =
                  sentenceEnd >= 0
                    ? item.review.slice(0, sentenceEnd + 1)
                    : item.review;
                const remainingReview =
                  sentenceEnd >= 0
                    ? item.review.slice(sentenceEnd + 2)
                    : "";

                return (
                  <article
                    key={item._id}
                    className="flex h-full flex-col rounded-xl border border-[#071B3A] bg-white p-3"
                  >
                    <div className="mb-1 flex h-14 w-full flex-nowrap items-center justify-between">
                      <div className="flex h-14 shrink-0 flex-nowrap items-center justify-start gap-1 text-sm leading-none whitespace-nowrap">
                        {Array.from({ length: 5 }).map((_, index) => (
                          <span
                            key={index}
                            className={
                              index < item.rating
                                ? "font-bold text-[#D8A73B] [text-shadow:0_0_0.6px_#D8A73B]"
                                : "text-gray-300 [text-shadow:0_0_0.6px_#D1D5DB]"
                            }
                          >
                            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"><path d="M12 2.8l2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" /></svg>
                          </span>
                        ))}
                      </div>

                      <span className="inline-flex h-14 shrink-0 translate-y-3 items-center whitespace-nowrap text-6xl font-normal leading-none text-transparent [-webkit-text-stroke:1px_#9CA3AF]">{"\u201D"}</span>
                    </div>

                    <p className="flex-1 text-[13px] italic leading-[20px] text-gray-500">
                      <span className="font-normal italic text-gray-500">
                        {firstSentence}
                      </span>
                      {remainingReview && ` ${remainingReview}`}
                    </p>

                    <div className="mt-auto flex items-center gap-2 border-t border-gray-100 pt-2">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.customerName}
                          className="h-7 w-7 shrink-0 rounded-full border border-[#D8A73B]/30 object-cover"
                        />
                      ) : (
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#071B3A] text-sm font-semibold text-white">
                          {item.customerName.charAt(0).toUpperCase()}
                        </div>
                      )}

                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#071B3A]">
                          {item.customerName}
                        </p>
                        {item.designation && (
                          <p className="mt-0 text-xs leading-4 text-gray-500">
                            {item.designation}
                          </p>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
      {/* VISIT OUR SHOP */}
      <section id="visit-store" className="bg-white py-12 sm:py-16">
        <div className="mx-auto grid max-w-[1400px] items-stretch gap-6 px-6 md:grid-cols-2 md:px-10">
          <div className="flex flex-col rounded-2xl bg-[#071B3A] p-8 text-white sm:p-10">
            <p className="inline-flex self-start items-center gap-2 rounded-full border-0 bg-white/10 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.2em] leading-[1.6] text-[#D8A73B]">
              <MapPin size={12} className="text-[#D8A73B]" />
              SADIQABAD, RAWALPINDI
            </p>
            <h2 className="mt-2 text-[22px] font-semibold text-white sm:text-[26px]">
              Visit Our Shop
            </h2>
            <p className="mt-5 text-[13px] leading-6 text-white/75">
              Experience and sample <strong className="font-semibold text-white">2000+ authentic perfume oils</strong> and pure attars in person at <strong className="font-semibold text-white">The Modern Perfumes</strong> in Sadiqabad, Rawalpindi.
            </p>
            <p className="mt-[14px] flex flex-wrap items-center gap-x-2 text-xs leading-5 text-gray-300">
                <span className="text-[#D8A73B]">&bull;</span>{"  "}Open Mon&ndash;Sat (9:00 AM &ndash; 6:00 PM){"  "} <span className="text-[#D8A73B]">&bull;</span> The Modern Perfumes Rawalpindi
            </p>

            <div className="mt-7 space-y-4 text-sm text-white">
            </div>

            <div className="mt-auto mb-1 h-[0.5px] w-full bg-gray-100/25"></div>
            <div className="mt-3 flex flex-wrap gap-3">
              <a
                href="https://www.google.com/maps/search/?api=1&query=Shop+%23+5%2C+Ground+Floor%2C+Muhammadi+Plaza%2C+Service+Road%2C+Transformer+Chowk%2C+Sadiqabad%2C+Rawalpindi"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-[#D8A73B] bg-[#D8A73B] px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-white transition-colors duration-200 hover:border-[#A9823F] hover:bg-[#A9823F]"
              >
                Store Location & Directions <ArrowRight size={14} />
              </a>
              <a
                href="https://wa.me/923361110247"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-white/25 bg-white/10 px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-white transition-colors duration-200 hover:bg-[#071B3A] hover:text-white"
              >
                <MessageCircle size={15} className="text-[#25D366]" /> WhatsApp Us
              </a>
            </div>
          </div>

          <div className="flex min-h-full flex-col rounded-2xl border border-[#071B3A]/15 bg-white p-7 text-[#071B3A] sm:p-8">
            <div className="flex items-center justify-between gap-2">
              <p className="inline-block rounded-full bg-[#071B3A] px-3 py-1 text-[9px] font-medium uppercase tracking-[0.2em] text-white">
                PERFUME EDUCATION
              </p>
              <a href="/blog" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[#071B3A]">
                All Guides <ArrowRight size={12} />
              </a>
            </div>

            <h2 className="mt-3 text-[22px] font-semibold text-[#071B3A] sm:text-[25px]">
              Fragrance Guides
            </h2>
            <p className="mt-1 text-xs leading-5 text-gray-500">
              Expert tips on choosing notes, maximizing longevity, and discovering pure attars.
            </p>

            <div className="mt-4 mb-[5px] grid grid-cols-1 gap-2">
              {GUIDES.map((guide) => (
                <a key={guide.href} href={guide.href} target="_blank" rel="noreferrer" className="group h-[104px] rounded-lg border border-black bg-[#F9FAFB] px-3 py-[8.5px] transition-colors hover:bg-[#ECFDF5] sm:h-auto">
                  <div className="flex h-full items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <h3 className="line-clamp-2 text-[11px] font-medium leading-4 sm:text-[13px] sm:font-normal sm:leading-5 sm:line-clamp-none">{guide.title}</h3>
                      <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-gray-500 sm:line-clamp-none">{guide.description}</p>
                    </div>
                    <ArrowRight size={14} className="shrink-0 text-[#071B3A] transition-transform duration-200 group-hover:translate-x-1" />
                  </div>
                </a>
              ))}
            </div>

            <div className="mt-auto flex w-full items-center justify-between gap-2 border-t border-black pt-3">
              <span className="text-[11px] font-normal text-gray-500">Need advice before buying?</span>
              <a href="/blog" className="shrink-0 text-[9px] font-semibold uppercase tracking-widest text-[#071B3A] hover:text-[#D8A73B]">
                Browse 15+ Guides <ArrowRight className="ml-1 inline" size={13} />
              </a>
            </div>
          </div>
        </div>
      </section>


      {/* FAQ */}
      <section className="border-b border-gray-200 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-[1100px] px-6 md:px-10">
          <div className="mb-8 text-center">
            <p className="inline-block rounded-full bg-[#071B3A] px-3 py-1 text-[9px] font-medium uppercase tracking-[0.2em] leading-[1.6] text-white">
              CUSTOMER INQUIRIES
            </p>
            <h2 className="mt-2 text-[26px] font-semibold text-black sm:text-[30px]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-2">
            {FAQS.map((faq) => (
              <details
                key={faq.question}
                className="group min-h-[80px] sm:min-h-0 rounded-xl border border-[#e5ddce] bg-[#FBFCFD] px-4 py-[17.5px] transition-colors duration-200 hover:bg-white"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[14px] font-semibold text-[#10213d]">
                  {faq.question}
                  <ChevronDown size={13} strokeWidth={1.7} className="shrink-0 text-gray-400 transition-transform duration-200 group-open:rotate-180" />
                </summary>
                <p className="mt-2 border-t border-[#eee8dc] pt-2 text-xs leading-5 text-gray-500">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        
<div className="mt-6 flex justify-center">
  <Link
    href="/faq"
    className="inline-flex items-center gap-2 rounded-full border border-[#071B3A] bg-white px-6 py-2 text-[10px] font-bold uppercase tracking-wider text-[#071B3A] transition-colors duration-200 hover:bg-[#071B3A] hover:text-white"
  >
    View All Questions <ArrowRight size={14} />
  </Link>
</div></div>
      </section>
    </main>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-white" />}>
      <HomeContent />
    </Suspense>
  );
}

























































































































































































































