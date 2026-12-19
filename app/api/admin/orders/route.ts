
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Order from "@/lib/models/Order";
import { verifyAdminSession } from "@/lib/auth/admin";

export async function GET(request: NextRequest) {
  try {
    const admin = await verifyAdminSession();

    if (!admin) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized access.",
        },
        { status: 401 }
      );
    }

    await connectDB();

    const { searchParams } = new URL(request.url);

    const status = searchParams.get("status");
    const search = searchParams.get("search");
    const page = Math.max(
      1,
      Number.parseInt(searchParams.get("page") || "1", 10) || 1
    );
    const limit = Math.min(
      100,
      Math.max(
        1,
        Number.parseInt(searchParams.get("limit") || "20", 10) || 20
      )
    );

    const filter: Record<string, unknown> = {};

    const allowedStatuses = [
      "Pending",
      "Processing",
      "Shipped",
      "Delivered",
      "Cancelled",
    ];

    if (status && status !== "all") {
      if (!allowedStatuses.includes(status)) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid order status.",
          },
          { status: 400 }
        );
      }

      filter.status = status;
    }

    if (search?.trim()) {
      const searchTerm = search.trim().slice(0, 100);
      const conditions: Record<string, unknown>[] = [
        { orderNumber: { $regex: searchTerm, $options: "i" } },
        { "customer.name": { $regex: searchTerm, $options: "i" } },
        { "customer.phone": { $regex: searchTerm, $options: "i" } },
      ];

      if (mongoose.Types.ObjectId.isValid(searchTerm)) {
        conditions.push({
          _id: new mongoose.Types.ObjectId(searchTerm),
        });
      }

      filter.$or = conditions;
    }

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Order.countDocuments(filter),
    ]);

    return NextResponse.json({
      success: true,
      orders,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Admin orders GET error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch orders.",
      },
      { status: 500 }
    );
  }
}
