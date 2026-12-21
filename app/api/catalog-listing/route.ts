import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Product from "@/lib/models/Product";

const PAGE_SIZE = 100;

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const params = request.nextUrl.searchParams;

    const requestedPage = Number(params.get("page") || 1);
    const page = Number.isFinite(requestedPage)
      ? Math.max(1, Math.floor(requestedPage))
      : 1;

    const search = (params.get("search") || "").trim();
    const category = params.get("category") || "";
    const collection = params.get("collection") || "";
    const brand = params.get("brand") || "";
    const manufacturer = params.get("manufacturer") || "";
    const gender = params.get("gender") || "";
    const type = params.get("type") || "";
    const sortBy = params.get("sort") || "newest";
    const searchScope = params.get("searchScope") || "products";

    const baseFilter: any = {
      active: true,
      $or: [
        { status: "published" },
        { status: { $exists: false } },
      ],
    };

    if (collection) {
      baseFilter.category = collection;
    }

    const filter: any = { ...baseFilter };

    if (category) {
      filter.category = category;
    }

    if (brand) {
      filter.brand = { $regex: `^${escapeRegex(brand)}$`, $options: "i" };
    }

    if (manufacturer) {
      filter.manufacturer = {
        $regex: `^${escapeRegex(manufacturer)}$`,
        $options: "i",
      };
    }

    if (gender && gender !== "All Genders") {
      filter.gender = gender === "Both" ? "unisex" : gender.toLowerCase();
    }

    if (type && type !== "All Types") {
      filter.type = {
        $regex: `^${escapeRegex(type)}$`,
        $options: "i",
      };
    }

    if (search) {
      const searchRegex = { $regex: escapeRegex(search), $options: "i" };

      filter.$and = [
        {
          $or: searchScope === "category"
            ? [
                { name: searchRegex },
                { brand: searchRegex },
              ]
            : [
                { name: searchRegex },
                { brand: searchRegex },
                { productCode: searchRegex },
                { manufacturer: searchRegex },
                { type: searchRegex },
              ],
        },
      ];
    }

    let sort: any = { createdAt: -1, _id: -1 };

    if (sortBy === "price-low") {
      sort = { price: 1, _id: 1 };
    } else if (sortBy === "price-high") {
      sort = { price: -1, _id: -1 };
    } else if (sortBy === "name") {
      sort = { name: 1, _id: 1 };
    }

    const [total, rawProducts, manufacturers, fragranceTypes] =
      await Promise.all([
        Product.countDocuments(filter),

        Product.find(filter)
          .select(
            "_id name slug price compareAtPrice images sizes brand manufacturer category productCode gender type createdAt bestSeller newArrival"
          )
          .sort(sort)
          .skip((page - 1) * PAGE_SIZE)
          .limit(PAGE_SIZE)
          .lean(),

        Product.distinct("manufacturer", baseFilter),

        Product.distinct("type", baseFilter),
      ]);

    const products = rawProducts.map((product: any) => ({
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
      productCode: product.productCode || "",
      gender: product.gender || "unisex",
      type: product.type || "",
      bestSeller: product.bestSeller || false,
      newArrival: product.newArrival || false,
      createdAt: product.createdAt,
    }));

    return NextResponse.json({
      success: true,
      products,
      total,
      page,
      pageSize: PAGE_SIZE,
      totalPages: Math.ceil(total / PAGE_SIZE),
      manufacturers: manufacturers
        .filter((value: any) => typeof value === "string" && value.trim())
        .map((value: string) => value.trim())
        .filter((value: string, index: number, array: string[]) =>
          array.indexOf(value) === index
        )
        .sort((a: string, b: string) => a.localeCompare(b)),
      fragranceTypes: fragranceTypes
        .filter((value: any) => typeof value === "string" && value.trim())
        .map((value: string) => value.trim())
        .filter((value: string, index: number, array: string[]) =>
          array.indexOf(value) === index
        )
        .sort((a: string, b: string) => a.localeCompare(b)),
    });
  } catch (error) {
    console.error("Catalog listing API error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load products." },
      { status: 500 }
    );
  }
}
