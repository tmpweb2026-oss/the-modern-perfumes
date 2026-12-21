"use client";
import { Fragment } from "react";

import { useEffect, useState } from "react";
import { useCart } from "../../components/CartProvider";
import Link from "next/link";
import HomeProductCard from "../../components/HomeProductCard";

type ProductSize = {
  size: string;
  regularPrice?: number | null;
  salePrice?: number | null;
  image?: string;
  stock?: number;
};

type RelatedProduct = {
  _id: string;
  name: string;
  slug: string;
  price?: number;
  compareAtPrice?: number;
  images?: string[];
  sizes?: ProductSize[];
  brand?: string;
  category?: string;
  bestSeller?: boolean;
  newArrival?: boolean;
};

type ProductData = {
  _id: string;
  name: string;
  slug: string;
  productCode?: string;
  description?: string;
  longDescription?: string;
  fragranceProfile?: string;
  fragranceIntroduction?: string;
  topNotes?: string;
  middleNotes?: string;
  baseNotes?: string;
  mainAccords?: string[];
  price?: number;
  compareAtPrice?: number;
  images?: string[];
  sizes?: ProductSize[];
  category?: string;
  brand?: string;
  type?: string;
  gender?: string;
  genderOther?: string;
  manufacturer?: string;
  stock?: number;
};


function parseFragranceProfile(value?: string) {
  if (!value?.trim()) return [];

  const normalized = value
    .replace(/\r/g, "")
    .replace(/^[ \t]*#{1,6}[ \t]*/gm, "")
    .replace(/\*\*/g, "")
    .replace(/[ \t]+Main Accords\s*:?/i, "\nMain Accords:\n");

  const accordMatch = normalized.match(/(?:^|\n)\s*Main Accords\s*:\s*([\s\S]*)$/i);

  const sections: { label: string; content: string }[] = [];
  const introduction = accordMatch
    ? normalized.slice(0, accordMatch.index).trim()
    : normalized.trim();

  if (introduction) {
    sections.push({
      label: "Fragrance Introduction",
      content: introduction.replace(/[ \t]{2,}/g, " ").replace(/\n+/g, " ").trim()
    });
  }

  if (accordMatch?.[1]?.trim()) {
    sections.push({
      label: "Main Accords",
      content: accordMatch[1]
        .split(/[\n,;]+/)
        .map(item => item.trim())
        .filter(Boolean)
        .join("\n")
    });
  }

  return sections;
}
type DescriptionBlock = {
  type: "note" | "heading" | "paragraph" | "list" | "wholesale";
  text?: string;
  items?: string[];
};

function parseProductDescription(value?: string): DescriptionBlock[] {
  const content = (value || "")
    .replace(/\\\s*\r?\n/g, "\n")
    .trim();

  if (!content) {
    return [{ type: "note", text: "Explore this fragrance at The Modern Perfumes." }];
  }

  const blocks: DescriptionBlock[] = [];
  const chunks = content.split(/\n\s*\n/).map(part => part.trim()).filter(Boolean);
  let firstParagraph = true;
  let wholesaleSection = false;

  for (const chunk of chunks) {
    const lines = chunk.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
    if (!lines.length) continue;

    if (wholesaleSection) {
      const lastBlock = blocks[blocks.length - 1];
      if (lastBlock?.type === "wholesale") lastBlock.text = (lastBlock.text || "") + "\n" + lines.join("\n");
      continue;
    }
    const cleanFirst = lines[0].replace(/^#{1,3}\s*/, "").replace(/:$/, "").trim();
    const isMarkdownHeading = /^#{1,3}\s+/.test(lines[0]);
    const isWholesaleHeading = /^(Wholesale Information|Commercial Wholesale Specifications)$/i.test(cleanFirst);
    const isOlfactoryHeading = /^(Olfactory Architecture and Scent Progression|Formulation Guidelines and Perfumery Dilution|Thermal Stability & Performance)$/i.test(cleanFirst);
    const isColonHeading = /^.{2,70}:$/.test(lines[0]);
    const isPlainHeading =
      lines.length === 1 &&
      cleanFirst.length <= 70 &&
      !/[.!?]$/.test(cleanFirst) &&
      /^[A-Z0-9]/.test(cleanFirst) &&
      cleanFirst.split(/\s+/).length <= 10;

    if (isMarkdownHeading || isColonHeading || isPlainHeading || isOlfactoryHeading || isWholesaleHeading) {
      const heading = cleanFirst;
      firstParagraph = false;
      wholesaleSection = /wholesale information|commercial wholesale specifications/i.test(heading);

      if (wholesaleSection) {
        blocks.push({ type: "wholesale", text: heading });
      } else {
        blocks.push({ type: "heading", text: heading });
      }

      const remaining = lines.slice(1);
      if (wholesaleSection && remaining.length) {
        const lastBlock = blocks[blocks.length - 1];
        lastBlock.text = (lastBlock.text || "") + "\n" + remaining.join("\n");
        continue;
      }
      if (remaining.length) {
        const items = remaining.map(line => line.replace(/^[-*â€¢]\s+/, ""));
        const shouldBeList =
          items.every(line => /^[-*â€¢]\s+/.test(remaining[items.indexOf(line)]) || /^[^:]{2,70}:\s*\S/.test(line));

        if (shouldBeList) {
          blocks.push({ type: "list", items });
        } else {
          blocks.push({ type: "paragraph", text: remaining.join("\n") });
        }
      }
      continue;
    }

    const bulletLines = lines.filter(line => /^[-*â€¢]\s+/.test(line));
    const otherLines = lines.filter(line => !/^[-*â€¢]\s+/.test(line));

    if (bulletLines.length) {
      if (otherLines.length) {
        blocks.push({
          type: firstParagraph ? "note" : "paragraph",
          text: otherLines.join("\n")
        });
        firstParagraph = false;
      }

      blocks.push({
        type: "list",
        items: bulletLines.map(line => line.replace(/^[-*â€¢]\s+/, ""))
      });
      continue;
    }

    const allAreLabelValues = lines.every(line => /^[^:]{2,70}:\s*\S/.test(line));

    if (allAreLabelValues) {
      blocks.push({ type: "list", items: lines });
      continue;
    }

    blocks.push({
      type: firstParagraph ? "note" : "paragraph",
      text: lines.join("\n")
    });
    firstParagraph = false;
  }

  return blocks;
}
type ProductReview = {
  _id: string;
  customerName: string;
  rating: number;
  review: string;
  createdAt: string;
};

export default function ProductDetail({ product, relatedProducts = [] }: { product: ProductData; relatedProducts?: RelatedProduct[] }) {
  const { addItem } = useCart();
  const sizes = product.sizes || [];
  const [selectedSize, setSelectedSize] = useState<ProductSize | null>(
    sizes[0] || null
  );
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [activeTab, setActiveTab] = useState("description");
  const [rating, setRating] = useState(5);
  const [reviewName, setReviewName] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");
  const fragranceProfileBase = product.fragranceProfile || [
    product.fragranceIntroduction ? "Fragrance Introduction:\n" + product.fragranceIntroduction : "",
    product.topNotes ? "Top Notes:\n" + product.topNotes : "",
    product.middleNotes ? "Middle Notes:\n" + product.middleNotes : "",
    product.baseNotes ? "Base Notes:\n" + product.baseNotes : ""
  ].filter(Boolean).join("\n\n");

  const fragranceProfileText = [
    fragranceProfileBase,
    product.mainAccords?.length && !/\bMain Accords\b/i.test(fragranceProfileBase)
      ? "Main Accords:\n" + product.mainAccords.join(", ")
      : ""
  ].filter(Boolean).join("\n\n");
  const fragranceSections = parseFragranceProfile(fragranceProfileText);
  console.log('FRAGRANCE DEBUG:', { fragranceProfileText, fragranceSections });


  useEffect(() => {
    let cancelled = false;

    const loadReviews = async () => {
      try {
        setReviewLoading(true);

        const response = await fetch(
          `/api/reviews?productId=${encodeURIComponent(product._id)}`
        );
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load reviews.");
        }

        if (!cancelled) {
          setReviews(data.reviews || []);
        }
      } catch (error) {
        console.error("Load reviews error:", error);
      } finally {
        if (!cancelled) {
          setReviewLoading(false);
        }
      }
    };

    loadReviews();

    return () => {
      cancelled = true;
    };
  }, [product._id]);

  const gallery = Array.from(
    new Set([
      ...(selectedSize?.image ? [selectedSize.image] : []),
      ...(product.images || []),
    ].filter(Boolean))
  );

  const currentImage = gallery[activeImage] || gallery[0];
  const regularPrice = selectedSize?.regularPrice ?? product.price ?? 0;
  const salePrice = selectedSize?.salePrice;
  const currentPrice =
    salePrice && salePrice > 0 ? salePrice : regularPrice;
  const oldPrice =
    salePrice && salePrice > 0 && salePrice < regularPrice
      ? regularPrice
      : product.compareAtPrice || 0;
  const availableStock = selectedSize
    ? selectedSize.stock ?? 0
    : product.stock ?? 0;

  const formatPrice = (value: number) =>
    `PKR ${Number(value || 0).toLocaleString("en-PK")}`;

  const saveCart = (buyNow: boolean) => {
    if (selectedSize && availableStock < 1) {
      alert("Sorry, this size is currently out of stock.");
      return;
    }

    addItem({
      productId: product._id,
      name: product.name,
      slug: product.slug,
      image: currentImage || "",
      size: selectedSize?.size || "",
      price: currentPrice,
      quantity,
      subtotal: currentPrice * quantity,
    }, buyNow);
  };
  const sendReview = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (reviewSubmitting) return;

    setReviewSubmitting(true);
    setReviewMessage("");

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId: product._id,
          customerName: reviewName,
          rating,
          review: reviewText,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to submit your review.");
      }

      setReviews((previous) => [data.review, ...previous]);
      setReviewName("");
      setReviewText("");
      setRating(5);
      setReviewMessage("Thank you! Your review is submitted and awaiting admin approval.");
    } catch (error) {
      setReviewMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setReviewSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-white text-[#071B3A]">
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        <nav className="mb-0 flex flex-wrap items-center gap-2.5 text-[11px] text-gray-500">
          <Link href="/" className="text-[11px] font-normal text-gray-500 transition hover:text-[#071B3A]">Home</Link>
          <span>/</span>
          <Link href="/products" className="text-[11px] font-normal text-gray-500 transition hover:text-[#071B3A]">Products</Link>
          {product.category && (
            <>
              <span>/</span>
              <Link
                href={product.category === "French Designer Impressions"
                  ? "/categories/french-designer-impressions"
                  : "/categories/oriental-perfume-oils"}
                className="text-[11px] font-normal text-gray-500 transition hover:text-[#071B3A]"
              >
                {product.category === "other" ? "Other" : product.category}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-[11px] font-normal text-black">{product.name}</span>
        </nav>

        <section className="mt-[50px] grid gap-9 lg:grid-cols-2 lg:gap-14">
          <div>
            <div className="flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-[#F7F7F7]">
              {currentImage ? (
                <img
                  src={currentImage}
                  alt={product.name}
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="text-sm text-gray-400">Product image</div>
              )}
            </div>

            {gallery.length > 1 && (
              <div className="mt-4 flex gap-3 overflow-x-auto">
                {gallery.map((image, index) => (
                  <button
                    key={image}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    className={`h-20 w-20 shrink-0 overflow-hidden border-2 bg-[#F7F7F7] ${
                      activeImage === index
                        ? "border-[#D8A73B]"
                        : "border-gray-200"
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                      className="h-full w-full object-contain"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              {product.brand && (
                <Link
                  href={`/brands/${product.brand.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`}
                  className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#D8A73B] px-2 py-1.5 whitespace-nowrap text-center text-[11px] font-bold text-white"
                >
                  {product.brand}
                </Link>
              )}
              {product.category && (
                <Link
                  href={product.category === "French Designer Impressions"
                    ? "/categories/french-designer-impressions"
                    : "/categories/oriental-perfume-oils"}
                  className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#D8A73B] px-2 py-1.5 whitespace-nowrap text-center text-[11px] font-bold text-white"
                >
                  {product.category === "other" ? "Other" : product.category}
                </Link>
              )}
              {product.type && (
                <span className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#D8A73B] px-2 py-1.5 whitespace-nowrap text-center text-[11px] font-bold text-white">
                  {product.type}
                </span>
              )}
              <span className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#D8A73B] px-2 py-1.5 whitespace-nowrap text-center text-[11px] font-bold text-white">
                {product.genderOther?.trim() || ((product.gender || "unisex").toLowerCase() === "men" ? "Men" : (product.gender || "unisex").toLowerCase() === "women" ? "Women" : (product.gender || "unisex").toLowerCase() === "other" ? "Other" : "Unisex")}
              </span>
            </div>

            <h1 className="text-2xl font-semibold leading-tight text-[#071B3A] sm:text-3xl">
              {product.name}
            </h1>

            <div className="mt-2 flex items-center gap-2 text-xs">
              <span className="tracking-[2px] text-[#D8A73B]">&#9734;&#9734;&#9734;&#9734;&#9734;</span>
              <span className="text-gray-500">No reviews yet</span>
            </div>

            {product.productCode && (
              <p className="mt-1 text-[11px] text-gray-500">
                SKU: {product.productCode}
              </p>
            )}

            <div className="my-4 flex flex-wrap items-center gap-3 border-y border-gray-200 py-3">
              <span className="text-xl font-semibold text-[#071B3A]">
                {formatPrice(currentPrice)}
              </span>
              {oldPrice > currentPrice && (
                <span className="text-base text-gray-400 line-through">
                  {formatPrice(oldPrice)}
                </span>
              )}
            </div>

            <div className="mt-3">
              
              <p className="whitespace-pre-line text-[13px] leading-5 text-black">
                {product.description || "Discover this fragrance from The Modern Perfumes. Select your preferred size to place an order."}
              </p>
            </div>

            {sizes.length > 0 && (
              <div className="mt-6">
                <div className="mb-3 flex items-center gap-2">
                  <h2 className="text-[11px] font-semibold">SIZE:</h2>
                  <span className="text-[11px] font-medium text-gray-500">{selectedSize?.size || ""}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((size) => (
                    <button
                      key={size.size}
                      type="button"
                      onClick={() => {
                        setSelectedSize(size);
                        setActiveImage(0);
                      }}
                      className={`flex h-7 w-[58px] items-center justify-center rounded-sm border px-2 text-[10px] font-semibold leading-none transition ${
                        selectedSize?.size === size.size
                          ? "border-[#071B3A] bg-[#071B3A] text-white"
                          : "border-gray-300 bg-white text-[#071B3A] hover:border-[#D8A73B]"
                      }`}
                    >
                      {size.size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-end gap-3">
              <div className="flex flex-col gap-1">
                <span className="text-[11px] font-semibold text-black">QUANTITY:</span>
                <div className="flex h-9 w-[112px] items-center justify-between rounded-sm border border-gray-300">
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  className="h-full w-8 text-xl hover:bg-gray-100"
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span className="w-8 text-center text-xs font-semibold">{quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((value) =>
                      Math.min(availableStock || 99, value + 1)
                    )
                  }
                  className="h-full w-8 text-sm hover:bg-gray-100"
                  aria-label="Increase quantity"
                >
                  +
                </button>
                </div>
              </div>
              <p className="pb-2 text-xs font-semibold">
                Total: <span className="text-black">{formatPrice(currentPrice * quantity)}</span>
              </p>
            </div>

            <p className={`mt-3 text-xs ${availableStock > 0 ? "text-green-700" : "text-red-600"}`}>
              {availableStock > 0 ? `${availableStock} available in stock` : "Currently out of stock"}
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => saveCart(false)}
                disabled={availableStock < 1}
                className="group h-10 rounded-md bg-[#071B3A] px-5 text-xs font-semibold text-white transition hover:bg-[#102d56] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="inline-flex items-center justify-center gap-2 transition-transform duration-200 group-hover:scale-110"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l2.4 12.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 8H6" /><circle cx="10" cy="20" r="1" /><circle cx="18" cy="20" r="1" /></svg>ADD TO CART</span>
              </button>
              <button
                type="button"
                onClick={() => saveCart(true)}
                disabled={availableStock < 1}
                className="group h-10 rounded-md bg-[#D8A73B] px-5 text-[11px] font-semibold text-[#071B3A] transition hover:bg-[#071B3A] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="inline-flex items-center justify-center gap-2 transition-transform duration-200 group-hover:scale-110"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M5 8h14l1 13H4L5 8Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>BUY NOW</span>
              </button>
            </div>

            <a
              href={`https://wa.me/923361110247?text=${encodeURIComponent(
                `Assalam-o-Alaikum, I want to order:\n${product.name}\nSize: ${selectedSize?.size || "Default"}\nQuantity: ${quantity}\nTotal: ${formatPrice(currentPrice * quantity)}`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="group mt-3 flex h-10 items-center justify-center gap-2 rounded-md bg-[#25D366] px-5 text-xs font-semibold text-white transition hover:bg-[#1DA851]"
            >
              <span className="inline-flex items-center gap-2 transition-transform duration-200 group-hover:scale-110"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-[18px] w-[18px]" aria-hidden="true"><path d="M20.52 3.48A11.86 11.86 0 0 0 12.08 0C5.5 0 .14 5.36.14 11.94c0 2.1.55 4.15 1.6 5.96L.05 24l6.25-1.64a11.9 11.9 0 0 0 5.78 1.47h.01c6.58 0 11.94-5.36 11.94-11.94a11.86 11.86 0 0 0-3.51-8.41ZM12.09 21.8a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.72.98.99-3.63-.24-.37a9.85 9.85 0 1 1 8.37 4.61Zm5.41-7.38c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.27-.47-2.42-1.5-.9-.8-1.5-1.78-1.67-2.08-.17-.3-.02-.46.13-.61.14-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.13-.27-.2-.57-.35Z"/></svg>
              ORDER ON WHATSAPP</span>
            </a>

            <div className="mt-7 grid grid-cols-3 gap-3 border-y border-gray-200 py-5">
              <div className="flex items-center justify-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#D8A73B" strokeWidth="1.7" className="h-5 w-5 shrink-0" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="m9 12 2 2 4-4" />
                </svg>
                <p className="text-[10px] font-normal text-gray-500 sm:text-[11px]">Genuine Products</p>
              </div>
              <div className="flex items-center justify-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#D8A73B" strokeWidth="1.7" className="h-5 w-5 shrink-0" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 7h11v11H3zM14 11h4l3 3v4h-7z" />
                  <circle cx="7.5" cy="18" r="2" />
                  <circle cx="17.5" cy="18" r="2" />
                </svg>
                <p className="text-[10px] font-normal text-gray-500 sm:text-[11px]">Nationwide Delivery</p>
              </div>
              <div className="flex items-center justify-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#D8A73B" strokeWidth="1.7" className="h-5 w-5 shrink-0" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" />
                </svg>
                <p className="text-[10px] font-normal text-gray-500 sm:text-[11px]">Premium Grade</p>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-16 pt-8">
          <div className="mx-auto max-w-5xl border-y border-gray-200">
            <div className="grid grid-cols-2 justify-items-start gap-x-2 gap-y-1 sm:flex sm:flex-wrap sm:justify-center sm:gap-7">
            {[
              { id: "description", label: "Description" },
              { id: "fragrance", label: "Fragrance Profile / Notes" },
              { id: "delivery", label: "Delivery & Guarantee" },
              { id: "reviews", label: `Reviews (${reviews.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`w-full border-b-2 px-2 py-3 text-left text-xs font-semibold sm:w-auto sm:px-5 sm:text-sm ${
                  activeTab === tab.id
                    ? "border-[#071B3A] text-[#071B3A]"
                    : "border-transparent text-gray-500 hover:text-[#071B3A]"
                }`}
              >
                {tab.label}
              </button>
            ))}
            </div>
          </div>

          <div className="mx-auto max-w-4xl py-8">
            {activeTab === "description" && (
              <div className="mx-auto max-w-3xl space-y-4">
                {parseProductDescription(product.longDescription || product.description).map((block, index) => {
                  if (block.type === "note") {
                    return (
                      <div key={index} className="rounded-sm border-l-4 border-[#071B3A] bg-[#F8F7F3] px-5 py-4 sm:px-6">
                        <p className="whitespace-pre-line text-[14px] leading-6 text-gray-700">
                          {block.text?.split(/(French Designer Impression|Acteur by Azzaro|Kaawa|100% pure form|fine fragrance blenders, attar houses, and luxury perfume brands)/gi).map((part, i) =>
                            /^(French Designer Impression|Acteur by Azzaro|Kaawa|100% pure form|fine fragrance blenders, attar houses, and luxury perfume brands)$/i.test(part)
                              ? <strong key={i} className="font-bold text-black">{part}</strong>
                              : part
                          )}
                        </p>
                      </div>
                    );
                  }

                  if (block.type === "heading") {
                    return (
                      <h3 key={index} className="mb-1.5 text-[22px] font-bold text-[#071B3A]">
                        {block.text}
                      </h3>
                    );
                  }

                  if (block.type === "list") {
                    const isDilutionList = block.items?.some(item =>
                      /Extrait de Parfum Formulation/i.test(item)
                    );
                    return (
                      <div key={index} className="space-y-2">
  {isDilutionList && (
    <h3 className="mb-1.5 text-[22px] font-bold text-[#071B3A]">
      Concentration & Blending Applications
    </h3>
  )}
  <ul className="space-y-1 pl-1">
                        {block.items?.map((item, itemIndex) => {
                          const cleanItem = item.replace(/\*\*/g, "");
                          const colonIndex = cleanItem.indexOf(":");
                          const hasLabel = colonIndex > 1 && colonIndex <= 70;

                          return (
                            <li key={itemIndex} className="flex gap-2.5 text-[14px] leading-5 text-gray-700">
                              <span className="mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#071B3A]" />
                              <span>
                                {hasLabel ? (
                                  <>
                                    <strong className="font-semibold text-[#071B3A]">
                                      {cleanItem.slice(0, colonIndex + 1)}
                                    </strong>
                                    {cleanItem.slice(colonIndex + 1)}
                                  </>
                                ) : cleanItem}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                        </div>
                    );
                  }

                  if (block.type === "wholesale") {
                    const lines = (block.text || "").split(/\r?\n/).filter(Boolean);
                    const title = lines[0];
                    const supplyIndex = lines.findIndex(line =>
                      line.startsWith("Wholesale Supply from The Modern Perfumes")
                    );
                    const specs = lines.slice(1, supplyIndex === -1 ? undefined : supplyIndex);
                    const supplyTitle = supplyIndex >= 0 ? lines[supplyIndex] : "";
                    const supplyText = supplyIndex >= 0 ? lines.slice(supplyIndex + 1).join(" ") : "";

                    return (
                      <Fragment key={index}>
                      <div className="rounded-md border border-gray-200 bg-white p-5 sm:p-6">
                        <h3 className="mb-3 text-[22px] font-bold text-[#071B3A]">{title}</h3>
                        <ul className="space-y-2">
                          {specs.map((item, itemIndex) => {
                            const colonIndex = item.indexOf(":");
                            return (
                              <li key={itemIndex} className="flex gap-2.5 text-[14px] leading-6 text-gray-700">
                                <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#071B3A]" />
                                <span>
                                  {colonIndex > 0 ? (
                                    <>
                                      <strong className="font-semibold text-black">{item.slice(0, colonIndex + 1)}</strong>
                                      {item.slice(colonIndex + 1)}
                                    </>
                                  ) : item}
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                        {supplyTitle && (
                          <div className="mt-4 border-t border-gray-100 pt-3">
                            <h4 className="mb-1.5 text-[16px] font-bold text-[#071B3A]">{supplyTitle}</h4>
                            <p className="text-[14px] leading-6 text-gray-700">{supplyText}</p>
                          </div>
                        )}
                      </div>
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        <div className="min-h-[145px] rounded-lg border border-gray-200 bg-[#FAFBFC] p-4">
                          <h3 className="mb-2 text-[15px] font-bold text-black">Quick Measurement & Bulk Guide</h3>
                          <p className="mb-3 text-[13px] leading-5 text-black">
                            1 Tola equals approx. 12ml (~11–12 grams). Need 500g, 1 KG, or wholesale bottles?
                          </p>
                          <div className="flex flex-wrap gap-x-5 gap-y-2 text-[13px] font-semibold text-black">
                            <a href="/contact" className="underline underline-offset-2">Wholesale Partner</a>
                            <a href="/blog/difference-between-attar-and-perfume" className="underline underline-offset-2">Measurement Guide</a>
                          </div>
                        </div>

                        <div className="min-h-[145px] rounded-lg border border-gray-200 bg-[#FAFBFC] p-4">
                          <h3 className="mb-2 text-[15px] font-bold text-black">Need Scent Recommendations?</h3>
                          <p className="mb-3 text-[13px] leading-5 text-black">
                            Not sure if this profile fits your occasion or climate? Explore these fragrance resources.
                          </p>
                          <div className="flex flex-wrap gap-x-5 gap-y-2 text-[13px] font-semibold text-black">
                            <a href="/products" className="underline underline-offset-2">Explore All Products</a>
                            <a href="/fragrance-directory" className="underline underline-offset-2">Complete A–Z Directory</a>
                          </div>
                        </div>
                      </div>
                      </Fragment>
                    );
                  }

                  return (
                    <p key={index} className="whitespace-pre-line text-[14px] leading-6 text-gray-700">
                      {block.text}
                    </p>
                  );
                })}
              </div>
            )}
            {activeTab === "delivery" && (
              <div className="mx-auto grid max-w-3xl grid-cols-1 gap-3 text-[10px] leading-5 text-gray-600 md:grid-cols-2">
                <div className="min-h-[145px] rounded-lg border border-gray-200 bg-[#FAFBFC] p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#071B3A" strokeWidth="1.7" className="h-5 w-5 shrink-0" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 6h12v12H3zM15 10h4l3 4v4h-7z" />
                      <circle cx="7.5" cy="18" r="2" />
                      <circle cx="17.5" cy="18" r="2" />
                    </svg>
                    <h2 className="text-[11px] font-semibold tracking-wide text-[#071B3A]">NATIONWIDE SHIPPING</h2>
                  </div>
                  <ul className="list-disc space-y-1 pl-5 text-[15px]">
                    <li><strong>Rawalpindi:</strong> Express delivery within 24-48 hours.</li>
                    <li><strong>Nationwide (Pakistan):</strong> 3-5 working days after advance payment confirmation.</li>
                    <li>Real-time WhatsApp parcel tracking updates.</li>
                  </ul>
                </div>

                <div className="min-h-[145px] rounded-lg border border-gray-200 bg-[#FAFBFC] p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#071B3A" strokeWidth="1.7" className="h-5 w-5 shrink-0" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="m9 12 2 2 4-4" />
                    </svg>
                    <h2 className="text-[11px] font-semibold tracking-wide text-[#071B3A]">AUTHENTICITY & GUARANTEE</h2>
                  </div>
                  <ul className="space-y-1 text-[15px]">
                    <li>100% pure concentrated perfume oils and artisanal attars.</li>
                    <li>Non-alcoholic, skin-friendly long-lasting formulations.</li>
                    <li>Hassle-free exchange policy if damaged in transit.</li>
                  </ul>
                </div>
              </div>
            )}
            {activeTab === "fragrance" && (
  <div className="mx-auto max-w-3xl space-y-5">
    {fragranceSections.length > 0 ? (
      [...fragranceSections]
        .sort((a, b) => {
          const order = (label: string) =>
            label === "Fragrance Introduction" ? 0 :
            label === "Main Accords" ? 1 : 2;
          return order(a.label) - order(b.label);
        })
        .map((section, index) => (
          <div key={`${section.label}-${index}`}>
            {section.label === "Fragrance Introduction" ? (
              <>
                <h3 className="mb-3 text-2xl font-bold text-[#071B3A]">Fragrance Introduction</h3>
                <p className="text-[14px] leading-5 text-gray-600">
                  {section.content.replace(/\s*\n\s*/g, " ").trim()}
                </p>
              </>
            ) : section.label === "Main Accords" ? (
              <>
                <h3 className="mb-3 text-2xl font-bold text-[#071B3A]">Main Accords</h3>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {section.content.split(/[,;\n]+/).map((accord, accordIndex) => {
                    const name = accord.trim();
                    if (!name) return null;
                    return (
                      <span key={accordIndex} className="flex min-h-16 items-center justify-center rounded-md border border-gray-300 bg-gray-100 px-3 py-4 text-sm font-medium text-black shadow-sm">
                        {name.charAt(0).toUpperCase() + name.slice(1)}
                      </span>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="rounded-md border border-gray-200 bg-white p-4 shadow-sm">
                <h3 className="mb-2 text-lg font-bold text-[#071B3A]">{section.label}</h3>
                <p className="text-[14px] leading-6 text-black">{section.content}</p>
              </div>
            )}
          </div>
        ))
    ) : (
      <p className="py-5 text-center text-xs text-gray-500">Fragrance profile has not been added yet.</p>
    )}
  </div>
)}
              {activeTab === "reviews" && (
              <div className="mx-auto max-w-3xl">
                <div className="mb-6">
                  {reviewLoading ? (
                    <p className="py-5 text-center text-xs text-gray-500">
                      Loading reviews...
                    </p>
                  ) : reviews.length === 0 ? (
                    <p className="py-5 text-center text-xs text-gray-500">
                      No customer reviews yet. Be the first to review this fragrance.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      <h2 className="text-sm font-semibold text-[#071B3A]">
                        Customer Reviews ({reviews.length})
                      </h2>
                      {reviews.map((item) => (
                        <div
                          key={item._id}
                          className="rounded-xl border border-gray-200 bg-white p-4"
                        >
                          <div className="mb-2 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                              <p className="text-base tracking-wide text-[#A9823F]">
                                {String.fromCodePoint(0x2605).repeat(item.rating)}{String.fromCodePoint(0x2606).repeat(5 - item.rating)}
                              </p>
                              <span className="text-[10px] text-gray-500">
                                {item.rating}/5
                              </span>
                            </div>
                            <span className="text-right text-[10px] text-gray-400">
                              {new Date(item.createdAt).toLocaleDateString("en-PK")}
                            </span>
                          </div>
                          <p className="mb-1 text-xs font-semibold text-[#071B3A]">
                            {item.customerName}
                          </p>
                          <p className="whitespace-pre-wrap text-xs leading-6 text-black">
                            {item.review}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
                  <h2 className="mb-4 text-sm font-semibold text-[#071B3A]">
                    Leave a Review
                  </h2>

                  <form onSubmit={sendReview} className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-[11px] font-semibold text-[#071B3A]">
                          Your Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          required
                          value={reviewName}
                          onChange={(event) => setReviewName(event.target.value)}
                          className="h-7 w-full rounded-md border border-gray-300 bg-[#F7F7F7] px-3 text-sm outline-none transition focus:border-[#A9823F]"
                          placeholder="Enter your name"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-[11px] font-semibold text-[#071B3A]">
                          Rating (Stars) <span className="text-red-500">*</span>
                        </label>
                        <select
                          required
                          value={rating}
                          onChange={(event) => setRating(Number(event.target.value))}
                          className="h-7 w-full rounded-md border border-gray-300 bg-[#F7F7F7] px-3 text-sm text-[#071B3A] outline-none focus:border-[#A9823F]"
                        >
                          <option value={5}>{String.fromCodePoint(0x2605).repeat(5)} (5 Stars - Outstanding)</option>
                          <option value={4}>{String.fromCodePoint(0x2605).repeat(4)}{String.fromCodePoint(0x2606)} (4 Stars - Very Good)</option>
                          <option value={3}>{String.fromCodePoint(0x2605).repeat(3)}{String.fromCodePoint(0x2606).repeat(2)} (3 Stars - Average)</option>
                          <option value={2}>{String.fromCodePoint(0x2605).repeat(2)}{String.fromCodePoint(0x2606).repeat(3)} (2 Stars - Below Average)</option>
                          <option value={1}>{String.fromCodePoint(0x2605)}{String.fromCodePoint(0x2606).repeat(4)} (1 Star - Poor)</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="mb-2 block text-[11px] font-semibold text-[#071B3A]">
                        Comments <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        required
                        rows={2}
                        value={reviewText}
                        onChange={(event) => setReviewText(event.target.value)}
                        className="h-16 w-full resize-none rounded-md border border-gray-300 bg-[#F7F7F7] p-2 text-xs outline-none transition focus:border-[#A9823F]"
                        placeholder="Write your comments..."
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-[11px] font-semibold text-[#071B3A]">
                        Attach Photos <span className="font-normal text-gray-400">(Optional)</span>
                      </label>
                      <label
                        htmlFor="review-photos"
                        className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border border-gray-300 px-2.5 text-[10px] font-medium text-[#071B3A] transition hover:border-[#A9823F] hover:bg-[#FAF8F3]"
                      >
                        <span className="text-base">+</span>
                        Add Photo
                      </label>
                      <input
                        id="review-photos"
                        type="file"
                        accept="image/*"
                        multiple
                        className="sr-only"
                      />
                    </div>

                    {reviewMessage && (
                      <p className="text-xs text-[#071B3A]" role="status">
                        {reviewMessage}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={reviewSubmitting}
                      className="inline-flex h-8 items-center rounded-md bg-[#071B3A] px-5 text-[11px] font-semibold uppercase tracking-wide text-white transition hover:bg-[#102d56] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {reviewSubmitting ? "Submitting..." : "Submit Review"}
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
      {relatedProducts.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <hr className="mx-auto mb-10 max-w-4xl border-gray-200" />
          <div className="mb-7 text-center">
            <p className="inline-flex items-center rounded-full bg-[#071B3A] px-5 py-2 text-[9px] font-bold uppercase tracking-[0.15em] text-white">
              Complementary Fragrances
            </p>
            <h2 className="mt-2 text-[30px] font-bold text-[#071B3A]">
              You May Also Like
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {relatedProducts.map((item) => (
              <HomeProductCard
                key={item._id}
                product={{ ...item, price: item.price ?? 0 }}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}



