import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Product from "@/lib/models/Product";


const PAGE_SIZE = 100;

export async function GET(request: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);

    const page = Math.max(
      1,
      Math.min(100000, Number(searchParams.get("page")) || 1)
    );

    const search = (searchParams.get("search") || "").trim();
    const brand = searchParams.get("brand") || "";
    const category = searchParams.get("category") || "";
    const sort = searchParams.get("sort") || "newest";

    const filter: Record<string, any> = {
      active: true,
      newArrival: true,
      $or: [
        { status: "published" },
        { status: { $exists: false } },
      ],
    };

    if (brand && brand !== "All Brands") {
      filter.brand = brand;
    }

    if (category && category !== "All Releases") {
      filter.category = category;
    }

    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = { $regex: escaped, $options: "i" };

      filter.$and = [
        {
          $or: [
            { name: regex },
            { productCode: regex },
            { brand: regex },
          ],
        },
      ];
    }

    let sortOption: Record<string, 1 | -1> = {
      createdAt: -1,
      _id: -1,
    };

    if (sort === "price-low") {
      sortOption = { price: 1, _id: 1 };
    } else if (sort === "price-high") {
      sortOption = { price: -1, _id: -1 };
    } else if (sort === "name") {
      sortOption = { name: 1, _id: 1 };
    }

    const baseFilter = {
      active: true,
      newArrival: true,
      $or: [
        { status: "published" },
        { status: { $exists: false } },
      ],
    };

    const [products, total, rawBrands, categoryCounts] =
      await Promise.all([
        Product.find(filter)
          .select(
            "name slug price compareAtPrice images sizes brand category productCode newArrival"
          )
          .sort(sortOption)
          .skip((page - 1) * PAGE_SIZE)
          .limit(PAGE_SIZE)
          .lean(),

        Product.countDocuments(filter),

        Product.distinct("brand", baseFilter),

        Product.aggregate([
          { $match: baseFilter },
          {
            $group: {
              _id: "$category",
              count: { $sum: 1 },
            },
          },
        ]),
      ]);

    const formattedProducts = products.map((product: any) => ({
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
      productCode: product.productCode || "",
      newArrival: product.newArrival || false,
    }));

    const brands = rawBrands
      .filter((value: string) => value && value.trim())
      .sort((a: string, b: string) => a.localeCompare(b));

    const categories: Record<string, number> = {};

    for (const item of categoryCounts) {
      if (item._id) {
        categories[item._id] = item.count;
      }
    }

    return NextResponse.json({
      success: true,
      products: formattedProducts,
      total,
      page,
      pageSize: PAGE_SIZE,
      totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
      brands,
      categories,
    });
  } catch (error) {
    console.error("New Arrivals API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch new arrivals",
      },
      { status: 500 }
    );
  }
}