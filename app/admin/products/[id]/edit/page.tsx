
"use client";

import { useEffect, useState, FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import ImageUploader from "../../new/ImageUploader";
import {
  ArrowLeft,
  LoaderCircle,
  Save,
  ImagePlus,
  Check,
} from "lucide-react";

const BRANDS = [
  "Acqua Di Parma", "Ahmad Al Maghribi", "Ajmal", "Al Hermain",
  "Al Khaleej", "Amouage", "Arabian Oud", "Arabic Fragrances",
  "Aramis", "ARMAF", "Aseem Perfumes", "Azzaro", "bath & body works",
  "Bdk", "Boadicea The Victorious", "Body shop", "Bond No 9",
  "Britney Spears", "Burberry", "Bvlgari", "Byredo", "Calvin Klein",
  "Carolina Herrera", "Caron", "Cartier", "Chanel", "Christian Dior",
  "Clive Christian", "Creed", "Cristobal Balenciaga", "David Backham",
  "Davidoff", "Diptyque", "Dolce & Gabbana", "Dunhill",
  "Elizabeth Arden", "Escada", "Estee Lauder", "Evaflor", "Faberge",
  "Fendi", "Ferrari", "Floral Edp", "Fragrance One", "Frank Oliver",
  "Frederic Malle", "Geoffery Beene", "Giorgio Armani", "GISSAH",
  "Givenchy", "Gucci", "Guerlian", "Guy Laroche", "Hermes",
  "Herve' Gambs", "Hugo Boss", "Initio", "Issey Miyake", "J.",
  "Jacomo", "Jacques Bogart", "Jaguar", "Jean Paul Gaultier",
  "Jennifer Lopez", "Jimmy Choo", "John Varvatos", "Joop",
  "kajal lamar", "Kayali", "Kenzo", "Killian", "Lacoste", "Lalique",
  "Lancome", "Latafa", "Le Labo", "Louis Vuitton", "Maisan Martin",
  "Maison Crivelli", "Maison francis kurkdijian", "Maison Margiela",
  "Marc-antoine Barrois", "Medora", "Mercedez", "Michael Kors",
  "Molecule", "Mont Blanc", "Montale", "MTJ", "Nabeel",
  "Narsico Rodriguez", "Nasomatto", "Nina Ricci", "Nishane",
  "Oriflame", "Ormonde jayne", "Orto Parisi", "Oudh D Arabie",
  "Paco Rabanne", "Parfums De Marly", "Parlux", "Penhaligon's",
  "Phlipp Plein", "Prada", "Ralph Lauren", "Ramon Monegal",
  "Rasasi", "Remy Latour", "Remy Marquis", "Revlon",
  "Roberto Cavalli", "Rochas", "Roger & Gallet", "Roja",
  "Rosendo Mateu O,e.b", "Sabrina Carpenter", "Sens For Men",
  "Smell Bent", "Sospiro", "Stephane Humber", "Ted Lapedus",
  "Thameen", "The Spirit of Dubai", "Thierry Mugler",
  "Thomas Kosmala Paris", "Tiziana Terenzi", "Tom Ford",
  "Tommy Hilfiger", "Uncategorized", "Versace", "Vertus Paris",
  "Victourias Sacrett", "Viktor & Rolf", "Xerjoff",
  "Yves Saint Laurent", "Zara",
];

const MANUFACTURERS = [
  "Charabot",
  "Iberchem",
  "Kaawa",
  "Expressions",
  "Only Fragrances",
  "Al Khaleej Perfumes",
  "Parfex",
  "LUZI (Premium Deluxe Grade Quality)",
  "MG Fragrances",
  "Seluz",
  "Exclusive (Own Formulation)",
  "MANE",
];


const TYPES = [
  "Floral",
  "Woody",
  "Amber / Oriental",
  "Citrus",
  "Aromatic",
  "Chypre",
  "Leather",
  "Floral Aldehyde",
  "Floral Aquatic",
  "Floral Fruity / Floral Fruity Gourmand",
  "Floral Green",
  "Floral Woody Musk",
  "Woody Aquatic",
  "Woody Aromatic",
  "Woody Chypre",
  "Woody Floral Musk",
  "Woody Spicy",
  "Amber Floral",
  "Amber Spicy",
  "Amber Vanilla",
  "Amber Woody",
  "Citrus Aromatic",
  "Citrus Gourmand",
  "Aromatic Aquatic",
  "Aromatic Spicy",
  "Aromatic Fougère",
  "Fresh Fougère",
  "Woody Fougère",
  "Oriental / Amber Fougère",
  "Green",
  "Fresh Green",
  "Fresh Spicy",
  "Warm Spicy",
];
const CATEGORIES = [
  "French Designer Impressions",
  "Oriental Perfume Oils",
];

const SIZES = [
  "3g",
  "6g",
  "12g",
  "25g",
  "50g",
  "100g",
  "250g",
  "500g",
  "1000g", "50ml Spray", "5ml Tester",
];

type SizeForm = {
  size: string;
  regularPrice: string;
  salePrice: string;
  image: string;
  stock: string;
};

type Product = {
  _id: string;
  status?: "draft" | "published";
  name: string;
  description?: string;
  longDescription?: string;
  fragranceProfile?: string;
  fragranceIntroduction?: string;
  topNotes?: string;
  middleNotes?: string;
  baseNotes?: string;
  mainAccords?: string[];
  sizes?: {
    size: string;
    regularPrice: number;
    salePrice?: number | null;
    image?: string;
    stock?: number;
  }[];
  images?: string[];
  category: string;
  brand?: string;
  type?: string;
  manufacturer?: string;
  gender?: "men" | "women" | "unisex" | "other";
  genderOther?: string;
  stock?: number;
  featured?: boolean;
  bestSeller?: boolean;
  newArrival?: boolean;
  active?: boolean;
};

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [productStatus, setProductStatus] = useState<"draft" | "published">("published");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    name: "",
    description: "",
    longDescription: "",
    fragranceProfile: "",
    category: "",
    brand: "",
    manufacturer: "",
    type: "",
    gender: "unisex",
    genderOther: "",
    images: [] as string[],
    featured: false,
    bestSeller: false,
    newArrival: false,
    active: true,
  });

  const [selectedSizes, setSelectedSizes] = useState<SizeForm[]>([]);
  const [availableBrands, setAvailableBrands] = useState(BRANDS);
  const [availableManufacturers, setAvailableManufacturers] = useState(MANUFACTURERS);
  const [availableTypes, setAvailableTypes] = useState(TYPES);
  const [brandOther, setBrandOther] = useState(false);
  const [manufacturerOther, setManufacturerOther] = useState(false);
  const [typeOther, setTypeOther] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadProduct() {
      try {
        const sessionResponse = await fetch("/api/admin/me", {
          cache: "no-store",
        });

        if (!sessionResponse.ok) {
          router.replace("/admin/login");
          return;
        }

        const response = await fetch(
          `/api/admin/products/${id}`,
          { cache: "no-store" }
        );

        const data = await response.json();

        if (!response.ok || !data.success || !data.product) {
          throw new Error(data.message || "Unable to load product.");
        }

        const product: Product = data.product;
        setProductStatus(product.status ?? "published");

        

        const productsResponse = await fetch("/api/admin/products", {
          cache: "no-store",
        });

        if (productsResponse.ok) {
          const productsData = await productsResponse.json();
          const products = Array.isArray(productsData.products)
            ? productsData.products
            : [];

          if (isMounted) {
            setAvailableBrands([...new Set([...BRANDS, ...products.map((p: Product) => p.brand).filter(Boolean)])].sort());
            setAvailableManufacturers([...new Set([...MANUFACTURERS, ...products.map((p: Product) => p.manufacturer).filter(Boolean)])].sort());
            setAvailableTypes([...new Set([...TYPES, ...products.map((p: Product) => p.type).filter(Boolean)])].sort());
          }
        }

        if (!isMounted) return;

        setForm({
          name: product.name || "",
          description: product.description || "",
          longDescription: product.longDescription || "",
          fragranceProfile: product.fragranceProfile || [
            product.fragranceIntroduction ? "Fragrance Introduction:\n" + product.fragranceIntroduction : "",
            product.topNotes ? "Top Notes:\n" + product.topNotes : "",
            product.middleNotes ? "Middle Notes:\n" + product.middleNotes : "",
            product.baseNotes ? "Base Notes:\n" + product.baseNotes : ""
          ].filter(Boolean).join("\n\n"),
          category: product.category || "",
          brand: product.brand || "",
          manufacturer: product.manufacturer || "",
          type: product.type || "",
          gender: product.gender || "unisex",
          genderOther: product.genderOther || "",
          images: product.images || [],
          featured: product.featured ?? false,
          bestSeller: product.bestSeller ?? false,
          newArrival: product.newArrival ?? false,
          active: product.active ?? true,
        });

        setBrandOther(!!product.brand && !BRANDS.includes(product.brand));
        setManufacturerOther(!!product.manufacturer && !MANUFACTURERS.includes(product.manufacturer));
        setTypeOther(!!product.type && !TYPES.includes(product.type));

        setSelectedSizes(
          (product.sizes || []).map((item) => ({
            size: item.size,
            regularPrice: String(item.regularPrice ?? ""),
            salePrice:
              item.salePrice !== null && item.salePrice !== undefined
                ? String(item.salePrice)
                : "",
            image: item.image || "",
            stock: String(item.stock ?? 0),
          }))
        );
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong."
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadProduct();

    return () => {
      isMounted = false;
    };
  }, [id, router]);

  function updateField(
    field: keyof typeof form,
    value: string | boolean
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function toggleSize(size: string) {
    setSelectedSizes((current) => {
      const exists = current.some((item) => item.size === size);

      if (exists) {
        return current.filter((item) => item.size !== size);
      }

      return [
        ...current,
        {
          size,
          regularPrice: "",
          salePrice: "",
          image: "",
          stock: "0",
        },
      ].sort(
        (a, b) => SIZES.indexOf(a.size) - SIZES.indexOf(b.size)
      );
    });
  }

  function updateSize(
    size: string,
    field: "regularPrice" | "salePrice" | "stock",
    value: string
  ) {
    setSelectedSizes((current) =>
      current.map((item) =>
        item.size === size
          ? { ...item, [field]: value }
          : item
      )
    );
  }

  async function handleSave(targetStatus: "draft" | "published") {
    setError("");
    setSuccess("");

    if (targetStatus === "published") {
      if (!form.name.trim()) {
        setError("Please enter product name.");
        return;
      }

      if (!CATEGORIES.includes(form.category)) {
        setError("Please select a valid category.");
        return;
      }

      if (!form.manufacturer.trim()) {
        setError("Please enter a manufacturer.");
        return;
      }

      if (!form.type.trim()) {
        setError("Please select or enter a fragrance type.");
        return;
      }

      if (selectedSizes.length === 0) {
        setError("Please select at least one product size.");
        return;
      }
    }

    if (form.name.trim().length > 150 || form.description.length > 1000 || form.longDescription.length > 10000) {
      setError("Product name or description is too long.");
      return;
    }



    const sizes: {
      size: string;
      regularPrice: number | null;
      salePrice: number | null;
      image: string;
      stock: number;
    }[] = [];

    for (const item of selectedSizes) {
      const regularPrice = item.regularPrice.trim()
        ? Number(item.regularPrice)
        : null;

      const salePrice = item.salePrice.trim()
        ? Number(item.salePrice)
        : null;

      const sizeStock = item.stock.trim()
        ? Number(item.stock)
        : 0;

      if (
        regularPrice !== null &&
        (!Number.isFinite(regularPrice) || regularPrice < 0)
      ) {
        setError(`Enter a valid regular price for ${item.size}.`);
        return;
      }

      if (
        salePrice !== null &&
        (!Number.isFinite(salePrice) || salePrice < 0)
      ) {
        setError(`Enter a valid sale price for ${item.size}.`);
        return;
      }

      if (
        salePrice !== null &&
        regularPrice !== null &&
        regularPrice > 0 &&
        salePrice >= regularPrice
      ) {
        setError(`Sale price for ${item.size} must be lower than regular price.`);
        return;
      }

      if (!Number.isInteger(sizeStock) || sizeStock < 0) {
        setError(`Enter a valid whole-number stock quantity for ${item.size}.`);
        return;
      }

      if (targetStatus === "published") {
        if (regularPrice === null || regularPrice <= 0) {
          setError(`Enter a valid regular price for ${item.size}.`);
          return;
        }

        if (!item.image.trim()) {
          setError(`Please upload an image for ${item.size}.`);
          return;
        }
      }

      sizes.push({
        size: item.size,
        regularPrice,
        salePrice,
        image: item.image || "",
        stock: sizeStock,
      });
    }

    if (form.images.length > 10) {
      setError("Maximum 10 images are allowed.");
      return;
    }

    setSaving(true);

    try {
      const stock = sizes.reduce((total, item) => total + item.stock, 0);

      const response = await fetch(`/api/admin/products/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: targetStatus,
          name: form.name.trim(),
          description: form.description,
          longDescription: form.longDescription,
          fragranceProfile: form.fragranceProfile,
          sizes,
          category: form.category,
          brand: form.brand,
          manufacturer: form.manufacturer.trim(),
          type: form.type.trim(),
          gender: form.gender,
          genderOther: form.gender === "other" ? form.genderOther.trim() : "",
          
          stock,
          images: form.images,
          featured: form.featured,
          bestSeller: form.bestSeller,
          newArrival: form.newArrival,
          active: form.active,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update product.");
      }

      setProductStatus(targetStatus);
      setSuccess(
        targetStatus === "draft"
          ? "Product saved as draft."
          : "Product published successfully."
      );

      setTimeout(() => {
        setSaving(false);
        router.push("/admin/products");
      }, 900);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
      setSaving(false);
    }
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void handleSave(productStatus);
  }

  const inputClass =
    "w-full h-12 bg-[#080808] border border-white/10 rounded-lg px-4 text-sm text-white outline-none focus:border-[#D8A73B] transition-colors placeholder:text-gray-600";

  const labelClass = "block text-sm text-gray-300 mb-2";

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080808] flex items-center justify-center">
        <LoaderCircle className="w-8 h-8 text-[#D8A73B] animate-spin" />
      </div>
    );
  }

  if (error && !form.name) {
    return (
      <div className="min-h-screen bg-[#080808] text-white flex flex-col items-center justify-center px-5">
        <p className="text-red-400 text-sm mb-5 text-center">
          {error}
        </p>

        <button
          onClick={() => router.push("/admin/products")}
          className="bg-[#D8A73B] text-black px-5 py-3 rounded-lg text-sm font-semibold"
        >
          Back to Products
        </button>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#080808] text-white">
      <header className="h-[80px] bg-[#101010] border-b border-white/10 flex items-center px-5 sm:px-8 gap-4">
        <button
          onClick={() => router.push("/admin/products")}
          className="text-gray-400 hover:text-[#D8A73B]"
          aria-label="Back to products"
        >
          <ArrowLeft size={22} />
        </button>

        <div>
          <h1 className="text-lg sm:text-xl font-semibold">
            Edit Product
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Update product information
          </p>
        </div>
      </header>

      <div className="max-w-[1100px] mx-auto p-5 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">

          {/* BASIC INFORMATION */}
          <section className="bg-[#111111] border border-white/10 rounded-xl p-5 sm:p-7">
            <h2 className="font-semibold mb-7">
              Basic Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Product Name *
                </label>

                <input
                  value={form.name}
                  onChange={(e) =>
                    updateField("name", e.target.value)
                  }
                  required
                  maxLength={150}
                  className={inputClass}
                  placeholder="Enter product name"
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Short Description
                </label>

                <textarea
                  value={form.description}
                  onChange={(e) =>
                    updateField("description", e.target.value)
                  }
                  rows={3}
                  maxLength={1000}
                  className="w-full bg-[#080808] border border-white/10 rounded-lg p-4 text-sm outline-none focus:border-[#D8A73B] resize-y"
                  placeholder="Write a short product description..."
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Long Description
                </label>

                <textarea
                  value={form.longDescription}
                  onChange={(e) =>
                    updateField("longDescription", e.target.value)
                  }
                  rows={8}
                  maxLength={10000}
                  className="w-full bg-[#080808] border border-white/10 rounded-lg p-4 text-sm outline-none focus:border-[#D8A73B] resize-y"
                  placeholder="Write the complete product description..."
                />
              </div>

              <div className="sm:col-span-2 mt-4 border-t border-white/10 pt-6">
                <h3 className="text-base font-semibold text-white mb-1">Fragrance Profile / Notes</h3>
                <p className="text-xs text-gray-500 mb-5">Enter the fragrance details here.</p>
                <textarea
                  value={form.fragranceProfile}
                  onChange={(e) => updateField("fragranceProfile", e.target.value)}
                  placeholder="Write fragrance profile and notes here..."
                  rows={10}
                  maxLength={10000}
                  className="w-full bg-[#080808] border border-white/10 rounded-lg p-4 text-sm text-white outline-none focus:border-[#D8A73B] resize-y placeholder:text-gray-600"
                />
              </div>

              <div>
                <label className={labelClass}>Category *</label>

                <select
                  value={form.category}
                  onChange={(e) =>
                    updateField("category", e.target.value)
                  }
                  required
                  className={inputClass}
                >
                  <option value="">Select Category</option>
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Brand</label>
                <select
                  value={brandOther ? "__other__" : form.brand}
                  onChange={(e) => {
                    const value = e.target.value;
                    setBrandOther(value === "__other__");
                    updateField("brand", value === "__other__" ? "" : value);
                  }}
                  className={inputClass}
                >
                  <option value="">Select Brand</option>
                  {availableBrands.map((brand) => (
                    <option key={brand} value={brand}>{brand}</option>
                  ))}
                  <option value="__other__">Other</option>
                </select>
                {brandOther && (
                  <input
                    type="text"
                    value={form.brand}
                    onChange={(e) => updateField("brand", e.target.value)}
                    placeholder="Enter custom brand"
                    maxLength={100}
                    className={`${inputClass} mt-3`}
                  />
                )}
              </div>

              <div>
                <label className={labelClass}>Manufacturer *</label>
                <select
                  value={manufacturerOther ? "__other__" : form.manufacturer}
                  onChange={(e) => {
                    const value = e.target.value;
                    setManufacturerOther(value === "__other__");
                    updateField("manufacturer", value === "__other__" ? "" : value);
                  }}
                  required
                  className={inputClass}
                >
                  <option value="">Select Manufacturer</option>
                  {availableManufacturers.map((manufacturer) => (
                    <option key={manufacturer} value={manufacturer}>{manufacturer}</option>
                  ))}
                  <option value="__other__">Other</option>
                </select>
                {manufacturerOther && (
                  <input
                    type="text"
                    value={form.manufacturer}
                    onChange={(e) => updateField("manufacturer", e.target.value)}
                    placeholder="Enter custom manufacturer"
                    maxLength={100}
                    required
                    className={`${inputClass} mt-3`}
                  />
                )}
              </div>

              <div>
                <label className={labelClass}>Fragrance Type *</label>
                <select
                  value={typeOther ? "__other__" : form.type}
                  onChange={(e) => {
                    const value = e.target.value;
                    setTypeOther(value === "__other__");
                    updateField("type", value === "__other__" ? "" : value);
                  }}
                  required
                  className={inputClass}
                >
                  <option value="">Select Fragrance Type</option>
                  {availableTypes.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                  <option value="__other__">Other</option>
                </select>
                {typeOther && (
                  <input
                    type="text"
                    value={form.type}
                    onChange={(e) => updateField("type", e.target.value)}
                    placeholder="Enter custom fragrance type"
                    maxLength={100}
                    required
                    className={`${inputClass} mt-3`}
                  />
                )}
              </div>


<div>
  <label className={labelClass}>For *</label>
  <select
    value={form.gender}
    onChange={(e) => updateField("gender", e.target.value)}
    required
    className={inputClass}
  >
    <option value="men">For Men</option>
    <option value="women">For Women</option>
    <option value="unisex">Both</option>
    <option value="other">Other</option>
  </select>
  {form.gender === "other" && (
    <input
      type="text"
      value={form.genderOther}
      onChange={(e) => updateField("genderOther", e.target.value)}
      placeholder="Enter custom For value (e.g. Kids, Boys)"
      maxLength={100}
      required
      className={`${inputClass} mt-3`}
    />
  )}
</div>
            </div>
          </section>

          {/* SIZES AND PRICING */}
          <section className="bg-[#111111] border border-white/10 rounded-xl p-5 sm:p-7">
            <h2 className="font-semibold mb-2">
              Sizes & Pricing
            </h2>

            <p className="text-xs text-gray-500 mb-6">
              Select sizes and enter separate regular and sale prices for each size.
            </p>

            <div className="flex flex-wrap gap-3">
              {SIZES.map((size) => {
                const selected = selectedSizes.some(
                  (item) => item.size === size
                );

                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => toggleSize(size)}
                    className={`min-w-[75px] h-11 px-4 rounded-lg border text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                      selected
                        ? "bg-[#D8A73B] border-[#D8A73B] text-black"
                        : "bg-[#080808] border-white/10 text-gray-300 hover:border-[#D8A73B]"
                    }`}
                  >
                    {selected && <Check size={15} />}
                    {size}
                  </button>
                );
              })}
            </div>

            {selectedSizes.length > 0 && (
              <div className="mt-7 space-y-4">
                {selectedSizes.map((item) => (
                  <div
                    key={item.size}
                    className="bg-[#080808] border border-white/10 rounded-lg p-4 sm:p-5"
                  >
                    <div className="flex items-center justify-between mb-5">
                      <h3 className="text-[#D8A73B] font-semibold">
                        {item.size}
                      </h3>

                      <button
                        type="button"
                        onClick={() => toggleSize(item.size)}
                        className="text-xs text-red-400 hover:text-red-300"
                      >
                        Remove
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelClass}>
                          Regular Price (PKR) *
                        </label>

                        <input
                          type="number"
                          min="0.01"
                          step="0.01"
                          value={item.regularPrice}
                          onChange={(e) =>
                            updateSize(
                              item.size,
                              "regularPrice",
                              e.target.value
                            )
                          }
                          className={inputClass}
                          placeholder="Enter regular price"
                        />
                      </div>

                      <div>
                        <label className={labelClass}>
                          Sale Price (PKR)
                        </label>

                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.salePrice}
                          onChange={(e) =>
                            updateSize(
                              item.size,
                              "salePrice",
                              e.target.value
                            )
                          }
                          className={inputClass}
                          placeholder="Optional"
                        />
                      </div>
                    </div>

                    <div className="mt-5">
                      <label className={labelClass}>
                        Stock Quantity *
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={item.stock}
                        onChange={(e) =>
                          updateSize(item.size, "stock", e.target.value)
                        }
                        required
                        className={inputClass}
                        placeholder="Enter available quantity"
                      />
                    </div>

                    <div className="mt-5 border-t border-white/10 pt-5">
                      <label className={labelClass}>
                        {item.size} Product Image *
                      </label>
                      <ImageUploader
                        images={item.image ? [item.image] : []}
                        onChange={(images) =>
                          setSelectedSizes((current) =>
                            current.map((sizeItem) =>
                              sizeItem.size === item.size
                                ? { ...sizeItem, image: images[0] || "" }
                                : sizeItem
                            )
                          )
                        }
                      />
                      <p className="text-xs text-gray-500 mt-2">
                        Upload the specific image for this size.
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {selectedSizes.length === 0 && (
              <p className="mt-5 text-sm text-gray-500">
                No sizes selected. Select at least one size to continue.
              </p>
            )}

          </section>

          {/* PRODUCT SETTINGS */}
          <section className="bg-[#111111] border border-white/10 rounded-xl p-5 sm:p-7">
            <h2 className="font-semibold mb-6">
              Product Settings
            </h2>

            <div className="space-y-5">
              {[
                {
                  key: "active",
                  title: "Active Product",
                  description: "Make this product available in your store.",
                },
                {
                  key: "featured",
                  title: "Featured Product",
                  description: "Show in featured sections.",
                },
                {
                  key: "bestSeller",
                  title: "Best Seller",
                  description: "Mark this as a best seller.",
                },
                {
                  key: "newArrival",
                  title: "New Arrival",
                  description: "Show this product in New Arrivals.",
                },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex items-center justify-between gap-4 cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-medium">
                      {item.title}
                    </p>

                    <p className="text-xs text-gray-500 mt-1">
                      {item.description}
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    checked={
                      form[item.key as keyof typeof form] as boolean
                    }
                    onChange={(e) =>
                      updateField(item.key as keyof typeof form, e.target.checked)
                    }
                    className="w-5 h-5 accent-[#D8A73B] shrink-0"
                  />
                </label>
              ))}
            </div>
          </section>

          {/* MESSAGES */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg p-4">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-500/10 border border-green-500/20 text-green-400 text-sm rounded-lg p-4">
              {success}
            </div>
          )}

          {/* ACTION BUTTONS */}
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-3">
            <button
              type="button"
              onClick={() => router.push("/admin/products")}
              className="h-12 px-6 border border-white/10 rounded-lg text-sm text-gray-300 hover:bg-white/5"
            >
              Cancel
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave("draft")}
              className="h-12 px-6 border border-white/15 rounded-lg text-sm text-gray-200 hover:bg-white/5 disabled:opacity-60"
            >
              Save as Draft
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave("published")}
              className="h-12 px-7 bg-[#D8A73B] hover:bg-[#D8A73B] text-black font-semibold rounded-lg text-sm flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {saving ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={18} />
                  {productStatus === "published" ? "Save Changes" : "Publish"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

















