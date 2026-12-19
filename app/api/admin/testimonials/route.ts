import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Testimonial from "@/lib/models/Testimonial";
import { verifyAdminSession } from "@/lib/auth/admin";

// GET ALL TESTIMONIALS - ADMIN ONLY
export async function GET() {
  try {
    if (!(await verifyAdminSession())) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();

    const testimonials = await Testimonial.find({})
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      count: testimonials.length,
      testimonials,
    });
  } catch (error) {
    console.error("Admin Testimonials GET error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch testimonials." },
      { status: 500 }
    );
  }
}

// ADD TESTIMONIAL - ADMIN ONLY
export async function POST(request: Request) {
  try {
    if (!(await verifyAdminSession())) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const customerName =
      typeof body.customerName === "string"
        ? body.customerName.trim()
        : "";

    const review =
      typeof body.review === "string"
        ? body.review.trim()
        : "";

    const designation =
      typeof body.designation === "string"
        ? body.designation.trim()
        : "";

    const rating = Number(body.rating);
    const image =
      typeof body.image === "string" ? body.image.trim() : "";

    const status = body.status ?? "published";

    if (
      !["draft", "published"].includes(status) ||
      customerName.length > 100 ||
      designation.length > 150 ||
      review.length > 2000 ||
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid testimonial information." },
        { status: 400 }
      );
    }

    if (status === "published" && (!customerName || !review)) {
      return NextResponse.json(
        {
          success: false,
          message: "Customer name and review are required before publishing.",
        },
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
          { success: false, message: "Invalid customer image URL." },
          { status: 400 }
        );
      }
    }

    await connectDB();

    const testimonial = await Testimonial.create({
      customerName,
      designation,
      review,
      rating,
      image,
      status,
    });

    return NextResponse.json(
      {
        success: true,
        message:
          status === "draft"
            ? "Testimonial saved as draft."
            : "Testimonial published successfully.",
        testimonial,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Admin Testimonials POST error:", error);

    if (error instanceof mongoose.Error.ValidationError) {
      return NextResponse.json(
        { success: false, message: "Testimonial validation failed." },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Unable to create testimonial." },
      { status: 500 }
    );
  }
}

