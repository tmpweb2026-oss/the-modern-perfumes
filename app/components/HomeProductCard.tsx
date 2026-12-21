"use client";

import Link from "next/link";

type ProductSize = {
  size: string;
  regularPrice?: number | null;
  salePrice?: number | null;
  image?: string;
  stock?: number;
};

type Product = {
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number;
  images?: string[];
  sizes?: ProductSize[];
  brand?: string;
  category?: string;
  bestSeller?: boolean;
  newArrival?: boolean;
  createdAt?: string | Date;
  rating?: number;
  reviewCount?: number;
};

export default function HomeProductCard({ product }: { product: Product }) {
  const selectedSize = product.sizes?.[0];
  const isNewArrival = !!product.createdAt && Date.now() - new Date(product.createdAt).getTime() < 7 * 24 * 60 * 60 * 1000;
  const badge = product.bestSeller ? "BEST SELLER" : isNewArrival ? "NEW ARRIVAL" : null;

  const image =
    selectedSize?.image ||
    product.images?.[0] ||
    "/images/logo.webp";

  const price =
    selectedSize?.salePrice ??
    selectedSize?.regularPrice ??
    product.price;

  const regularPrice =
    selectedSize?.regularPrice ??
    product.compareAtPrice ??
    0;

  const isOnSale = regularPrice > price && price > 0;

  const rating = Math.max(0, Math.min(5, product.rating ?? 0));

  const formatPrice = (amount: number) =>
    `PKR ${Number(amount || 0).toLocaleString("en-PK")}`;

  return (
    <Link href={`/products/${product.slug}`} className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-md border border-black bg-white transition-all duration-300 hover:border-[#D1D5DB] hover:shadow-[0_12px_35px_rgba(7,27,58,0.12)]">

      {/* PRODUCT IMAGE */}
      <div className="relative aspect-square w-full shrink-0 overflow-hidden bg-white">
        <img
          src={image}
          alt={product.name}
          className="block h-full w-full object-contain transition-transform duration-500 ease-out hover:scale-[1.05]"
        />

        {badge && (
          <span className="absolute left-3 top-3 z-10 rounded-full bg-[#B98B25] px-2.5 py-[4.5px] text-[9px] font-semibold uppercase tracking-[0.7px] text-white shadow-sm">
            {badge}
          </span>
        )}

        {isOnSale && (
          <span className={`absolute top-3 rounded-sm bg-[#071B3A] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white ${badge ? "right-3" : "left-3"}`}>
            Sale
          </span>
        )}
      </div>

      <div className="h-px w-full bg-[#E5E7EB]" />

      {/* PRODUCT DETAILS */}
      <div className="flex flex-1 flex-col bg-white px-3 pb-3 pt-2.5 sm:px-4">

        <p className="mb-1 text-[10px] font-semibold uppercase tracking-[1.3px] text-[#888888]">
          {product.brand || "Premium Collection"}
        </p>

        <h3 className="line-clamp-2 min-h-[36px] text-[13px] font-semibold leading-5 text-[#071B3A]">
          {product.name}
        </h3>

        {/* PRODUCT RATING */}
        <div className="mt-1.5 flex items-center gap-1">
          <div className="flex items-center" aria-label={`${rating} out of 5 stars`}>
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={star}
                className={`text-[14px] leading-none ${
                  rating >= star
                    ? "text-[#D8A73B]"
                    : rating >= star - 0.5
                      ? "text-[#D8A73B]"
                      : "text-[#D1D5DB]"
                }`}
              >
                {rating >= star
                  ? "★"
                  : rating >= star - 0.5
                    ? "★"
                    : "☆"}
              </span>
            ))}
          </div>

          {(product.reviewCount ?? 0) > 0 && (
            <span className="text-[10px] text-gray-500">
              ({product.reviewCount})
            </span>
          )}
        </div>

        {/* LIGHT DIVIDER */}
        <div className="mt-2 border-t border-[#071B3A]/10" />

        {/* PRICE */}
        <div className="mt-1.5 flex min-h-[26px] flex-wrap items-center gap-2">
          <span className="text-[14px] font-bold text-[#071B3A]">
            {formatPrice(price)}
          </span>

          {isOnSale && (
            <span className="text-xs text-gray-400 line-through">
              {formatPrice(regularPrice)}
            </span>
          )}

          {selectedSize && (
            <span className="text-[11px] text-[#888888]">
              / {selectedSize.size}
            </span>
          )}
        </div>

        {/* SELECT BUTTON */}
        <span
          className="mt-1.5 flex h-[32px] w-full items-center justify-center rounded-sm border border-[#071B3A] bg-transparent px-3 text-[10px] font-semibold uppercase tracking-[1.2px] text-[#071B3A] transition-all duration-300 hover:bg-[#071B3A] hover:text-white group-hover:bg-[#071B3A] group-hover:text-white"
        >
          SELECT OPTIONS
        </span>

      </div>
    </Link>
  );
}














