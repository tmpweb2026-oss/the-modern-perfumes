import { connection } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Product from "@/lib/models/Product";
import { BRANDS } from "@/lib/brands";
import DirectoryContent from "./DirectoryContent";

export const metadata = {
  title: "Fragrance Directory A-Z | The Modern Perfumes",
  description:
    "Explore The Modern Perfumes fragrance directory, with published products arranged alphabetically.",
};

export const instant = false;

export default async function FragranceDirectoryPage() {
  await connection();

  let products: {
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
  }[] = [];

  try {
    await connectDB();

    const rawProducts = await Product.find({
      active: true,
      $or: [
        { status: "published" },
        { status: { $exists: false } },
      ],
      name: { $exists: true, $ne: "" },
      slug: { $exists: true, $ne: "" },
    })
      .select("name slug brand category manufacturer productCode price compareAtPrice images sizes")
      .lean();

    products = rawProducts
      .map((product: any) => ({
        name: String(product.name || "").trim(),
        slug: String(product.slug || "").trim(),
        brand: String(product.brand || "").trim(),
        category: String(product.category || "").trim(),
        productCode: String(product.productCode || "").trim(),
        manufacturer: String(product.manufacturer || "").trim(),
        price: Number(product.price || 0),
        compareAtPrice: Number(product.compareAtPrice || 0),
        images: Array.isArray(product.images)
          ? product.images.filter((image: unknown) => typeof image === "string")
          : [],
        sizes: Array.isArray(product.sizes)
          ? product.sizes.map((size: any) => ({
              size: String(size.size || ""),
              regularPrice: size.regularPrice == null ? null : Number(size.regularPrice),
              salePrice: size.salePrice == null ? null : Number(size.salePrice),
              image: String(size.image || ""),
              stock: Number(size.stock || 0),
            }))
          : [],
      }))
      .filter((product) => product.name && product.slug)
      .sort((a, b) => a.name.localeCompare(b.name));
  } catch (error) {
    console.error("Fragrance directory error:", error);
  }

  return <DirectoryContent products={products} brandNames={BRANDS.map((brand) => brand.name)} />;
}




