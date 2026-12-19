import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Product from "@/lib/models/Product";
import Review from "@/lib/models/Review";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get("productId");

    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return NextResponse.json(
        { success: false, message: "Valid product ID is required." },
        { status: 400 }
      );
    }

    await connectDB();

    const reviews = await Review.find({
      productId,
      status: "pending",
    })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    console.error("Reviews GET error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to fetch reviews." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const productId =
      typeof body.productId === "string" ? body.productId.trim() : "";
    const customerName =
      typeof body.customerName === "string" ? body.customerName.trim() : "";
    const reviewText =
      typeof body.review === "string" ? body.review.trim() : "";
    const rating = Number(body.rating);

    if (
      !mongoose.Types.ObjectId.isValid(productId) ||
      !customerName ||
      customerName.length > 100 ||
      !reviewText ||
      reviewText.length > 2000 ||
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      return NextResponse.json(
        { success: false, message: "Please provide valid review details." },
        { status: 400 }
      );
    }

    await connectDB();

    const product = await Product.findOne({
      _id: productId,
      active: true,
      $or: [
        { status: "published" },
        { status: { $exists: false } },
      ],
    }).select("_id name slug");

    if (!product) {
      return NextResponse.json(
        { success: false, message: "Product not found." },
        { status: 404 }
      );
    }

    const savedReview = await Review.create({
      productId: product._id,
      productName: product.name,
      productSlug: product.slug,
      customerName,
      rating,
      review: reviewText,
      status: "pending",
    });

    return NextResponse.json(
      {
        success: true,
        message: "Thank you! Your review is submitted and awaiting admin approval.",
        review: savedReview,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Reviews POST error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to submit your review." },
      { status: 500 }
    );
  }
}