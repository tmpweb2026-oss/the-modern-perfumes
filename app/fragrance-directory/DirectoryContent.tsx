"use client";

import Link from "next/link";
import HomeProductCard from "@/app/components/HomeProductCard";
import { useMemo, useState } from "react";

type DirectoryProduct = {
  name: string;
  slug: string;
  brand: string;
  category: string;
  productCode: string;
  manufacturer: string;
  price: number;
  compareAtPrice: number;
  images: string[];
  sizes: {
    size: string;
    regularPrice: number | null;
    salePrice: number | null;
    image: string;
    stock: number;
  }[];
};

type Props = {
  products: DirectoryProduct[];
  brandNames: string[];
};

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export default function DirectoryContent({ products, brandNames }: Props) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [showBrands, setShowBrands] = useState(false);
  const [activeLetter, setActiveLetter] = useState("");

  const categories = [
    "French Designer Impressions",
    "Oriental Perfume Oils",
  ];

  const brands = useMemo(() => {
    const counts = new Map<string, number>();

    products.forEach((product) => {
      const key = product.brand.trim().toLowerCase();
      if (key) {
        counts.set(key, (counts.get(key) || 0) + 1);
      }
    });

    return brandNames.map(
      (name) => [name, counts.get(name.trim().toLowerCase()) ?? 0] as [string, number]
    );
  }, [products, brandNames]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === "All Categories" ||
        product.category === selectedCategory;

      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.brand.toLowerCase().includes(query) ||
        product.productCode.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [products, search, selectedCategory]);

  const groupedProducts = alphabet
    .map((letter) => ({
      letter,
      products: filteredProducts.filter(
        (product) => product.name.charAt(0).toUpperCase() === letter
      ),
    }))
    .filter((group) => group.products.length > 0);

  const categoryCount = (category: string) =>
    products.filter((product) => product.category === category).length;

  return (
    <main className="min-h-screen bg-white text-[#071B3A]">
      <div className="mx-auto max-w-[1400px] px-3 pb-16 pt-5 sm:px-6 sm:pt-6 md:px-10 lg:px-0">
        <nav className="flex items-center gap-2 text-[11px] text-[#9A9A9A]">
          <Link href="/" className="transition hover:text-[#071B3A]">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#555B63]">Fragrance Directory</span>
        </nav>

        <header className="mx-auto mb-10 mt-[68px] max-w-[760px] text-center sm:mt-[72px]">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#A9823F] sm:text-[11px]">
            ✧ Full Product Index &amp; Brand Directory
          </p>

          <h1 className="text-[36px] font-normal leading-tight tracking-[-0.035em] text-[#071B3A] sm:text-[44px]">
            Fragrance Directory
          </h1>

          <div className="mx-auto mt-5 h-px w-[66px] bg-[#B99A5B]" />

          <p className="mx-auto mt-5 max-w-[700px] text-[13px] leading-[1.9] text-[#62666B] sm:text-[14px]">
            Explore our collection of perfume impressions and oriental perfume oils.
            Browse published fragrances by name, brand or category and find your
            preferred scent with ease.
          </p>

          <div className="mx-auto mt-6 grid max-w-[604px] grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="flex min-h-[72px] flex-col items-center justify-center border border-[#E1E1E1] bg-white px-2 py-3">
              <span className="text-[20px] font-bold leading-none text-[#171B20]">
                2000+
              </span>
              <span className="mt-2 text-[9px] font-medium uppercase tracking-[0.07em] text-[#777D83]">
                Fragrances
              </span>
            </div>

            <div className="flex min-h-[72px] flex-col items-center justify-center border border-[#E1E1E1] bg-white px-2 py-3">
              <span className="text-[20px] font-bold leading-none text-[#171B20]">
                136
              </span>
              <span className="mt-2 text-[9px] font-medium uppercase tracking-[0.07em] text-[#777D83]">
                Brands &amp; Houses
              </span>
            </div>

            <div className="flex min-h-[72px] flex-col items-center justify-center border border-[#E1E1E1] bg-white px-2 py-3">
              <span className="text-[20px] font-bold leading-none text-[#171B20]">
                2
              </span>
              <span className="mt-2 text-[9px] font-medium uppercase tracking-[0.07em] text-[#777D83]">
                Core Categories
              </span>
            </div>

            <div className="flex min-h-[72px] flex-col items-center justify-center border border-[#E1E1E1] bg-white px-2 py-3">
              <span className="text-[20px] font-bold leading-none text-[#171B20]">
                100%
              </span>
              <span className="mt-2 text-[9px] font-medium uppercase tracking-[0.07em] text-[#777D83]">
                Auto Updated
              </span>
            </div>
          </div>
        </header>

        <section className="border border-[#DEDEDE] bg-white px-4 py-4 sm:px-[18px] sm:py-[18px]">
          <div className="flex flex-col gap-3 border-b border-[#EAEAEA] pb-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-[345px]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                className="absolute left-3 top-1/2 h-[15px] w-[15px] -translate-y-1/2 text-[#9AA0A6]"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m16 16 4 4" />
              </svg>

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by perfume name, brand, or SKU..."
                aria-label="Search fragrances"
                className="h-[34px] w-full border border-[#DEDEDE] bg-white pl-9 pr-3 text-[11px] text-[#333333] outline-none transition placeholder:text-[#92979D] focus:border-[#A9823F]"
              />
            </div>

            <div className="flex flex-wrap gap-1.5 lg:justify-end">
              <button
                type="button"
                onClick={() => setSelectedCategory("All Categories")}
                className={`min-h-[28px] px-3 text-[10px] font-semibold transition ${
                  selectedCategory === "All Categories"
                    ? "bg-[#071B3A] text-white"
                    : "bg-[#F4F5F6] text-[#343A40] hover:bg-[#E9EDF1]"
                }`}
              >
                All Categories ({products.length})
              </button>

              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`min-h-[28px] px-3 text-[10px] transition ${
                    selectedCategory === category
                      ? "bg-[#071B3A] font-semibold text-white"
                      : "bg-[#F4F5F6] text-[#343A40] hover:bg-[#E9EDF1]"
                  }`}
                >
                  {category} ({categoryCount(category)})
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-2 pt-3 sm:gap-x-2">
            <span className="mr-2 text-[9px] font-semibold uppercase tracking-[0.08em] text-[#92979D]">
              Jump To:
            </span>

            {alphabet.map((letter) => {
              const hasProducts = groupedProducts.some(
                (group) => group.letter === letter
              );

              return (
                <a
                  key={letter}
                  href={hasProducts && !showBrands ? `#letter-${letter}` : undefined}
                  aria-disabled={!hasProducts || showBrands}
                  onClick={(event) => {
                    if (!hasProducts || showBrands) {
                      event.preventDefault();
                      return;
                    }
                    setActiveLetter(letter);
                  }}
                  className={`flex h-[25px] min-w-[25px] items-center justify-center border px-1.5 text-[10px] font-semibold transition ${
                    activeLetter === letter
                      ? "border-[#071B3A] bg-[#071B3A] text-white"
                      : "border-[#E0E2E4] bg-white text-[#071B3A] hover:border-[#071B3A] hover:bg-[#071B3A] hover:text-white"
                  }`}
                >
                  {letter}
                </a>
              );
            })}

            <button
              type="button"
              onClick={() => document.getElementById("complete-brand-directory")?.scrollIntoView({ behavior: "smooth", block: "start" })}
              className={`ml-1 flex h-[25px] items-center justify-center border px-3 text-[10px] font-semibold transition ${
                showBrands
                  ? "border-[#071B3A] bg-[#071B3A] text-white"
                  : "border-[#E0E2E4] text-[#27313B] hover:border-[#A9823F] hover:bg-[#F8F5EF]"
              }`}
            >
              All Brands
            </button>
          </div>
        </section>

        {showBrands ? (
          <section id="all-brands" className="mt-8 scroll-mt-24">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#071B3A]">
                All Brands
              </h2>
              <span className="text-[11px] text-[#858B91]">
                {brands.length} brands
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {brands.map(([brand, count]) => (
                <div
                  key={brand}
                  className="flex items-center justify-between border border-[#E4E5E6] px-3 py-3 text-[12px]"
                >
                  <span className="text-[#343A40]">{brand}</span>
                  <span className="ml-2 text-[10px] text-[#92979D]">{count}</span>
                </div>
              ))}
            </div>
          </section>
        ) : (
          <section className="mt-8">
            {groupedProducts.length > 0 ? (
              <div className="space-y-6">
                {groupedProducts.map((group) => (
                  <section
                    key={group.letter}
                    id={`letter-${group.letter}`}
                    className="scroll-mt-24 overflow-hidden border border-[#071B3A]/15 bg-white"
                  >
                    <div className="flex items-center justify-between border-b border-[#071B3A]/10 bg-[#F8F9FB] px-5 py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#071B3A] text-sm font-bold text-white">
                          {group.letter}
                        </span>
                        <h2 className="text-[15px] font-semibold text-[#071B3A]">
                          Fragrances Starting With “{group.letter}”
                        </h2>
                      </div>
                      <span className="text-[10px] font-medium text-[#858B91]">
                        {group.products.length}{" "}
                        {group.products.length === 1 ? "Fragrance" : "Fragrances"}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-3 px-4 py-4 sm:grid-cols-2 lg:grid-cols-3">
                      {group.products.map((product) => {
                        const selectedSize =
                          product.sizes.find((size) => size.size === "1000g") ??
                          product.sizes[0];

                        const displayPrice =
                          selectedSize?.salePrice ??
                          selectedSize?.regularPrice ??
                          product.price;

                        return (
                          <Link
                            key={product.slug}
                            href={`/products/${product.slug}`}
                            className="flex min-h-[99px] flex-col justify-between border border-[#E5E7EB] bg-[#FCFCFC] px-3 py-3 transition-colors duration-200 hover:border-[#071B3A] hover:bg-white sm:px-3.5"
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <h3 className="text-[12px] font-semibold leading-5 text-[#071B3A]">
                                  {product.name}
                                </h3>
                                <span className="shrink-0 rounded bg-[#EEF2F7] px-2 py-1 text-[10px] font-semibold text-[#071B3A]">
                                  #{product.productCode || "N/A"}
                                </span>
                              </div>

                              <p className="mt-1.5 text-[10px] leading-4 text-[#62666B]">
                                {product.manufacturer || product.brand || "The Modern Perfumes"}
                                <span className="mx-2 text-[#A5A9AE]">•</span>
                                {product.category || "Fragrance"}
                              </p>
                            </div>

                            <div className="mt-3 flex items-center justify-between gap-2">
                              <p className="text-[11px] font-bold text-[#071B3A]">
                                {displayPrice > 0
                                  ? `PKR ${Number(displayPrice).toLocaleString("en-PK")}`
                                  : "Price on request"}
                                <span className="ml-1 text-[10px] font-normal text-[#777D83]">
                                  /Kg
                                </span>
                              </p>

                              <span className="shrink-0 text-[10px] font-semibold text-[#071B3A] transition-colors hover:text-[#A9823F]">
                                View Details <span aria-hidden="true">›</span>
                              </span>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </section>
                ))}
              </div>
            ) : (
              <div className="border border-[#E1E1E1] px-5 py-14 text-center">
                <h2 className="text-lg font-semibold text-[#071B3A]">
                  No Fragrances Found
                </h2>
                <p className="mt-2 text-sm text-[#777D83]">
                  Try another search or category.
                </p>
              </div>
            )}
          </section>
        )}

        <section id="complete-brand-directory" className="mt-12 border border-[#E5E7EB] bg-white p-4 sm:p-5">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="mb-1 text-[8px] font-semibold uppercase tracking-[0.16em] text-[#A9823F]">
                ✧ World-Renowned Perfume Houses
              </p>
              <h2 className="text-[23px] font-semibold text-[#343A40] sm:text-[26px]">
                Complete Brand Directory ({brands.length} Houses)
              </h2>
            </div>

            <Link
              href="/brands"
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#071B3A] px-4 py-2.5 text-[9px] font-semibold uppercase tracking-wide text-white transition-transform duration-200 hover:scale-[1.03] hover:bg-[#071B3A] sm:w-auto"
            >
              Browse Brand Showcase <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-6">
            {brands.map(([brand, count]) => (
              <Link
                key={brand}
                href={`/brands/${encodeURIComponent(brand)}`}
                className="flex min-h-[34px] items-center justify-between gap-2 border border-[#E8E8E8] bg-white px-2 py-2 text-[9px] text-[#343A40] transition-colors hover:border-[#071B3A] hover:bg-[#F8F9FB]"
              >
                <span className="min-w-0 truncate text-[10px] font-medium">{brand}</span>
                <span className="shrink-0 text-[8px] text-[#92979D]">({count})</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-5 w-full bg-[#071B3A] px-5 py-7 text-center sm:px-8 sm:py-9">
          <h2 className="mx-auto max-w-2xl text-[16px] font-normal leading-snug text-white sm:text-[18px]">
            Wholesale Perfume Oil Supply in Rawalpindi, Pakistan
          </h2>

          <p className="mx-auto mt-3 max-w-3xl text-[13px] leading-[1.5] text-[#AEB8C7] sm:text-[13px] text-center">
            <span className="sm:block">Explore premium designer impressions and oriental perfume oils in multiple sizes, crafted with care</span>
            <span>and attention to quality, for retailers, perfumers, attar artisans and fragrance lovers throughout Pakistan.</span>
          </p>

          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/products"
              className="inline-flex items-center justify-center h-[42px] w-[190px] shrink-0 rounded-md border border-white bg-white px-3 text-[10px] font-bold uppercase tracking-wide text-[#071B3A] transition-transform duration-200 hover:scale-[1.03]"
            >
              Browse Our Collection →
            </Link>

            <Link
              href="/contact"
              className="inline-flex items-center justify-center h-[42px] w-[190px] shrink-0 rounded-md border border-white bg-transparent px-3 text-[10px] font-bold uppercase tracking-wide text-white transition-transform duration-200 hover:scale-[1.03]"
            >
              Visit Store / Contact →
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}






























