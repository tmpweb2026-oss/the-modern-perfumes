"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import HomeProductCard from "../components/HomeProductCard";

type Product = {
  _id: string;
  name: string;
  slug: string;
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
  bestSeller?: boolean;
  newArrival?: boolean;
  category: string;
};

export default function CategoryListing({
  products,
  categoryTitle,
  description,
}: {
  products: Product[];
  categoryTitle: string;
  description: string;
}) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const pageSize = 100;
  const [serverProducts, setServerProducts] = useState<Product[]>([]);
  const [serverTotal, setServerTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setIsLoading(true);

      const params = new URLSearchParams({
        page: String(page),
        search,
        sort,
        collection: categoryTitle,
        searchScope: "category",
      });

      try {
        const response = await fetch(
          `/api/catalog-listing?${params.toString()}`,
          { signal: controller.signal }
        );

        if (!response.ok) throw new Error("Unable to load products.");

        const data = await response.json();

        if (!data.success) {
          throw new Error(data.message || "Unable to load products.");
        }

        setServerProducts(data.products || []);
        setServerTotal(data.total || 0);
        setTotalPages(Math.max(1, data.totalPages || 1));
        setError("");
      } catch (err: any) {
        if (err.name !== "AbortError") {
          console.error("Category listing error:", err);
          setServerProducts([]);
          setError("Unable to load products. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }, search ? 350 : 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [page, search, sort, categoryTitle]);



  return (
    <main className="min-h-screen bg-white text-[#071B3A]">
      <section className="mx-auto max-w-[1400px] px-5 pb-16 pt-10 md:px-10">
        <div className="mb-8 flex items-center gap-1.5 text-[11px] text-gray-500">
          <Link href="/" className="transition hover:text-[#071B3A]">Home</Link>
          <span>/</span>
          <Link href="/products" className="transition hover:text-[#071B3A]">Products</Link>
          <span>/</span>
          <span className="text-[#071B3A]">{categoryTitle}</span>
        </div>

        <div className="mb-10 bg-[#071B3A] px-6 py-9 text-left md:px-12 md:py-12">
          <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.22em] text-[#D8A73B]">
            Catalog Collection
          </p>

          <h1 className="text-2xl font-medium tracking-wide text-white md:text-4xl">
            {categoryTitle}
          </h1>

          <p className="mt-3 max-w-xl text-xs leading-6 text-white/75 md:text-sm">
            {description}
          </p>
        </div>

        <div className="mb-8 flex flex-col gap-2 border border-gray-200 p-3 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:w-[280px]">
            <svg
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m16 16 4 4" />
            </svg>
            <input
              type="search"
              value={search}
              onChange={(event) => { setSearch(event.target.value); setPage(1); }}
              placeholder={`Search ${categoryTitle}...`}
              className="h-8 w-full border border-gray-200 bg-white pl-10 pr-4 text-xs text-[#071B3A] outline-none focus:border-[#071B3A]"
            />
          </div>

          <select
            value={sort}
            onChange={(event) => { setSort(event.target.value); setPage(1); }}
            className="h-9 w-full border border-gray-200 bg-white px-3 text-xs text-[#071B3A] outline-none focus:border-[#071B3A] md:w-[140px]"
          >
            <option value="newest">Newest Arrivals</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </div>

        <div className="mb-5 flex items-center justify-between">
          <p className="text-xs tracking-wide text-gray-500">
            Showing {serverTotal} products
          </p>
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="text-xs text-[#071B3A] underline underline-offset-4"
            >
              Clear Search
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="py-16 text-center text-sm text-gray-500">
            <span className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-[#D8A73B] border-t-transparent"></span>
            <p className="mt-3">Loading products...</p>
          </div>
        ) : error ? (
          <div className="border border-dashed border-gray-300 py-16 text-center text-sm text-red-600">
            {error}
          </div>
        ) : serverProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
            {serverProducts.map((product) => (
              <HomeProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="border border-dashed border-gray-300 py-16 text-center">
            <h2 className="text-xl font-medium text-[#071B3A]">
              No Products Found
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              {search
                ? "Try another search term."
                : "Products in this collection will appear here once published."}
            </p>
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
            <button type="button" disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="border border-[#071B3A] px-4 py-2 text-sm text-[#071B3A] disabled:opacity-40">
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((number) => (
              <button key={number} type="button" onClick={() => setPage(number)} className={`h-10 min-w-10 border px-3 text-sm ${page === number ? "border-[#071B3A] bg-[#071B3A] text-white" : "border-gray-300 text-[#071B3A] hover:border-[#071B3A]"}`}>
                {number}
              </button>
            ))}
            <button type="button" disabled={page === totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="border border-[#071B3A] px-4 py-2 text-sm text-[#071B3A] disabled:opacity-40">
              Next
            </button>
          </div>
        )}
      </section>
    </main>
  );
}