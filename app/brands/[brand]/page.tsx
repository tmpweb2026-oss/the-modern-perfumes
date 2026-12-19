import { connection } from "next/server";
import { notFound } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import Product from "@/lib/models/Product";
import fs from "node:fs";
import path from "node:path";
import ProductsListing from "../../products/ProductsListing";

export const instant = false;

export default async function BrandPage({
  params,
}: {
  params: Promise<{ brand: string }>;
}) {
  await connection();

  const { brand } = await params;
  const brandName = decodeURIComponent(brand).trim();

  if (!brandName) notFound();

  const imageFiles = fs.readdirSync(
    path.join(process.cwd(), "public", "images")
  );

  const normalizeBrand = (value: string) =>
    value.toLowerCase().replace(/[^a-z0-9]/g, "");

  const logoAliases: Record<string, string> = {
    ahmadalmaghribi: "Ahmed al Maghribi.jpg",
    alhermain: "Al Haramain.jpg",
    christiandior: "Dior.jpg",
    davidbackham: "David Beckham.png",
    diptyque: "Diptqyue.jpg",
    frankoliver: "Franck Olivier.png",
    geofferybeene: "Geoffrey Beene.jpg",
    guerlian: "Guerlain.jpg",
    killian: "Kilian.jpg",
    latafa: "Lattafa.jpg",
    maisonfranciskurkdijian: "Maison Francis Kurkdjian.jpg",
    marcantoinebarrois: "Marc Antoine Barrois.jpg",
    mercedez: "Mercedes Benz.jpg",
    narsicorodriguez: "Narciso Rodriguez.jpg",
    pacorabanne: "Rabanne.jpg",
    parfumdemarly: "Parums de Marly.jpg",
    thespritofdubai: "The Spirit of Dubai.jpg",
    thierrymugler: "Mugler.jpg",
    victouriassacrett: "Victoria's Secret.jpg",
  };

  const brandKey = normalizeBrand(brandName);
  const alias = logoAliases[brandKey];

  const brandLogoFile =
    (alias && imageFiles.includes(alias) ? alias : undefined) ||
    imageFiles.find((file) => {
      const filename = file.substring(0, file.lastIndexOf("."));
      return normalizeBrand(filename) === brandKey;
    });

  const brandLogo = brandLogoFile
    ? `/images/${encodeURIComponent(brandLogoFile)}`
    : "";

  let products: any[] = [];

  try {
    await connectDB();

    const escapedBrand = brandName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const rawProducts = await Product.find({
      brand: { $regex: `^${escapedBrand}$`, $options: "i" },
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
    console.error("Brand page error:", error);
  }

  const brandImage =
    products.find((product) => product.images?.[0])?.images[0] || "";

  return (
    <ProductsListing
      products={products}
      initialBrand={brandName}
      initialManufacturer=""
      pageTitle={brandName}
      brandImage={brandImage}
      brandLogo={brandLogo}
    />
  );
}