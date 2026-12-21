import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Product from "@/lib/models/Product";

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: NextRequest) {
  try {
    const search = (request.nextUrl.searchParams.get("search") || "").trim();

    await connectDB();

    const filter: Record<string, unknown> = {
      active: true,
      $or: [
        { status: "published" },
        { status: { $exists: false } },
      ],
    };

    if (search.length >= 2) {
      const searchRegex = {
        $regex: escapeRegex(search),
        $options: "i",
      };

      filter.$and = [{
        $or: [
          { name: searchRegex },
          { brand: searchRegex },
          { productCode: searchRegex },
          { manufacturer: searchRegex },
          { category: searchRegex },
          { type: searchRegex },
        ],
      }];
    }

    const products = await Product.find(filter)
      .select("_id name slug price compareAtPrice images sizes brand category bestSeller newArrival")
      .slice("images", 1)
      .slice("sizes", 1)
      .sort({ createdAt: -1, _id: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    console.error("Search products API error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to search products." },
      { status: 500 }
    );
  }
}
