import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Product from "@/lib/models/Product";
import { verifyAdminSession } from "@/lib/auth/admin";

const ALLOWED_SIZES = [
  "3g", "6g", "12g", "25g", "50g",
  "100g", "250g", "500g", "1000g", "1000g / 1Kg", "50ml Spray", "5ml Tester",
];

const ALLOWED_CATEGORIES = [
  "French Designer Impressions",
  "Oriental Perfume Oils",
  "other",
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

function validImageUrl(value: unknown): value is string {
  if (typeof value !== "string" || !value.trim()) return false;

  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol);
  } catch {
    return false;
  }
}

function makeSlug(value: string) {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 140) || "product"
  );
}

async function generateProductCode() {
  const existingCodes = await Product.find({
    productCode: /^PP\d+$/i,
  }).select("productCode").lean();

  const highest = existingCodes.reduce(
    (current: number, item: any) => {
      const match = String(item.productCode || "").match(/^PP(\d+)$/i);
      return match ? Math.max(current, Number(match[1])) : current;
    },
    0
  );

  let number = highest + 1;
  let code = `PP${String(number).padStart(3, "0")}`;

  while (await Product.exists({ productCode: code })) {
    number++;
    code = `PP${String(number).padStart(3, "0")}`;
  }

  return code;
}

export async function POST(request: Request) {
  try {
    if (!(await verifyAdminSession())) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    if (
      !Array.isArray(body.products) ||
      body.products.length === 0 ||
      body.products.length > 25
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Send between 1 and 25 products per batch.",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const imported: string[] = [];
    const skipped: string[] = [];
    const errors: { productCode: string; message: string }[] = [];

    for (const item of body.products) {
      let productCode = "";

      try {
        const name =
          typeof item?.name === "string" ? item.name.trim() : "";

        const description =
          typeof item?.description === "string"
            ? item.description.trim()
            : "";

        const longDescription =
          typeof item?.longDescription === "string"
            ? item.longDescription.trim()
            : "";

        const fragranceProfile =
          typeof item?.fragranceProfile === "string"
            ? item.fragranceProfile.trim()
            : "";

        const rawCategory =
          typeof item?.category === "string"
            ? item.category.trim()
            : "";

        const normalizedCategory = rawCategory.toLowerCase();

        const category =
          ["french designer impressions", "french designer impression"].includes(normalizedCategory)
            ? "French Designer Impressions"
            : normalizedCategory === "oriental perfume oils"
              ? "Oriental Perfume Oils"
              : rawCategory
                ? "other"
                : "";

        const categoryOther =
          category === "other" ? rawCategory : "";

        const brand =
          typeof item?.brand === "string" ? item.brand.trim() : "";

        const manufacturer =
          typeof item?.manufacturer === "string"
            ? item.manufacturer.trim()
            : "";

        const type =
          typeof item?.type === "string" ? item.type.trim() : "";

        const genderRaw = typeof item?.gender === "string" ? item.gender.trim() : "";

        const normalizedGender = genderRaw.toLowerCase();

        const gender = ["men", "women", "unisex"].includes(normalizedGender) ? normalizedGender : "other";

        const genderOther = typeof item?.genderOther === "string" ? item.genderOther.trim() : (gender === "other" && normalizedGender !== "other" ? genderRaw : "");

        if (!name || name.length > 150) {
          throw new Error("Product name is required and must be under 150 characters.");
        }

        if (description.length > 5000) {
          throw new Error("Short description exceeds 5000 characters.");
        }

        if (longDescription.length > 10000) {
          throw new Error("Long description exceeds 10000 characters.");
        }

        if (fragranceProfile.length > 10000) {
          throw new Error("Fragrance Profile / Notes exceeds 10000 characters.");
        }

        if (!ALLOWED_CATEGORIES.includes(category)) {
          throw new Error("Invalid or missing product category.");
        }

        if (!ALLOWED_MANUFACTURERS.includes(manufacturer)) {
          throw new Error("Invalid or missing manufacturer.");
        }

        if (!type || type.length > 100) {
          throw new Error("Fragrance Type is required and must be under 100 characters.");
        }

        if (!genderRaw || genderOther.length > 100) {
          throw new Error("For value is required and must be under 100 characters.");
        }

        if (brand.length > 100) {
          throw new Error("Brand name is too long.");
        }

        if (!Array.isArray(item.sizes) || item.sizes.length === 0) {
          throw new Error("At least one product size is required.");
        }

        const seenSizes = new Set<string>();

        const sizes = item.sizes.map((size: any) => {
          if (
            !size ||
            typeof size.size !== "string" ||
            !ALLOWED_SIZES.includes(size.size) ||
            seenSizes.has(size.size)
          ) {
            throw new Error("Invalid or duplicate product size.");
          }

          seenSizes.add(size.size);

          const regularPrice = Number(size.regularPrice);
          const salePrice =
            size.salePrice === null ||
            size.salePrice === undefined ||
            size.salePrice === ""
              ? null
              : Number(size.salePrice);

          const stock = Number(size.stock);

          if (!Number.isFinite(regularPrice) || regularPrice < 0) {
            throw new Error(`${size.size}: Regular price must be a valid non-negative number.`);
          }

          if (
            salePrice !== null &&
            (!Number.isFinite(salePrice) || salePrice < 0)
          ) {
            throw new Error(`${size.size}: Sale price must be zero or greater.`);
          }

          const effectiveSalePrice =
            salePrice !== null && salePrice < regularPrice ? salePrice : null;

          if (!Number.isInteger(stock) || stock < 0) {
            throw new Error(`${size.size}: Stock must be a non-negative whole number.`);
          }

          if (size.image && !validImageUrl(size.image)) {
            throw new Error(`${size.size}: A valid uploaded image is required.`);
          }

          return {
            size: size.size,
            regularPrice,
            salePrice: effectiveSalePrice,
            image: size.image,
            stock,
          };
        });

        const suppliedProductCode =
          typeof item?.productCode === "string"
            ? item.productCode.trim()
            : "";

        productCode = suppliedProductCode || await generateProductCode();

        if (suppliedProductCode && suppliedProductCode.length > 100) {
          throw new Error("Product ID must be under 100 characters.");
        }

        if (suppliedProductCode) {
          const existingProduct = await Product.findOne({ productCode });

          if (existingProduct) {
            for (const existingSize of existingProduct.sizes) {
              const incomingSize = sizes.find(
                (size: any) => size.size === existingSize.size
              );

              if (incomingSize?.image) {
                existingSize.image = incomingSize.image;
              }
            }

            existingProduct.images = [
              ...new Set(
                existingProduct.sizes
                  .map((size: any) => size.image)
                  .filter((image: string) => Boolean(image))
              ),
            ];

            await existingProduct.save();
            imported.push(productCode);
            continue;
          }
        }

        const baseSlug = makeSlug(`${name}-${productCode}`);
        let slug = baseSlug;
        let suffix = 1;

        while (await Product.exists({ slug })) {
          slug = `${baseSlug}-${suffix}`;
          suffix++;
        }

        const firstSize = sizes[0];

        const images = [
          ...new Set(sizes.map((size: any) => size.image)),
        ];

        await Product.create({
          productCode,
          status: "published",
          name,
          slug,
          description,
          longDescription,
          fragranceProfile,
          category,
          categoryOther,
          brand,
          manufacturer,
          type,
          gender,
          genderOther,
          sizes,
          images,
          price: firstSize.salePrice ?? firstSize.regularPrice,
          compareAtPrice:
            firstSize.salePrice !== null
              ? firstSize.regularPrice
              : 0,
          stock: sizes.reduce(
            (total: number, size: any) => total + size.stock,
            0
          ),
          featured: false,
          bestSeller: false,
          newArrival: false,
          active: true,
        });

        imported.push(productCode);
      } catch (error) {
        errors.push({
          productCode: productCode || "Not generated",
          message:
            error instanceof Error
              ? error.message
              : "Unable to import product.",
        });
      }
    }

    return NextResponse.json({
      success: true,
      importedCount: imported.length,
      skippedCount: skipped.length,
      failedCount: errors.length,
      imported,
      skipped,
      errors,
    });
  } catch (error) {
    console.error("Bulk Import API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Bulk import batch failed.",
      },
      { status: 500 }
    );
  }
}