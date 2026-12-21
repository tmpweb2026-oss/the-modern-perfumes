import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Product from "@/lib/models/Product";
import { verifyAdminSession } from "@/lib/auth/admin";

const ALLOWED_CATEGORIES = [
  "French Designer Impressions",
  "Oriental Perfume Oils",
  "other",
];

const ALLOWED_SIZES = [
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

const ALLOWED_MANUFACTURERS = [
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

// GET ALL PRODUCTS - ADMIN ONLY
export async function GET() {
  try {
    if (!(await verifyAdminSession())) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();

    const products = await Product.find({})
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    console.error("Admin Products GET error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch products." },
      { status: 500 }
    );
  }
}

// ADD NEW PRODUCT - ADMIN ONLY
export async function POST(request: Request) {
  try {
    if (!(await verifyAdminSession())) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const status = body.status ?? "published";
    const isDraft = status === "draft";

    if (status !== "draft" && status !== "published") {
      return NextResponse.json(
        { success: false, message: "Invalid product status." },
        { status: 400 }
      );
    }

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const description =
      typeof body.description === "string" ? body.description.trim() : "";
    const longDescription =
      typeof body.longDescription === "string" ? body.longDescription.trim() : "";
    const fragranceProfile =
      typeof body.fragranceProfile === "string" ? body.fragranceProfile.trim() : "";
    const fragranceIntroduction =
      typeof body.fragranceIntroduction === "string" ? body.fragranceIntroduction.trim() : "";
    const topNotes =
      typeof body.topNotes === "string" ? body.topNotes.trim() : "";
    const middleNotes =
      typeof body.middleNotes === "string" ? body.middleNotes.trim() : "";
    const baseNotes =
      typeof body.baseNotes === "string" ? body.baseNotes.trim() : "";
    const rawMainAccords = Array.isArray(body.mainAccords) ? body.mainAccords : [];
    const mainAccords = rawMainAccords
      .filter((item: unknown): item is string => typeof item === "string")
      .map((item: string) => item.trim())
      .filter(Boolean);
    const category = typeof body.category === "string" ? body.category : "";
    const categoryOther = typeof body.categoryOther === "string" ? body.categoryOther.trim() : "";
    const brand = typeof body.brand === "string" ? body.brand.trim() : "";
    const manufacturer =
      typeof body.manufacturer === "string" ? body.manufacturer.trim() : "";
    const type = typeof body.type === "string" ? body.type.trim() : "";
    const gender = body.gender ?? "unisex";
    const genderOther = typeof body.genderOther === "string" ? body.genderOther.trim() : "";
    const ALLOWED_GENDERS = ["men", "women", "unisex", "other"];

    if (
      name.length > 150 ||
      description.length > 5000 ||
      longDescription.length > 10000 ||
      fragranceProfile.length > 10000 ||
      fragranceIntroduction.length > 5000 ||
      topNotes.length > 2000 ||
      middleNotes.length > 2000 ||
      baseNotes.length > 2000 ||
      rawMainAccords.length > 20 ||
      rawMainAccords.some((item: unknown) => typeof item !== "string" || item.length > 50) ||
      mainAccords.length > 20 ||
      brand.length > 100 ||
      manufacturer.length > 100 ||
      type.length > 100 ||
      categoryOther.length > 100 ||
      (category && !ALLOWED_CATEGORIES.includes(category)) ||
      !ALLOWED_GENDERS.includes(gender) || (gender === "other" && (!genderOther || genderOther.length > 100))
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid product information." },
        { status: 400 }
      );
    }

    if (
      !isDraft &&
      (!name || !ALLOWED_CATEGORIES.includes(category) ||
        (category === "other" && !categoryOther) ||
        !manufacturer || !type)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Product name, valid category and manufacturer are required.",
        },
        { status: 400 }
      );
    }

    const rawSizes = Array.isArray(body.sizes) ? body.sizes : [];

    if (!isDraft && rawSizes.length === 0) {
      return NextResponse.json(
        { success: false, message: "Select at least one product size." },
        { status: 400 }
      );
    }

    const seenSizes = new Set<string>();
    const sizes: {
      size: string;
      regularPrice: number | null;
      salePrice: number | null;
      image: string;
      stock: number;
    }[] = [];

    for (const item of rawSizes) {
      if (
        !item ||
        typeof item.size !== "string" ||
        !ALLOWED_SIZES.includes(item.size) ||
        seenSizes.has(item.size)
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid or duplicate product size." },
          { status: 400 }
        );
      }

      const regularPrice =
        item.regularPrice === null ||
        item.regularPrice === undefined ||
        item.regularPrice === ""
          ? null
          : Number(item.regularPrice);

      const salePrice =
        item.salePrice === null ||
        item.salePrice === undefined ||
        item.salePrice === ""
          ? null
          : Number(item.salePrice);

      const sizeStock =
        item.stock === null || item.stock === undefined || item.stock === ""
          ? 0
          : Number(item.stock);

      if (
        (regularPrice !== null &&
          (!Number.isFinite(regularPrice) || regularPrice < 0)) ||
        (salePrice !== null &&
          (!Number.isFinite(salePrice) || salePrice < 0)) ||
        (salePrice !== null &&
          (regularPrice === null || salePrice >= regularPrice)) ||
        !Number.isInteger(sizeStock) ||
        sizeStock < 0
      ) {
        return NextResponse.json(
          {
            success: false,
            message: `Invalid price or stock for ${item.size}.`,
          },
          { status: 400 }
        );
      }

      if (
        !isDraft &&
        (regularPrice === null ||
          regularPrice <= 0 ||
          !item.image ||
          typeof item.image !== "string")
      ) {
        return NextResponse.json(
          {
            success: false,
            message: `A valid regular price and image are required for ${item.size}.`,
          },
          { status: 400 }
        );
      }

      const image = item.image ?? "";

      if (typeof image !== "string") {
        return NextResponse.json(
          { success: false, message: "Invalid size image URL." },
          { status: 400 }
        );
      }

      if (image) {
        try {
          const url = new URL(image);
          if (!["http:", "https:"].includes(url.protocol)) {
            throw new Error("Invalid protocol");
          }
        } catch {
          return NextResponse.json(
            { success: false, message: "Invalid size image URL." },
            { status: 400 }
          );
        }
      }

      seenSizes.add(item.size);
      sizes.push({
        size: item.size,
        regularPrice,
        salePrice,
        image,
        stock: sizeStock,
      });
    }

    const images = Array.isArray(body.images) ? body.images : [];

    if (images.length > 10) {
      return NextResponse.json(
        { success: false, message: "Maximum 10 images are allowed." },
        { status: 400 }
      );
    }

    const validImages = images.every((image: unknown) => {
      if (typeof image !== "string") return false;

      try {
        const url = new URL(image);
        return ["http:", "https:"].includes(url.protocol);
      } catch {
        return false;
      }
    });

    if (!validImages) {
      return NextResponse.json(
        { success: false, message: "Invalid image URL." },
        { status: 400 }
      );
    }

    const featured = body.featured ?? false;
    const bestSeller = body.bestSeller ?? false;
    const newArrival = body.newArrival ?? false;
    const active = body.active ?? true;

    if (
      typeof featured !== "boolean" ||
      typeof bestSeller !== "boolean" ||
      typeof newArrival !== "boolean" ||
      typeof active !== "boolean"
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid product settings." },
        { status: 400 }
      );
    }

    await connectDB();

    const baseSlug =
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 150) || `product-${Date.now()}`;

    let slug = baseSlug;
    let suffix = 1;

    while (await Product.exists({ slug })) {
      slug = `${baseSlug}-${suffix}`;
      suffix++;
    }

    // Generate the next available Product ID (PP001, PP002, ...)
    const existingCodes = await Product.find({
      productCode: /^PP\d+$/,
    }).select("productCode").lean();

    let highestProductNumber = existingCodes.reduce(
      (highest: number, item: any) => {
        const match = String(item.productCode || "").match(/^PP(\d+)$/i);
        return match
          ? Math.max(highest, Number(match[1]))
          : highest;
      },
      0
    );

    let productCode = "";

    do {
      highestProductNumber++;
      productCode = `PP${String(highestProductNumber).padStart(3, "0")}`;
    } while (await Product.exists({ productCode }));

    const firstSize = sizes[0];
    const hasFirstRegularPrice =
      firstSize?.regularPrice !== null &&
      firstSize?.regularPrice !== undefined &&
      firstSize.regularPrice > 0;

    const hasFirstSalePrice =
      firstSize?.salePrice !== null &&
      firstSize?.salePrice !== undefined;

    const product = await Product.create({
      productCode,
      name,
      slug,
      description,
      longDescription,
      fragranceProfile,
      fragranceIntroduction,
      topNotes,
      middleNotes,
      baseNotes,
      mainAccords,
      status,

      sizes,

      price: hasFirstRegularPrice
        ? hasFirstSalePrice
          ? firstSize.salePrice
          : firstSize.regularPrice
        : 0,

      compareAtPrice:
        hasFirstRegularPrice && hasFirstSalePrice
          ? firstSize.regularPrice
          : 0,

      images,
      category,
      categoryOther: category === "other" ? categoryOther : "",
      brand,
      manufacturer,
      type,
      gender,
      genderOther: gender === "other" ? genderOther : "",
      stock: sizes.reduce((total, item) => total + item.stock, 0),
      featured,
      bestSeller,
      newArrival,
      active,
    });

    return NextResponse.json(
      {
        success: true,
        message: isDraft
          ? "Product saved as draft."
          : "Product created successfully.",
        product,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Admin Products POST error:", error);

    if (error instanceof mongoose.Error.ValidationError) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
          details: Object.values(error.errors).map((item) => ({
            field: item.path,
            message: item.message,
          })),
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Unable to create product." },
      { status: 500 }
    );
  }
}

