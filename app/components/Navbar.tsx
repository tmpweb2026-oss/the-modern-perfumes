
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCart } from "./CartProvider";
import HomeProductCard from "./HomeProductCard";
import {
  Search,
  ShoppingBag,
  ChevronDown,
  Menu,
  X,
} from "lucide-react";

function WhatsAppIcon({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M20.52 3.48A11.87 11.87 0 0 0 12.05 0C5.46 0 .1 5.36.1 11.95c0 2.1.55 4.15 1.6 5.96L0 24l6.25-1.64a11.9 11.9 0 0 0 5.8 1.48h.01c6.59 0 11.95-5.36 11.95-11.95 0-3.2-1.24-6.2-3.49-8.41ZM12.05 21.8a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.71.97.99-3.62-.24-.37a9.83 9.83 0 0 1-1.51-5.24c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.9 6.99c0 5.45-4.44 9.89-9.93 9.89Zm5.43-7.4c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.47-2.4-1.49-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.14-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.21 5.08 4.5.71.31 1.27.5 1.7.64.71.23 1.36.2 1.87.12.57-.08 1.77-.72 2.02-1.42.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  );
}

const navLinks = [
  { name: "New Arrivals", href: "/new-arrivals" },
  { name: "Testimonials", href: "/testimonials" },
  { name: "Brands", href: "/brands" },
  { name: "Store", href: "/store" },
  { name: "Blog", href: "/blog" },
  { name: "Contact", href: "/contact" },
];

const categoryLinks = [
  {
    name: "French Designer Impressions",
    href: "/categories/french-designer-impressions",
  },
  {
    name: "Oriental Perfume Oils",
    href: "/categories/oriental-perfume-oils",
  },
];


type SearchProduct = {
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number;
  images?: string[];
  sizes?: {
    size: string;
    regularPrice?: number | null;
    salePrice?: number | null;
    image?: string;
    stock?: number;
  }[];
  brand?: string;
  category?: string;
  bestSeller?: boolean;
  newArrival?: boolean;
  rating?: number;
  reviewCount?: number;
  productCode?: string;
  manufacturer?: string;
  type?: string;
};

export default function Navbar() {
  const pathname = usePathname();
  const { openCart, cartItems } = useCart();
  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  const [cartHydrated, setCartHydrated] = useState(false);

  useEffect(() => {
    setCartHydrated(true);
  }, []);

  const [menuOpen, setMenuOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchProducts, setSearchProducts] = useState<SearchProduct[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);

  useEffect(() => {
    if (!searchOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;

    let cancelled = false;

    async function loadProducts() {
      setSearchLoading(true);
      try {
        const response = await fetch("/api/products");
        const data = await response.json();

        if (!cancelled) {
          setSearchProducts(
            Array.isArray(data.products) ? data.products : []
          );
        }
      } catch (error) {
        console.error("Search products error:", error);
        if (!cancelled) setSearchProducts([]);
      } finally {
        if (!cancelled) setSearchLoading(false);
      }
    }

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, [searchOpen]);

  const filteredSearchProducts = searchProducts.filter((product) => {
    const term = searchQuery.trim().toLowerCase();
    if (!term) return true;

    return [
      product.name,
      product.brand,
      product.productCode,
      product.manufacturer,
      product.category,
      product.type,
    ].some((value) => (value || "").toLowerCase().includes(term));
  });

  // Hide main website navbar on all admin pages
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return null;
  }

  const closeMenu = () => {
    setMenuOpen(false);
    setServicesOpen(false);
    setProductsOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-50 h-[75px] lg:h-[85px] relative bg-[#071B3A] shadow-md">
        <style>{`
          @keyframes navbarGoldLine {
            0% { width: 0%; opacity: 1; }
            85% { width: 100%; opacity: 1; }
            100% { width: 100%; opacity: 0; }
          }
        `}</style>
        <span
          key={pathname}
          className="pointer-events-none absolute left-0 top-0 z-[60] h-[4px] w-full"
          style={{
            background: "linear-gradient(90deg, transparent, #A87916, #C99A32, #A87916, transparent)",
            animation: "navbarGoldLine 700ms ease-in-out forwards",
          }}
        />
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-5 px-4 sm:px-10 lg:gap-3 lg:px-20">
          {/* Logo */}
          <Link
            href="/"
            onClick={closeMenu}
            className="relative h-[58px] w-[50px] lg:h-[68px] lg:w-[65px] shrink-0"
          >
            <Image
              src="/images/logo.webp"
              alt="The Modern Perfumes"
              fill
              priority
              sizes="(max-width: 1023px) 50px, 65px"
              className="object-contain"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden min-w-0 flex-1 items-center justify-center gap-6 lg:flex xl:gap-8">
            <div className="group relative shrink-0">
              <button
                type="button"
                className={`flex items-center gap-1.5 whitespace-nowrap pb-2 text-[14px] font-bold transition hover:text-[#D8A73B] ${
                  pathname.startsWith("/private-label") || pathname.startsWith("/red-label")
                    ? "text-[#D8A73B]"
                    : "text-[#D1D5DB]"
                }`}
              >
                Services
                <ChevronDown size={13} strokeWidth={1.7} />
              </button>
              <div className="invisible absolute left-0 top-full z-50 w-[220px] pt-3 opacity-0 transition duration-200 group-hover:visible group-hover:opacity-100">
                <div className="rounded-xl bg-white px-4 py-3 shadow-[0_8px_25px_rgba(0,0,0,0.22)]">
                  <div className="mb-3 flex items-center justify-between gap-2 border-b border-black pb-2">
                    <span className="text-[14px] font-bold text-[#071B3A]">
                      Services
                    </span>
                  </div>
                  <div className="flex flex-col gap-4 py-1">
                    <Link href="/contact" className="text-[12px] font-medium text-[#071B3A] transition hover:text-black">
                      Private Label
                    </Link>
                    <Link href="/contact" className="text-[12px] font-medium text-[#071B3A] transition hover:text-black">
                      Red Label
                    </Link>
                  </div>
                </div>
              </div>
            </div>
            <div className="group relative shrink-0">
              <Link
                href="/products"
                className={`group/link relative flex items-center gap-1.5 whitespace-nowrap pb-2 text-[14px] font-bold transition hover:text-[#D8A73B] after:absolute after:bottom-1 after:left-0 after:h-[1px] after:w-full after:origin-left after:scale-x-0 after:bg-[#C6A15B] after:transition-transform after:duration-300 ${pathname === "/products" || pathname.startsWith("/products/") ? "text-[#D8A73B] after:scale-x-0" : "text-[#D1D5DB]"}`}
              >
                Products
                <ChevronDown size={13} strokeWidth={1.7} />
              </Link>

              {/* Desktop Dropdown */}
              <div className="invisible absolute left-0 top-full z-50 w-[260px] pt-3 opacity-0 transition duration-200 group-hover:visible group-hover:opacity-100">
                <div className="rounded-xl bg-white px-4 py-3 shadow-[0_8px_25px_rgba(0,0,0,0.22)]">
                  <div className="mb-3 flex items-center justify-between border-b border-black pb-2">
                    <span className="text-[14px] font-bold text-[#071B3A]">
                      Categories
                    </span>

                    <Link
                      href="/products"
                      className="text-[12px] font-bold text-[#D8A73B] underline-offset-2 transition hover:underline hover:text-[#D8A73B]"
                    >
                      All {"\u2192"}
                    </Link>
                  </div>

                  <div className="flex flex-col gap-3">
                    {categoryLinks.map((category) => (
                      <Link
                        key={category.name}
                        href={category.href}
                        className="text-[12px] font-medium text-gray-600 transition-colors duration-150 hover:text-black"
                      >
                        {category.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className={`relative shrink-0 whitespace-nowrap pb-2 text-[14px] font-bold transition hover:text-[#D8A73B] after:absolute after:bottom-1 after:left-0 after:h-[1px] after:w-full after:origin-left after:scale-x-0 after:bg-[#C6A15B] after:transition-transform after:duration-300 ${pathname === link.href || pathname.startsWith(link.href + "/") ? "text-[#D8A73B] after:scale-x-0" : "text-[#D1D5DB]"}`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Desktop Right Icons */}
          <div className="hidden shrink-0 items-center gap-5 lg:flex">
            <button type="button" onClick={() => setSearchOpen(!searchOpen)} aria-label="Toggle search" className="text-[#D1D5DB] transition hover:text-[#D8A73B]">
              {searchOpen ? <X size={21} /> : <Search size={21} strokeWidth={1.6} />}
            </button>

            <button type="button" onClick={openCart} aria-label="Shopping Cart" className="inline-flex items-center justify-center text-[#D1D5DB] transition hover:text-[#D8A73B]"><span className="relative inline-flex items-center justify-center"><ShoppingBag size={21} strokeWidth={1.6} />{cartHydrated && cartCount > 0 && <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C6A15B] px-1 text-[9px] font-bold leading-none text-[#071B3A]">{cartCount}</span>}</span></button>

            <Link href="https://wa.me/923361110247" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"
              className="flex items-center gap-3 whitespace-nowrap text-[#D1D5DB] transition hover:text-[#25D366]"
            >
              <WhatsAppIcon size={21} />
              <span className="text-[14px] font-normal">WhatsApp</span>
            </Link>
          </div>

          {/* Mobile Right Icons */}
          <div className="flex items-center gap-5 text-white lg:hidden">
            <button type="button" onClick={() => setSearchOpen(!searchOpen)} aria-label="Toggle search" className="text-[#D1D5DB] transition hover:text-[#D8A73B]">
              {searchOpen ? <X size={19} /> : <Search size={19} strokeWidth={1.7} />}
            </button>

            <button type="button" onClick={openCart} aria-label="Shopping Cart" className="inline-flex items-center justify-center text-[#D1D5DB] transition hover:text-[#D8A73B]"><span className="relative inline-flex items-center justify-center"><ShoppingBag size={19} strokeWidth={1.7} />{cartHydrated && cartCount > 0 && <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C6A15B] px-1 text-[9px] font-bold leading-none text-[#071B3A]">{cartCount}</span>}</span></button>

            <Link href="https://wa.me/923361110247" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"
              className="text-[#D1D5DB] transition hover:text-[#25D366]"
            >
              <WhatsAppIcon size={20} />
            </Link>

            <button
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="text-[#D1D5DB] transition hover:text-[#D8A73B]"
            >
              <Menu size={25} />
            </button>
          </div>
        </div>

      </header>

      {searchOpen && (
        <div className="fixed inset-0 z-[200] flex h-dvh items-start justify-center overflow-hidden bg-black/55 px-2 py-2 text-[#071B3A] sm:px-4 sm:py-4 lg:px-6 lg:py-5">
          <div className="flex h-full w-full max-w-[1700px] flex-col overflow-hidden rounded-xl bg-white shadow-2xl sm:rounded-2xl">

            {/* SEARCH HEADER */}
            <div className="shrink-0 border-b border-gray-200 px-4 sm:px-7 lg:px-9">
              <div className="flex h-[56px] items-center gap-3 sm:h-[62px]">
                <form
                  onSubmit={(event) => event.preventDefault()}
                  className="relative flex min-w-0 flex-1 items-center"
                >
                  <Search size={21} className="shrink-0 text-gray-400" />
                  <input
                    autoFocus
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Search by perfume name, brand or SKU..."
                    className="h-full w-full border-0 bg-transparent px-3 text-sm text-[#071B3A] outline-none ring-0 placeholder:text-gray-400 focus:border-0 focus:outline-none focus:ring-0 sm:text-base"
                  />
                </form>

                <button
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    setSearchQuery("");
                  }}
                  aria-label="Close search"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#071B3A] transition hover:bg-gray-100"
                >
                  <X size={24} />
                </button>
              </div>
            </div>

            {/* PRODUCTS SECTION */}
            <div className="min-h-0 flex-1 overflow-y-auto bg-[#F9FAFB] px-4 py-5 sm:px-7 sm:py-6 lg:px-9">
              <div className="mx-auto max-w-[1600px]">
                <div className="mb-5 flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    {searchQuery.trim() ? "Search Results" : "All Products"}
                  </p>
                  {!searchLoading && (
                    <p className="text-xs text-gray-500">
                      {filteredSearchProducts.length} Products
                    </p>
                  )}
                </div>

                {searchLoading ? (
                  <div className="py-20 text-center text-sm text-gray-500">
                    Loading products...
                  </div>
                ) : filteredSearchProducts.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 xl:grid-cols-5">
                    {filteredSearchProducts.map((product) => (
                      <HomeProductCard
                        key={product.slug}
                        product={product}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="py-20 text-center">
                    <p className="text-base font-semibold text-[#071B3A]">
                      No products found
                    </p>
                    <p className="mt-2 text-sm text-gray-500">
                      Try another perfume name, brand or SKU.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Full Screen Mobile Menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-[100] flex h-dvh flex-col bg-[#071B3A] lg:hidden">
          {/* Menu Header */}
          <div className="flex h-[70px] shrink-0 items-center justify-between border-b border-white/10 bg-[#102C50] px-4">
            <Link
              href="/"
              onClick={closeMenu}
              className="flex items-center gap-3"
            >
              <div className="relative h-[46px] w-[42px]">
                <Image
                  src="/images/logo.webp"
                  alt="The Modern Perfumes"
                  fill
                  sizes="42px"
                  className="object-contain"
                />
              </div>

              <span className="text-[14px] font-extrabold text-white">
                The Modern Perfumes
              </span>
            </Link>

            <button
              onClick={closeMenu}
              aria-label="Close menu"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <X size={20} />
            </button>
          </div>

          {/* Menu Pages */}
          <div className="flex-1 overflow-y-auto px-4">
            <div className="border-b border-white/10">
              <div className="flex items-center justify-between">
                <span className="py-4 text-[14px] font-bold text-white">
                  Services
                </span>

                <button
                  onClick={() => setServicesOpen(!servicesOpen)}
                  aria-label="Toggle services"
                  className="p-2 text-white"
                >
                  <ChevronDown
                    size={18}
                    className={`transition-transform duration-200 ${
                      servicesOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </div>

              {servicesOpen && (
                <div className="mx-auto mb-4 w-[calc(100%-12px)] max-w-[324px] rounded-xl bg-white px-4 py-[18px] shadow-[0_8px_25px_rgba(0,0,0,0.28)]">
                  <div className="mb-5 flex items-center justify-between gap-2 border-b border-black pb-3">
                    <span className="text-[12px] font-bold tracking-[0.5px] text-[#071B3A]">
                      EXPLORE OUR SERVICES
                    </span>
                    <span className="shrink-0 rounded-full bg-[#071B3A]/[0.07] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wide text-[#071B3A]">
                      Services
                    </span>
                  </div>

                  <div className="flex flex-col gap-5">
                    <Link href="/contact" onClick={closeMenu} className="text-[13px] font-medium text-black transition-colors duration-150 hover:text-gray-700">
                      Private Label
                    </Link>
                    <Link href="/contact" onClick={closeMenu} className="text-[13px] font-medium text-black transition-colors duration-150 hover:text-gray-700">
                      Red Label
                    </Link>
                  </div>
                </div>
              )}
            </div>
            <div className="border-b border-white/10">
              <div className="flex items-center justify-between">
                <Link
                  href="/products"
                  onClick={closeMenu}
                  className="py-4 text-[14px] font-bold text-white"
                >
                  Products & Collections
                </Link>

                <button
                  onClick={() => setProductsOpen(!productsOpen)}
                  aria-label="Toggle products"
                  className="p-2 text-white"
                >
                  <ChevronDown
                    size={18}
                    className={`transition-transform duration-200 ${
                      productsOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </div>

              {/* Mobile Products Card */}
              {productsOpen && (
                <div className="mx-auto mb-4 w-[calc(100%-12px)] max-w-[324px] rounded-xl bg-white px-4 py-[18px] shadow-[0_8px_25px_rgba(0,0,0,0.28)]">
                  <div className="mb-5 flex items-center justify-between gap-2 border-b border-black pb-3">
                    <Link
                      href="/products"
                      onClick={closeMenu}
                      className="text-[12px] font-bold tracking-[0.5px] text-[#071B3A] transition hover:text-black"
                    >
                      EXPLORE ALL PRODUCTS
                    </Link>

                    <span className="shrink-0 rounded-full bg-[#071B3A]/[0.07] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wide text-[#071B3A]">
                      Catalog
                    </span>
                  </div>

                  <div className="flex flex-col gap-5">
                    {categoryLinks.map((category) => (
                      <Link
                        key={category.name}
                        href={category.href}
                        onClick={closeMenu}
                        className="text-[13px] font-medium text-black transition-colors duration-150 hover:text-gray-700"
                      >
                        {category.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Other Pages */}
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={closeMenu}
                className={`block border-b py-4 text-[14px] font-bold transition hover:text-[#D8A73B] ${pathname === link.href || pathname.startsWith(link.href + "/") ? "border-[#C6A15B] text-[#D8A73B]" : "border-white/10 text-white"}`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Bottom Buttons */}
          <div className="shrink-0 border-t border-white/10 bg-[#071B3A] px-4 pb-5 pt-4">
            <button type="button" onClick={() => { closeMenu(); openCart(); }} className="flex h-[46px] w-full items-center justify-center gap-2 rounded-md border border-white/30 text-[14px] font-bold uppercase tracking-wide text-white transition hover:bg-white/10"><ShoppingBag size={16} />View Cart</button>

            <Link href="https://wa.me/923361110247" target="_blank" rel="noopener noreferrer" onClick={closeMenu}
              className="mt-2 flex h-[46px] items-center justify-center gap-2 rounded-md bg-[#25D366] text-[14px] font-bold uppercase tracking-wide text-white transition hover:bg-[#20BD5A]"
            >
              <WhatsAppIcon size={18} />
              Order on WhatsApp
            </Link>
          </div>
        </div>
      )}
    </>
  );
}








