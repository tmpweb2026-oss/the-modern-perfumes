import { connection } from "next/server";
import { notFound } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import Product from "@/lib/models/Product";
import ProductsListing from "../../products/ProductsListing";

export const instant = false;

export default async function ManufacturerPage({
  params,
}: {
  params: Promise<{ manufacturer: string }>;
}) {
  await connection();

  const { manufacturer } = await params;
  const manufacturerName = decodeURIComponent(manufacturer).trim();

  if (!manufacturerName) notFound();

  let products: any[] = [];

  try {
    await connectDB();

    const escapedManufacturer = manufacturerName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const rawProducts = await Product.find({
      manufacturer: { $regex: `^${escapedManufacturer}$`, $options: "i" },
      active: true,
      $or: [
        { status: "published" },
        { status: { $exists: false } },
      ],
    })
      .sort({ createdAt: -1 })
      .lean();

    products = rawProducts.map((product: any) => ({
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
    }));
  } catch (error) {
    console.error("Manufacturer page error:", error);
  }

  const manufacturerLogos: Record<string, string> = {
    "Charabot": "charabot.jpeg",
    "Iberchem": "Iberchem.jpeg",
    "Kaawa": "keva.jpeg",
    "Expressions": "Expressions.jpeg",
    "Only Fragrances": "Only Fragrances.jpeg",
    "Al Khaleej Perfumes": "Alkhaleej.jpeg",
    "Parfex": "Parfex.jpeg",
    "LUZI (Premium Deluxe Grade Quality)": "Luzi.jpeg",
    "MG Fragrances": "Mg.jpeg",
    "Seluz": "Seluz.jpeg",
    "MANE": "Mane.jpeg",
    "Exclusive (Own Formulation)": "Exclusive.jpeg",
  };

  const manufacturerLogo = manufacturerLogos[manufacturerName]
    ? `/images/${manufacturerLogos[manufacturerName]}`
    : "";
  return (
    <ProductsListing
      products={products}
      initialBrand=""
      initialManufacturer={manufacturerName}
      pageTitle={manufacturerName}
      brandImage={manufacturerLogo}
    />
  );
}
