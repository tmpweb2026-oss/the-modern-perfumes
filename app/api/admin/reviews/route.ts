import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Review from "@/lib/models/Review";
import { verifyAdminSession } from "@/lib/auth/admin";

// GET ALL CUSTOMER REVIEWS - ADMIN ONLY
export async function GET() {
  try {
    if (!(await verifyAdminSession())) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();

    const reviews = await Review.find({})
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    console.error("Admin Reviews GET error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch reviews." },
      { status: 500 }
    );
  }
}
