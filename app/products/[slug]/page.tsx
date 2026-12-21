import { connection } from "next/server";
import { notFound } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import Product from "@/lib/models/Product";
import ProductDetail from "./ProductDetail";

export const instant = false;

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function ProductPage({ params }: Props) {
  await connection();

  const { slug } = await params;

  await connectDB();

  const product = await Product.findOne({
    slug,
    active: true,
    $or: [{ status: "published" }, { status: { $exists: false } }],
  }).lean();

  if (!product) {
    notFound();
  }

  const relatedProducts = await Product.find({
    _id: { $ne: product._id },
    active: true,
    $or: [{ status: "published" }, { status: { $exists: false } }],
    ...(product.category ? { category: product.category } : product.brand ? { brand: product.brand } : {}),
  })
    .select("name slug price compareAtPrice images sizes brand category bestSeller newArrival")
    .limit(4)
    .lean();

  const serializedProduct = JSON.parse(JSON.stringify(product));
  const serializedRelated = JSON.parse(JSON.stringify(relatedProducts));

  return (
    <ProductDetail
      product={serializedProduct}
      relatedProducts={serializedRelated}
    />
  );
}