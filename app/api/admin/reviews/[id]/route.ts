import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Review from "@/lib/models/Review";
import { verifyAdminSession } from "@/lib/auth/admin";

// APPROVE OR HIDE REVIEW - ADMIN ONLY
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!(await verifyAdminSession())) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid review ID." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const status = body.status;

    if (!["published", "pending"].includes(status)) {
      return NextResponse.json(
        { success: false, message: "Invalid review status." },
        { status: 400 }
      );
    }

    await connectDB();

    const review = await Review.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );

    if (!review) {
      return NextResponse.json(
        { success: false, message: "Review not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message:
        status === "published"
          ? "Review approved and published."
          : "Review hidden successfully.",
      review,
    });
  } catch (error) {
    console.error("Admin Review PATCH error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update review." },
      { status: 500 }
    );
  }
}

// DELETE REVIEW - ADMIN ONLY
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!(await verifyAdminSession())) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid review ID." },
        { status: 400 }
      );
    }

    await connectDB();

    const review = await Review.findByIdAndDelete(id);

    if (!review) {
      return NextResponse.json(
        { success: false, message: "Review not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Review deleted successfully.",
    });
  } catch (error) {
    console.error("Admin Review DELETE error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to delete review." },
      { status: 500 }
    );
  }
}
