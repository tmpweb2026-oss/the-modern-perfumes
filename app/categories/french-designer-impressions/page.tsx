import { connection } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Product from "@/lib/models/Product";
import CategoryListing from "../CategoryListing";

export const instant = false;
export const metadata = {
  title: "French Designer Impressions | The Modern Perfumes",
  description: "Explore our collection of French designer impression fragrances.",
};

export default async function FrenchDesignerImpressionsPage() {
  await connection();

  let products: any[] = [];

  try {
    await connectDB();

    const rawProducts = await Product.find({
      category: "French Designer Impressions",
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
      category: product.category || "",
    }));
  } catch (error) {
    console.error("French Designer Impressions page error:", error);
  }

  return (
    <CategoryListing
      products={products}
      categoryTitle="French Designer Impressions"
      description="Explore our comprehensive wholesale collection of concentrated French designer impression perfume oils. Compounded using premium ingredients from leading European Fragrance Manufacturers, including Charabot, Expressions Parfumees, Parfex, Only Fragrances, Kaawa, Iberchem, and Al Khaleej Perfumes, these uncut oils offer high-projection Extrait de Parfum blending bases for perfume artisans and boutique fragrance brands across Pakistan."
    />
  );
}