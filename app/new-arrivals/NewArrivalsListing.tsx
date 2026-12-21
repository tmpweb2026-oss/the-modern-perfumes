"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import HomeProductCard from "../components/HomeProductCard";

type Product = {
  _id: string;
  name: string;
  slug: string;
  productCode?: string;
  price: number;
  compareAtPrice?: number;
  images: string[];
  sizes: {
    size: string;
    regularPrice?: number | null;
    salePrice?: number | null;
    image?: string;
    stock?: number;
  }[];
  brand: string;
  category: string;

  bestSeller?: boolean;
  newArrival?: boolean;
  createdAt?: string;};

const CATEGORIES = [
  "French Designer Impressions",
  "Oriental Perfume Oils",
];

const PAGE_SIZE = 100;

export default function NewArrivalsListing() {
  const [search, setSearch] = useState("");
  const [brand, setBrand] = useState("All Brands");
  const [category, setCategory] = useState("All Releases");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const [products, setProducts] = useState<Product[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [categories, setCategories] = useState<Record<string, number>>({});
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({
          page: String(page),
          search,
          brand,
          category,
          sort,
        });

        const response = await fetch(
          `/api/new-arrivals?${params.toString()}`,
          {
            signal: controller.signal,
            cache: "no-store",
          }
        );

        if (!response.ok) {
          throw new Error("Unable to load new arrivals");
        }

        const data = await response.json();

        if (!data.success) {
          throw new Error(data.message || "Request failed");
        }

        setProducts(data.products || []);
        setBrands(data.brands || []);
        setCategories(data.categories || {});
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);

        if (page > (data.totalPages || 1)) {
          setPage(data.totalPages || 1);
        }
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") {
          console.error("New Arrivals loading error:", error);
          setError("Unable to load new arrivals. Please try again.");
          setProducts([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, search ? 350 : 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, brand, category, sort, page]);

  const currentPage = page;
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const visibleProducts = products;

  const changeFilter = (callback: () => void) => {
    callback();
    setPage(1);
  };

  return (
    <main className="min-h-screen bg-white text-[#071B3A]">
      <section className="mx-auto max-w-[1400px] px-5 pb-16 pt-8 md:px-10">

        {/* BREADCRUMB */}
        <div className="mb-8 flex items-center gap-1.5 text-[11px] text-gray-500">
          <a href="/" className="transition hover:text-[#071B3A]">Home</a>
          <span>/</span>
          <span className="text-[#071B3A]">New Arrivals</span>
        </div>

        {/* PAGE HEADING */}
        <div className="mb-10 text-center">
          <p className="mb-2 text-[12px] sm:text-[11px] lg:text-[14px] font-semibold uppercase tracking-[0.28em] text-[#D8A73B]">
            ✦ Artisanal Releases & Fresh<br className="sm:hidden" />Arrivals ✦
          </p>
          <h1 className="text-2xl font-medium tracking-wide text-[#071B3A] md:text-3xl lg:text-[38px]">
            New Arrivals
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-[11px] leading-5 text-gray-500 lg:text-[13px] lg:leading-7">
            <span>Discover our latest additions, featuring carefully selected fragrances</span>
            <br className="sm:hidden" />
            <span> from our premium collections.</span>
            <br className="hidden sm:block" />
            <span className="sm:block">Sadiqabad, Rawalpindi</span>
          </p>
          <div className="mx-auto mt-3 h-px w-[90px] bg-gradient-to-r from-transparent via-[#D8A73B] to-transparent" />
        </div>

        {/* CATEGORY TABS */}
        <div className="mb-6 flex flex-nowrap items-center gap-3 overflow-x-auto border-b border-gray-200 pb-4 text-[11px]">
          <button
            type="button"
            onClick={() => changeFilter(() => setCategory("All Releases"))}
            className={`rounded-full border px-4 py-1 whitespace-nowrap transition ${
              category === "All Releases"
                ? "border-[#E5E7EB] bg-[#071B3A] font-semibold text-[#D8A73B]"
                : "border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#071B3A] hover:text-[#D8A73B]"
            }`}
          >
            All Releases ({total})
          </button>

          {CATEGORIES.map((item) => {
            const count = (categories[item] || 0);

            return (
              <button
                key={item}
                type="button"
                onClick={() => changeFilter(() => setCategory(item))}
                className={`rounded-full border px-4 py-1 whitespace-nowrap transition ${
                  category === item
                    ? "border-[#E5E7EB] bg-[#071B3A] font-semibold text-[#D8A73B]"
                    : "border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#071B3A] hover:text-[#D8A73B]"
                }`}
              >
                {item} ({count})
              </button>
            );
          })}
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="mb-8 flex flex-col gap-2 border border-gray-200 p-4 md:flex-row md:items-center md:justify-between md:gap-3">
          <div className="relative w-full md:w-[330px] md:flex-none">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={search}
              onChange={(event) =>
                changeFilter(() => setSearch(event.target.value))
              }
              placeholder="Search by name or SKU..."
              className="h-8 w-full border border-gray-200 bg-white pl-10 pr-4 text-xs text-[#071B3A] outline-none transition focus:border-[#071B3A]"
            />
          </div>
          <div className="flex w-full flex-col gap-2 md:w-auto md:flex-row md:items-center md:gap-3">
            <select
              value={brand}
              onChange={(event) =>
                changeFilter(() => setBrand(event.target.value))
              }
              className="h-8 w-full border border-gray-200 bg-white px-3 text-xs text-[#071B3A] outline-none focus:border-[#071B3A] md:w-[160px]"
            >
              <option value="All Brands">All Brands ({brands.length})</option>
              {brands.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>

            <select
              value={category}
              onChange={(event) =>
                changeFilter(() => setCategory(event.target.value))
              }
              className="h-8 w-full border border-gray-200 bg-white px-3 text-xs text-[#071B3A] outline-none focus:border-[#071B3A] md:w-[200px]"
            >
              <option value="All Releases">All Categories</option>
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>

            <select
              value={sort}
              onChange={(event) =>
                changeFilter(() => setSort(event.target.value))
              }
              className="h-8 w-full border border-gray-200 bg-white px-3 text-xs text-[#071B3A] outline-none focus:border-[#071B3A] md:w-[140px]"
            >
              <option value="newest">Newest Releases</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>
        </div>

        {/* PRODUCT COUNT */}
        <div className="mb-5 flex items-center justify-between text-xs text-gray-500">
          <p>
            Showing {total === 0 ? 0 : startIndex + 1}–
            {Math.min(startIndex + PAGE_SIZE, total)} of{" "}
            {total} new arrivals
          </p>
          {(search || brand !== "All Brands" || category !== "All Releases" || sort !== "newest") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setBrand("All Brands");
                setCategory("All Releases");
                setSort("newest");
                setPage(1);
              }}
              className="text-[#071B3A] underline underline-offset-4"
            >
              Clear Filters
            </button>
          )}
        </div>

        {/* PRODUCTS */}
        {loading ? (
          <div className="py-16 text-center text-sm text-gray-500">
            Loading new arrivals...
          </div>
        ) : error ? (
          <div className="border border-dashed border-red-200 py-16 text-center">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        ) : visibleProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
            {visibleProducts.map((product) => (
              <HomeProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="border border-dashed border-gray-300 py-16 text-center">
            <h2 className="font-serif text-xl text-[#071B3A]">
              No New Arrivals Found
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Try changing your search or filters.
            </p>
          </div>
        )}

        {/* PAGINATION */}
        {!loading && totalPages > 1 && (
          <div className="mt-12 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="h-9 border border-gray-200 px-3 text-xs text-[#071B3A] transition hover:border-[#071B3A] disabled:cursor-not-allowed disabled:opacity-40"
            >
              ‹
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((number) => (
              <button
                key={number}
                type="button"
                onClick={() => setPage(number)}
                className={`h-9 min-w-9 border px-3 text-xs transition ${
                  currentPage === number
                    ? "border-[#071B3A] bg-[#071B3A] text-white"
                    : "border-gray-200 text-[#071B3A] hover:border-[#071B3A]"
                }`}
              >
                {number}
              </button>
            ))}

            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="h-9 border border-gray-200 px-3 text-xs text-[#071B3A] transition hover:border-[#071B3A] disabled:cursor-not-allowed disabled:opacity-40"
            >
              ›
            </button>
          </div>
        )}
      </section>
    </main>
  );
}








