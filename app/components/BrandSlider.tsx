"use client";

import { useRef } from "react";
import Link from "next/link";
import { BRAND_LOGOS } from "@/lib/brand-logos";
import { ChevronLeft, ChevronRight } from "lucide-react";

type BrandSliderProps = {
  brands: string[];
  brandCounts: Record<string, number>;
};

export default function BrandSlider({ brands, brandCounts }: BrandSliderProps) {
  const sliderRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (!sliderRef.current) return;

    sliderRef.current.scrollBy({
      left: direction === "right" ? sliderRef.current.clientWidth * 0.85 : -sliderRef.current.clientWidth * 0.85,
      behavior: "smooth",
    });
  };

  return (
    <>
      <div className="mb-3 flex justify-end gap-2 sm:hidden">
        <button
          type="button"
          onClick={() => scroll("left")}
          aria-label="Previous brands"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#071B3A] bg-white text-[#071B3A] transition-colors hover:bg-[#071B3A] hover:text-white"
        >
          <ChevronLeft size={18} />
        </button>
        <button
          type="button"
          onClick={() => scroll("right")}
          aria-label="Next brands"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#071B3A] bg-white text-[#071B3A] transition-colors hover:bg-[#071B3A] hover:text-white"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div
        ref={sliderRef}
        className="-mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-4 sm:gap-5 lg:grid-cols-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:gap-6"
      >
        {brands.slice(0, 8).map((brand) => {
          const count = brandCounts[brand.trim().toLowerCase()] || 0;

          return (
            <Link
              key={brand}
              href={`/brands/${encodeURIComponent(brand)}`}
              aria-label={`Shop ${brand}, ${count} fragrances`}
              className="group flex min-h-[260px] min-w-0 flex-[0_0_66.6667%] snap-start flex-col overflow-hidden rounded-xl border border-black bg-white p-3 transition-colors duration-300 hover:border-transparent hover:shadow-[0_8px_24px_rgba(0,0,0,0.12)] sm:min-h-[305px] sm:w-auto sm:shrink sm:p-4 lg:min-h-[330px] lg:p-5"
            >
              <div className="flex h-[136px] shrink-0 lg:h-[145px] items-center justify-center rounded-md border border-gray-200 bg-[#F8F9FA]">
                <div className="flex h-[80px] w-[80px] shrink-0 lg:h-[88px] lg:w-[88px] items-center justify-center overflow-hidden rounded-full border border-gray-200 bg-white p-2 text-center transition-transform duration-300 group-hover:scale-110">
                  {BRAND_LOGOS[brand.toLowerCase().replace(/[^a-z0-9]/g, "")] ? (
                    <img
                      src={BRAND_LOGOS[brand.toLowerCase().replace(/[^a-z0-9]/g, "")]}
                      alt={`${brand} logo`}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <span className="break-words text-[10px] font-extrabold leading-tight text-[#071B3A]">
                      {brand}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-1 flex-col items-center justify-center px-2 py-3 text-center">
                <h3 className="text-[13px] font-semibold leading-5 text-[#071B3A] sm:text-[15px]">
                  {brand}
                </h3>
                <p className="mt-2 line-clamp-2 text-[10px] leading-5 text-gray-500 sm:text-[11px]">
                  Discover fragrances from {brand}, selected for their distinctive character and quality.
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-gray-200 px-1 pt-3">
                <span className="inline-flex items-center rounded-full border border-gray-200 bg-gray-100 px-2.5 py-1 text-[9px] font-medium text-gray-500 sm:text-[10px]">
                  {count} Fragrances
                </span>
                <span className="whitespace-nowrap text-[9px] font-semibold uppercase tracking-wider text-[#071B3A] transition-colors duration-300 group-hover:text-[#D8A73B] sm:text-[10px]">
                  Explore <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">&rarr;</span>
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}
