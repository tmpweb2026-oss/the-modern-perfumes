
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import Admin from "@/lib/models/Admin";
import {
  verifyAdminSession,
  destroyAdminSession,
} from "@/lib/auth/admin";

export async function POST(request: Request) {
  try {
    const isAuthenticated = await verifyAdminSession();

    if (!isAuthenticated) {
      return NextResponse.json(
        { success: false, message: "Please login first." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const currentPassword =
      typeof body.currentPassword === "string"
        ? body.currentPassword
        : "";

    const newPassword =
      typeof body.newPassword === "string"
        ? body.newPassword
        : "";

    const confirmPassword =
      typeof body.confirmPassword === "string"
        ? body.confirmPassword
        : "";

    if (!currentPassword || !newPassword || !confirmPassword) {
      return NextResponse.json(
        { success: false, message: "All fields are required." },
        { status: 400 }
      );
    }

    if (newPassword.length < 12 || newPassword.length > 128) {
      return NextResponse.json(
        {
          success: false,
          message: "Password must be between 12 and 128 characters.",
        },
        { status: 400 }
      );
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        { success: false, message: "New passwords do not match." },
        { status: 400 }
      );
    }

    if (currentPassword === newPassword) {
      return NextResponse.json(
        {
          success: false,
          message: "New password must be different.",
        },
        { status: 400 }
      );
    }

    const cookieStore = await import("next/headers");
    const cookies = await cookieStore.cookies();
    const token = cookies.get("admin_token")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Session expired. Login again." },
        { status: 401 }
      );
    }

    const { jwtVerify } = await import("jose");

    const secret = process.env.ADMIN_SECRET;

    if (!secret) {
      throw new Error("ADMIN_SECRET is missing.");
    }

    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret)
    );

    if (typeof payload.email !== "string") {
      return NextResponse.json(
        { success: false, message: "Invalid session." },
        { status: 401 }
      );
    }

    await connectDB();

    const admin = await Admin.findOne({
      email: payload.email,
      active: true,
    }).select("+password");

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Admin account not found." },
        { status: 404 }
      );
    }

    const isValid = await bcrypt.compare(
      currentPassword,
      admin.password
    );

    if (!isValid) {
      return NextResponse.json(
        { success: false, message: "Current password is incorrect." },
        { status: 400 }
      );
    }

    admin.password = await bcrypt.hash(newPassword, 12);
    admin.passwordChangedAt = new Date();
    admin.sessionVersion += 1;

    await admin.save();

    await destroyAdminSession();

    return NextResponse.json({
      success: true,
      message: "Password changed successfully. Please login again.",
    });
  } catch (error) {
    console.error("Change password error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to change password. Please try again.",
      },
      { status: 500 }
    );
  }
}
