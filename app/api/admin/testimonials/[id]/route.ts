import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Testimonial from "@/lib/models/Testimonial";
import { verifyAdminSession } from "@/lib/auth/admin";

type RouteContext = {
  params: Promise<{ id: string }>;
};

function isValidObjectId(id: string) {
  return mongoose.Types.ObjectId.isValid(id);
}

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
        { success: false, message: "Invalid testimonial ID." },
        { status: 400 }
      );
    }

    await connectDB();

    const testimonial = await Testimonial.findById(id).lean();

    if (!testimonial) {
      return NextResponse.json(
        { success: false, message: "Testimonial not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, testimonial });
  } catch (error) {
    console.error("Admin Testimonial GET error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to fetch testimonial." },
      { status: 500 }
    );
  }
}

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
        { success: false, message: "Invalid testimonial ID." },
        { status: 400 }
      );
    }

    const body = await request.json();

    await connectDB();

    const existing = await Testimonial.findById(id);

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Testimonial not found." },
        { status: 404 }
      );
    }

    const customerName =
      typeof body.customerName === "string"
        ? body.customerName.trim()
        : existing.customerName;

    const designation =
      body.designation === undefined
        ? existing.designation || ""
        : typeof body.designation === "string"
          ? body.designation.trim()
          : null;

    const review =
      typeof body.review === "string"
        ? body.review.trim()
        : existing.review;

    const rating =
      body.rating === undefined ? existing.rating : Number(body.rating);

    const image =
      body.image === undefined
        ? existing.image || ""
        : typeof body.image === "string"
          ? body.image.trim()
          : null;

    const status = body.status ?? existing.status ?? "published";

    if (
      typeof customerName !== "string" ||
      typeof review !== "string" ||
      customerName.length > 100 ||
      review.length > 2000 ||
      designation === null ||
      designation.length > 150 ||
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5 ||
      !["draft", "published"].includes(status) ||
      image === null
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

    const testimonial = await Testimonial.findByIdAndUpdate(
      id,
      { customerName, designation, review, rating, image, status },
      { new: true, runValidators: true }
    );

    return NextResponse.json({
      success: true,
      message:
        status === "draft"
          ? "Testimonial saved as draft."
          : "Testimonial published successfully.",
      testimonial,
    });
  } catch (error) {
    console.error("Admin Testimonial PUT error:", error);

    if (error instanceof mongoose.Error.ValidationError) {
      return NextResponse.json(
        { success: false, message: "Testimonial validation failed." },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Unable to update testimonial." },
      { status: 500 }
    );
  }
}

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
        { success: false, message: "Invalid testimonial ID." },
        { status: 400 }
      );
    }

    await connectDB();

    const testimonial = await Testimonial.findByIdAndDelete(id);

    if (!testimonial) {
      return NextResponse.json(
        { success: false, message: "Testimonial not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Testimonial deleted successfully.",
    });
  } catch (error) {
    console.error("Admin Testimonial DELETE error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to delete testimonial." },
      { status: 500 }
    );
  }
}

