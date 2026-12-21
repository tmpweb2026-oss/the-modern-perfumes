"use client";

import { useEffect, useMemo, useState } from "react";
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
  manufacturer: string;
  category: string;
  productCode?: string;
  gender?: string;
  type?: string;
};

const CATEGORIES = [
  "French Designer Impressions",
  "Oriental Perfume Oils",
];

export default function ProductsListing({
  products,
  serverMode = false,
  initialBrand,
  initialManufacturer,
  initialSearch = "",
  pageTitle,
  brandImage,
  brandLogo,
}: {
  products: Product[];
  serverMode?: boolean;
  initialBrand: string;
  initialManufacturer: string;
  initialSearch?: string;
  pageTitle?: string;
  brandImage?: string;
  brandLogo?: string;
}) {
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState("All Categories");
  const [sort, setSort] = useState("newest");
  const [brand, setBrand] = useState(initialBrand);
  const [manufacturer, setManufacturer] = useState(initialManufacturer);
  const [gender, setGender] = useState("All Genders");
  const [fragranceType, setFragranceType] = useState("All Types");
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 100;
  const [serverProducts, setServerProducts] = useState<Product[]>([]);
  const [serverTotalPages, setServerTotalPages] = useState(1);
  const [serverManufacturers, setServerManufacturers] = useState<string[]>([]);
  const [serverFragranceTypes, setServerFragranceTypes] = useState<string[]>([]);
  const [serverError, setServerError] = useState("");
  const [isLoading, setIsLoading] = useState(serverMode);

  useEffect(() => {
    if (!serverMode) return;

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setIsLoading(true);
      const params = new URLSearchParams({
        page: String(currentPage),
        search,
        category: category === "All Categories" ? "" : category,
        brand,
        manufacturer,
        gender: gender === "All Genders" ? "" : gender,
        type: fragranceType === "All Types" ? "" : fragranceType,
        sort,
      });

      try {
        const response = await fetch(
          `/api/catalog-listing?${params.toString()}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Unable to load products");
        }

        const data = await response.json();

        if (!data.success) {
          throw new Error(data.message || "Unable to load products");
        }

        setServerProducts(data.products || []);
        setServerTotalPages(Math.max(1, data.totalPages || 1));
        setServerManufacturers(data.manufacturers || []);
        setServerFragranceTypes(data.fragranceTypes || []);
        setServerError("");
      } catch (error: any) {
        if (error.name !== "AbortError") {
          console.error("Catalog loading error:", error);
          setServerProducts([]);
          setServerError("Unable to load products. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, search ? 350 : 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [
    serverMode,
    currentPage,
    search,
    category,
    sort,
    brand,
    manufacturer,
    gender,
    fragranceType,
  ]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, category, sort, brand, manufacturer, gender, fragranceType]);
  const manufacturers = useMemo(() => serverMode ? serverManufacturers : [...new Set(products.map((p) => (p.manufacturer || "").trim()).filter(Boolean))].sort(), [serverMode, serverManufacturers, products]);
  const fragranceTypes = useMemo(() => serverMode ? serverFragranceTypes : [...new Set(products.map((p) => (p.type || "").trim()).filter(Boolean))].sort(), [serverMode, serverFragranceTypes, products]);

  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      const searchTerm = search.toLowerCase();

      const matchesSearch =
        product.name.toLowerCase().includes(searchTerm) ||
        (product.brand || "").toLowerCase().includes(searchTerm) ||
        (product.productCode || "").toLowerCase().includes(searchTerm) ||
        (product.manufacturer || "").toLowerCase().includes(searchTerm) ||
        (product.type || "").toLowerCase().includes(searchTerm);

      const matchesCategory =
        category === "All Categories" || product.category === category;

      const matchesBrand =
        !brand || (product.brand || "").trim().toLowerCase() === brand.trim().toLowerCase();

      const matchesManufacturer = !manufacturer || (product.manufacturer || "").trim().toLowerCase() === manufacturer.trim().toLowerCase();
      const matchesGender = gender === "All Genders" || (product.gender || "unisex") === (gender === "Both" ? "unisex" : gender.toLowerCase());
      const matchesType = fragranceType === "All Types" || (product.type || "").trim().toLowerCase() === fragranceType.toLowerCase();
      return matchesSearch && matchesCategory && matchesBrand && matchesManufacturer && matchesGender && matchesType;
    });

    if (sort === "price-low") {
      result = [...result].sort((a, b) => a.price - b.price);
    } else if (sort === "price-high") {
      result = [...result].sort((a, b) => b.price - a.price);
    } else if (sort === "name") {
      result = [...result].sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [products, search, category, sort, brand, manufacturer, gender, fragranceType]);

  const totalPages = serverMode ? serverTotalPages : Math.ceil(filteredProducts.length / productsPerPage);
  const paginatedProducts = serverMode ? serverProducts : filteredProducts.slice(
    (currentPage - 1) * productsPerPage,
    currentPage * productsPerPage
  );

  return (
    <main className="min-h-screen bg-white text-[#071B3A]">
      <section className="mx-auto max-w-[1400px] px-5 pb-16 pt-10 md:px-10">

        {pageTitle ? (
          <>
            {/* BRAND BREADCRUMB */}
            <div className="mb-8 flex items-center gap-1.5 text-[11px] text-gray-500">
              <Link href="/" className="transition hover:text-[#071B3A]">Home</Link>
              <span>/</span>
              <Link href="/brands" className="transition hover:text-[#071B3A]">Shop by Brand</Link>
              <span>/</span>
              <span className="text-[#071B3A]">{pageTitle}</span>
            </div>

            {/* BRAND HERO */}
            <div className="mb-10 text-center">
              <div className="mx-auto mb-[10px] flex h-[96px] w-[96px] items-center justify-center overflow-hidden rounded-full border border-gray-200 bg-white p-2">
                {brandLogo || brandImage ? (
                  <img
                    src={brandLogo || brandImage}
                    alt={`${pageTitle} logo`}
                    className="h-full w-full rounded-full object-contain"
                  />
                ) : (
                  <span className="text-xl font-medium tracking-wider text-[#071B3A]">
                    {pageTitle.split(" ").map((word) => word[0]).join("").slice(0, 2).toUpperCase()}
                  </span>
                )}
              </div>

              <h1 className="text-[19px] font-normal tracking-normal leading-tight text-[#071B3A] md:text-[31px]">
                {pageTitle}
              </h1>

              <div className="mx-auto mt-5 h-px w-[72px] bg-gradient-to-r from-transparent via-[#D8A73B] to-transparent"></div>

              <p className="mx-auto mt-4 max-h-[5rem] overflow-hidden max-w-2xl text-[13px] leading-5 text-gray-500 md:max-h-[3.75rem]">
                Discover the signature fragrances of {pageTitle}, featuring distinctive scents and captivating aromas. Explore the {pageTitle} collection and find a fragrance that matches your style.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/products"
                  className="inline-flex h-12 items-center justify-center bg-white px-9 text-sm font-bold text-[#071B3A] transition-all duration-300 hover:scale-[1.02] hover:bg-gray-50"
                >
                  Browse Catalog
                </Link>

                <Link
                  href="/brands"
                  className="inline-flex h-12 items-center justify-center rounded-md bg-[#071B3A] px-9 text-sm font-bold text-white transition-all duration-300 hover:scale-[1.02] hover:bg-[#102C50]"
                >
                  All Brands
                </Link>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* BREADCRUMB */}
            <div className="mb-8 flex items-center gap-1.5 text-[11px] text-gray-500">
              <Link href="/" className="transition hover:text-[#071B3A]">
                Home
              </Link>
              <span>/</span>
              <span className="text-[#071B3A]">All Products</span>
            </div>

            {/* PAGE HEADING */}
            <div className="mb-7 text-center">
              <p className="mb-2 text-[11px] sm:text-[10px] font-semibold uppercase tracking-[0.28em] text-[#D8A73B]">
                Curated Fragrances &amp; Packaging
              </p>

              <h1 className="text-[28px] font-medium tracking-wide text-[#071B3A] md:text-3xl">
                Our Complete Collection
              </h1>

              <div className="mx-auto mt-5 h-px w-[72px] bg-gradient-to-r from-transparent via-[#D8A73B] to-transparent"></div>
            </div>

            {manufacturer && (
          <div className="mb-4 flex items-center justify-between gap-3 border border-[#D8A73B]/30 bg-[#D8A73B]/5 px-4 py-3">
            <p className="text-xs text-gray-600">Showing manufacturer: <span className="font-semibold text-[#071B3A]">{manufacturer}</span></p>
            <button type="button" onClick={() => setManufacturer("")} className="shrink-0 text-xs font-semibold text-[#071B3A] underline underline-offset-4">Clear Manufacturer</button>
          </div>
        )}

        {brand && (
              <div className="mb-4 flex items-center justify-between gap-3 border border-[#D8A73B]/30 bg-[#D8A73B]/5 px-4 py-3">
                <p className="text-xs text-gray-600">
                  Showing brand: <span className="font-semibold text-[#071B3A]">{brand}</span>
                </p>
                <button
                  type="button"
                  onClick={() => setBrand("")}
                  className="shrink-0 text-xs font-semibold text-[#071B3A] underline underline-offset-4"
                >
                  Clear Brand
                </button>
              </div>
            )}
          </>
        )}
        {/* SEARCH AND FILTER BAR */}
        <div id={pageTitle ? "brand-catalog" : undefined} className={`${pageTitle ? "hidden " : ""}mb-8 flex flex-col gap-2 border border-gray-200 p-4 md:flex-row md:flex-nowrap md:items-center md:justify-between md:gap-2`}>

          {!pageTitle && (
            <>          {/* SEARCH */}
          <div className="relative w-full md:w-[269px] md:flex-none">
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
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by perfume name or SKU..."
              className="h-[30px] w-full border border-gray-200 bg-white pl-10 pr-4 text-xs text-[#071B3A] outline-none transition focus:border-[#071B3A]"
            />
          </div>

            </>
          )}
          <div className="flex w-full flex-col gap-2 md:w-auto md:flex-row md:flex-nowrap md:items-center md:gap-2">
          {/* CATEGORY */}
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="h-[30px] w-full border border-gray-200 bg-white px-3 text-[11px] text-gray-700 outline-none focus:border-[#071B3A] md:w-[141px]"
          >
            <option className="text-[11px] text-gray-700" value="All Categories">All Categories</option>
            {CATEGORIES.map((item) => (
              <option className="text-[11px] text-gray-700" key={item} value={item}>
                {item}
              </option>
            ))}
          </select>


          {/* MANUFACTURER */}
          <select value={manufacturer} onChange={(event) => setManufacturer(event.target.value)} className="h-[30px] w-full border border-gray-200 bg-white px-3 text-[11px] text-gray-700 outline-none focus:border-[#071B3A] md:w-[147px]">
            <option className="text-[11px] text-gray-700" value="">All Manufacturers</option>
            {manufacturers.map((item) => <option className="text-[11px] text-gray-700" key={item} value={item}>{item}</option>)}
          </select>


          {/* FRAGRANCE TYPE */}
          <select value={fragranceType} onChange={(event) => setFragranceType(event.target.value)} className="h-[30px] w-full border border-gray-200 bg-white px-3 text-[11px] text-gray-700 outline-none focus:border-[#071B3A] md:w-[141px]">
            <option className="text-[11px] text-gray-700" value="All Types">All Fragrance Types</option>
            {fragranceTypes.map((item) => <option className="text-[11px] text-gray-700" key={item} value={item}>{item}</option>)}
          </select>


          {/* GENDER */}
          <select value={gender} onChange={(event) => setGender(event.target.value)} className="h-[30px] w-full border border-gray-200 bg-white px-3 text-[11px] text-gray-700 outline-none focus:border-[#071B3A] md:w-[96px]">
            <option className="text-[11px] text-gray-700" value="All Genders">All Genders</option>
            <option className="text-[11px] text-gray-700" value="men">Men</option>
            <option className="text-[11px] text-gray-700" value="women">Women</option>
            <option className="text-[11px] text-gray-700" value="Both">Both</option>
          </select>


          {/* SORT */}
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            className="h-[30px] w-full border border-gray-200 bg-white px-3 text-[11px] text-gray-700 outline-none focus:border-[#071B3A] md:w-[121px]"
          >
            <option className="text-[11px] text-gray-700" value="newest">Newest Arrivals</option>
            <option className="text-[11px] text-gray-700" value="price-low">Price: Low to High</option>
            <option className="text-[11px] text-gray-700" value="price-high">Price: High to Low</option>
            <option className="text-[11px] text-gray-700" value="name">Name: A to Z</option>
          </select>
          </div>
        </div>

        {/* PRODUCT COUNT */}
        <div className="mb-6 hidden items-center justify-between">
          <p className="text-xs tracking-wide text-gray-500">
            Showing {filteredProducts.length} products
          </p>

          {(search || category !== "All Categories" || sort !== "newest" || brand || manufacturer) && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategory("All Categories");
                setSort("newest");
                setBrand("");
                setManufacturer("");
              }}
              className="text-xs text-[#071B3A] underline underline-offset-4"
            >
              Clear Filters
            </button>
          )}
        </div>

        {/* PRODUCTS */}
        {serverMode && isLoading ? (
          <div className="py-16 text-center text-sm text-gray-500">
            <span className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-[#D8A73B] border-t-transparent"></span>
            <p className="mt-3">Loading products...</p>
          </div>
        ) : serverMode && serverError ? (
          <div className="border border-dashed border-gray-300 py-16 text-center">
            <p className="text-sm text-red-600">{serverError}</p>
          </div>
        ) : paginatedProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
            {paginatedProducts.map((product) => (
              <HomeProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="border border-dashed border-gray-300 py-16 text-center">
            <h2 className="font-serif text-xl text-[#071B3A]">
              No Products Found
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Try changing your search or category.
            </p>
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((page) => page - 1)}
              className="border border-[#071B3A] px-4 py-2 text-sm text-[#071B3A] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={`h-10 min-w-10 border px-3 text-sm ${
                  currentPage === page
                    ? "border-[#071B3A] bg-[#071B3A] text-white"
                    : "border-gray-300 text-[#071B3A] hover:border-[#071B3A]"
                }`}
              >
                {page}
              </button>
            ))}
            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((page) => page + 1)}
              className="border border-[#071B3A] px-4 py-2 text-sm text-[#071B3A] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </section>
    </main>
  );
}

























