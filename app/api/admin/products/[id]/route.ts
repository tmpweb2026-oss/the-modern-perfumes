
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

const ALLOWED_GENDERS = ["men", "women", "unisex", "other"];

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

type RouteContext = {
  params: Promise<{ id: string }>;
};

function isValidObjectId(id: string) {
  return mongoose.Types.ObjectId.isValid(id);
}

// GET SINGLE PRODUCT
export async function GET(
  _request: Request,
  { params }: RouteContext
) {
  try {
    if (!(await verifyAdminSession())) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid product ID." },
        { status: 400 }
      );
    }

    await connectDB();

    const product = await Product.findById(id).lean();

    if (!product) {
      return NextResponse.json(
        { success: false, message: "Product not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      product,
    });
  } catch (error) {
    console.error("Admin Product GET error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch product." },
      { status: 500 }
    );
  }
}

// UPDATE PRODUCT
export async function PUT(
  request: Request,
  { params }: RouteContext
) {
  try {
    if (!(await verifyAdminSession())) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid product ID." },
        { status: 400 }
      );
    }

    const body = await request.json();

    await connectDB();

    const existingProduct = await Product.findById(id);

    if (!existingProduct) {
      return NextResponse.json(
        { success: false, message: "Product not found." },
        { status: 404 }
      );
    }

    const status = body.status ?? existingProduct.status ?? "published";

    if (!["draft", "published"].includes(status)) {
      return NextResponse.json(
        { success: false, message: "Invalid product status." },
        { status: 400 }
      );
    }

    const name =
      typeof body.name === "string"
        ? body.name.trim()
        : existingProduct.name || "";

    const description =
      typeof body.description === "string"
        ? body.description.trim()
        : existingProduct.description || "";

    const longDescription =
      typeof body.longDescription === "string"
        ? body.longDescription.trim()
        : existingProduct.longDescription || "";

    const fragranceProfile =
      typeof body.fragranceProfile === "string"
        ? body.fragranceProfile.trim()
        : existingProduct.fragranceProfile || "";
    const fragranceIntroduction =
      typeof body.fragranceIntroduction === "string"
        ? body.fragranceIntroduction.trim()
        : existingProduct.fragranceIntroduction || "";

    const topNotes =
      typeof body.topNotes === "string"
        ? body.topNotes.trim()
        : existingProduct.topNotes || "";

    const middleNotes =
      typeof body.middleNotes === "string"
        ? body.middleNotes.trim()
        : existingProduct.middleNotes || "";

    const baseNotes =
      typeof body.baseNotes === "string"
        ? body.baseNotes.trim()
        : existingProduct.baseNotes || "";

    const mainAccords = Array.isArray(body.mainAccords)
      ? body.mainAccords
          .filter((item: unknown): item is string => typeof item === "string")
          .map((item: string) => item.trim())
          .filter(Boolean)
      : existingProduct.mainAccords || [];

    const category =
      typeof body.category === "string"
        ? body.category
        : existingProduct.category || "";

    const categoryOther =
      typeof body.categoryOther === "string"
        ? body.categoryOther.trim()
        : existingProduct.categoryOther || "";

    const brand =
      typeof body.brand === "string"
        ? body.brand.trim()
        : existingProduct.brand || "";

    const manufacturer =
      typeof body.manufacturer === "string"
        ? body.manufacturer.trim()
        : existingProduct.manufacturer || "";
    const type =
      typeof body.type === "string"
        ? body.type.trim()
        : existingProduct.type || "";
    const gender = body.gender ?? existingProduct.gender ?? "unisex";
    const genderOther = typeof body.genderOther === "string" ? body.genderOther.trim() : (existingProduct.genderOther || "");

    const sizesInput = Array.isArray(body.sizes)
      ? body.sizes
      : (existingProduct.sizes || []).map((item: any) => ({
          size: item.size,
          regularPrice: item.regularPrice,
          salePrice: item.salePrice,
          image: item.image,
          stock: item.stock,
        }));

    const images = Array.isArray(body.images)
      ? body.images
      : existingProduct.images || [];

    const featured =
      typeof body.featured === "boolean"
        ? body.featured
        : existingProduct.featured;

    const bestSeller =
      typeof body.bestSeller === "boolean"
        ? body.bestSeller
        : existingProduct.bestSeller;

    const newArrival =
      typeof body.newArrival === "boolean"
        ? body.newArrival
        : existingProduct.newArrival;

    const active =
      typeof body.active === "boolean"
        ? body.active
        : existingProduct.active;

    // Validate shared product information.
    if (
      name.length > 150 ||
      description.length > 5000 ||
      longDescription.length > 10000 ||
      fragranceProfile.length > 10000 ||
      fragranceIntroduction.length > 5000 ||
      topNotes.length > 2000 ||
      middleNotes.length > 2000 ||
      baseNotes.length > 2000 ||
      !Array.isArray(mainAccords) ||
      mainAccords.length > 20 ||
      mainAccords.some((item: string) => item.length > 50) ||
      brand.length > 100 ||
      manufacturer.length > 100 ||
      type.length > 100 ||
      categoryOther.length > 100 ||
      (brand !== "" && typeof brand !== "string")
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid product information." },
        { status: 400 }
      );
    }

    if (
      category !== "" &&
      !ALLOWED_CATEGORIES.includes(category)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid product category." },
        { status: 400 }
      );
    }

    if (manufacturer.length > 100 || type.length > 100 || categoryOther.length > 100) {
      return NextResponse.json(
        { success: false, message: "Invalid manufacturer." },
        { status: 400 }
      );
    }

    if (!ALLOWED_GENDERS.includes(gender) || (gender === "other" && (!genderOther || genderOther.length > 100))) {
      return NextResponse.json(
        { success: false, message: "Invalid product gender." },
        { status: 400 }
      );
    }

    if (
      !Array.isArray(sizesInput) ||
      sizesInput.length > ALLOWED_SIZES.length
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid product sizes." },
        { status: 400 }
      );
    }

    const seenSizes = new Set<string>();
    const oldSizes = existingProduct.sizes || [];
    const updatedSizes = [];

    for (const item of sizesInput) {
      if (
        !item ||
        typeof item !== "object" ||
        !ALLOWED_SIZES.includes(item.size) ||
        seenSizes.has(item.size)
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid or duplicate product size." },
          { status: 400 }
        );
      }

      seenSizes.add(item.size);

      const oldSize = oldSizes.find(
        (old: any) => old.size === item.size
      );

      const regularPrice =
        item.regularPrice === "" ||
        item.regularPrice === null ||
        item.regularPrice === undefined
          ? null
          : Number(item.regularPrice);

      const salePrice =
        item.salePrice === "" ||
        item.salePrice === null ||
        item.salePrice === undefined
          ? null
          : Number(item.salePrice);

      const sizeStock =
        item.stock === "" ||
        item.stock === null ||
        item.stock === undefined
          ? 0
          : Number(item.stock);

      const sizeImage =
        typeof item.image === "string" && item.image.trim() !== ""
          ? item.image
          : oldSize?.image || "";

      if (
        !Number.isInteger(sizeStock) ||
        sizeStock < 0 ||
        (regularPrice !== null &&
          (!Number.isFinite(regularPrice) || regularPrice < 0)) ||
        (salePrice !== null &&
          (!Number.isFinite(salePrice) || salePrice < 0)) ||
        (salePrice !== null &&
          regularPrice !== null &&
          regularPrice > 0 &&
          salePrice >= regularPrice)
      ) {
        return NextResponse.json(
          { success: false, message: `Invalid pricing or stock for ${item.size}.` },
          { status: 400 }
        );
      }

      if (sizeImage !== "") {
        try {
          const imageUrl = new URL(sizeImage);
          if (!["http:", "https:"].includes(imageUrl.protocol)) {
            throw new Error("Invalid image URL");
          }
        } catch {
          return NextResponse.json(
            { success: false, message: `Invalid image URL for ${item.size}.` },
            { status: 400 }
          );
        }
      }

      updatedSizes.push({
        size: item.size,
        regularPrice,
        salePrice,
        image: sizeImage,
        stock: sizeStock,
      });
    }

    // Published products must contain complete required information.
    if (status === "published") {
      if (
        !name ||
        !ALLOWED_CATEGORIES.includes(category) ||
        (category === "other" && !categoryOther) ||
        !manufacturer ||
        !type ||
        updatedSizes.length === 0
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Product name, category, manufacturer and at least one size are required before publishing.",
          },
          { status: 400 }
        );
      }

      for (const item of updatedSizes) {
        if (
          item.regularPrice === null ||
          item.regularPrice <= 0 ||
          !item.image
        ) {
          return NextResponse.json(
            {
              success: false,
              message: `A valid regular price and image are required for ${item.size} before publishing.`,
            },
            { status: 400 }
          );
        }
      }
    }

    if (!Array.isArray(images) || images.length > 10) {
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
        { success: false, message: "Invalid product image URL." },
        { status: 400 }
      );
    }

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

    // Keep existing slug when the draft name is empty.
    let slug = existingProduct.slug;

    if (name && name !== existingProduct.name) {
      const baseSlug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 150) || "product";

      slug = baseSlug;
      let suffix = 1;

      while (
        await Product.exists({
          slug,
          _id: { $ne: existingProduct._id },
        })
      ) {
        slug = `${baseSlug}-${suffix}`;
        suffix++;
      }
    }

    const firstSize = updatedSizes[0];

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      {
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
        sizes: updatedSizes,

        // Legacy price fields use the first selected size.
        price: firstSize
          ? firstSize.salePrice ?? firstSize.regularPrice ?? 0
          : 0,

        compareAtPrice:
          firstSize?.salePrice !== null &&
          firstSize?.salePrice !== undefined
            ? firstSize.regularPrice ?? 0
            : 0,

        images,
        category,
        categoryOther: category === "other" ? categoryOther : "",
        brand,
        manufacturer,
        type,
        gender,
        genderOther: gender === "other" ? genderOther : "",
        stock: updatedSizes.reduce(
          (total, item) => total + item.stock,
          0
        ),
        featured,
        bestSeller,
        newArrival,
        active,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    return NextResponse.json({
      success: true,
      message:
        status === "draft"
          ? "Product saved as draft."
          : "Product published successfully.",
      product: updatedProduct,
    });
  } catch (error) {
    console.error("Admin Product PUT error:", error);

    if (error instanceof mongoose.Error.ValidationError) {
      return NextResponse.json(
        { success: false, message: "Product validation failed." },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Unable to update product." },
      { status: 500 }
    );
  }
}
// DELETE PRODUCT
export async function DELETE(
  _request: Request,
  { params }: RouteContext
) {
  try {
    if (!(await verifyAdminSession())) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid product ID." },
        { status: 400 }
      );
    }

    await connectDB();

    const product = await Product.findByIdAndDelete(id);

    if (!product) {
      return NextResponse.json(
        { success: false, message: "Product not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Product deleted successfully.",
    });
  } catch (error) {
    console.error("Admin Product DELETE error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to delete product." },
      { status: 500 }
    );
  }
}



