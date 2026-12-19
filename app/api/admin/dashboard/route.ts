
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Product from "@/lib/models/Product";
import Order from "@/lib/models/Order";
import Visit from "@/lib/models/Visit";
import { verifyAdminSession } from "@/lib/auth/admin";

export async function GET() {
  try {
    const admin = await verifyAdminSession();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();

    const today = new Date().toLocaleDateString("en-CA", {
      timeZone: "Asia/Karachi",
    });

    const [
      totalProducts,
      activeProducts,
      inactiveProducts,
      totalOrders,
      pendingOrders,
      processingOrders,
      shippedOrders,
      deliveredOrders,
      cancelledOrders,
      todayVisitors,
      recentOrders,
    ] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ active: true }),
      Product.countDocuments({ active: false }),

      Order.countDocuments(),
      Order.countDocuments({ status: "Pending" }),
      Order.countDocuments({ status: "Processing" }),
      Order.countDocuments({ status: "Shipped" }),
      Order.countDocuments({ status: "Delivered" }),
      Order.countDocuments({ status: "Cancelled" }),

      Visit.countDocuments({ visitDate: today }),

      Order.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select(
          "orderNumber customer items total status paymentStatus createdAt"
        )
        .lean(),
    ]);

    return NextResponse.json({
      success: true,

      stats: {
        totalProducts,
        activeProducts,
        inactiveProducts,
        totalOrders,
        pendingOrders,
        processingOrders,
        shippedOrders,
        deliveredOrders,
        cancelledOrders,
        todayVisitors,
      },

      recentOrders,
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load dashboard data",
      },
      { status: 500 }
    );
  }
}
