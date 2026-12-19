
import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/auth/admin";
import { connectDB } from "@/lib/mongodb";
import Admin from "@/lib/models/Admin";

export async function GET() {
  try {
    const isAuthenticated = await verifyAdminSession();

    if (!isAuthenticated) {
      return NextResponse.json(
        {
          success: false,
          authenticated: false,
          message: "Not authenticated.",
        },
        { status: 401 }
      );
    }

    const { cookies } = await import("next/headers");
    const cookieStore = await cookies();
    const token = cookieStore.get("admin_token")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, authenticated: false },
        { status: 401 }
      );
    }

    const { jwtVerify } = await import("jose");
    const secret = new TextEncoder().encode(process.env.ADMIN_SECRET);
    const { payload } = await jwtVerify(token, secret);

    await connectDB();

    const admin = await Admin.findOne({
      email: payload.email,
      active: true,
    }).select("name email role");

    if (!admin) {
      return NextResponse.json(
        { success: false, authenticated: false },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      authenticated: true,
      admin,
    });
  } catch (error) {
    console.error("Admin session error:", error);

    return NextResponse.json(
      {
        success: false,
        authenticated: false,
        message: "Unable to verify session.",
      },
      { status: 500 }
    );
  }
}
