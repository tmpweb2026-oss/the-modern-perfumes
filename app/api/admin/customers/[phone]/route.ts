
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Order from "@/lib/models/Order";
import HiddenCustomer from "@/lib/models/HiddenCustomer";
import { verifyAdminSession } from "@/lib/auth/admin";

type RouteContext = {
  params: Promise<{
    phone: string;
  }>;
};

export async function GET(
  request: NextRequest,
  { params }: RouteContext
) {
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

    const { phone } = await params;

    if (!phone || phone.length > 30) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid customer phone number.",
        },
        { status: 400 }
      );
    }

    const orders = await Order.find({
      "customer.phone": phone,
    })
      .sort({ createdAt: -1 })
      .select(
        "orderNumber customer items shippingAddress paymentMethod paymentStatus subtotal shippingFee discount total status notes createdAt updatedAt"
      )
      .lean();

    if (!orders.length) {
      return NextResponse.json(
        {
          success: false,
          message: "Customer or order history not found.",
        },
        { status: 404 }
      );
    }

    const customer = {
      name: orders[0].customer?.name || "Unknown Customer",
      email: orders[0].customer?.email || "",
      phone: orders[0].customer?.phone || phone,
      totalOrders: orders.length,
      totalSpent: orders.reduce(
        (sum, order) =>
          order.status !== "Cancelled"
            ? sum + (order.total || 0)
            : sum,
        0
      ),
      lastOrderDate: orders[0].createdAt,
      firstOrderDate: orders[orders.length - 1].createdAt,
    };

    return NextResponse.json({
      success: true,
      customer,
      orders,
    });
  } catch (error) {
    console.error("Customer history GET error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch customer purchase history.",
      },
      { status: 500 }
    );
  }
}


export async function DELETE(
  _request: NextRequest,
  { params }: RouteContext
) {
  try {
    const admin = await verifyAdminSession();
    if (!admin) {
      return NextResponse.json({ success: false, message: "Unauthorized access." }, { status: 401 });
    }

    await connectDB();
    const { phone } = await params;

    if (!phone || phone.length > 30) {
      return NextResponse.json({ success: false, message: "Invalid customer phone number." }, { status: 400 });
    }

    const ordersExist = await Order.exists({ "customer.phone": phone });
    if (!ordersExist) {
      return NextResponse.json({ success: false, message: "Customer not found." }, { status: 404 });
    }

    await HiddenCustomer.updateOne(
      { phone },
      { $setOnInsert: { phone } },
      { upsert: true }
    );

    return NextResponse.json({ success: true, message: "Customer hidden successfully. Order history is ?????." });
  } catch (error) {
    console.error("Hide customer error:", error);
    return NextResponse.json({ success: false, message: "Unable to hide customer." }, { status: 500 });
  }
}

export async function PATCH(
  _request: NextRequest,
  { params }: RouteContext
) {
  try {
    const admin = await verifyAdminSession();
    if (!admin) {
      return NextResponse.json({ success: false, message: "Unauthorized access." }, { status: 401 });
    }

    await connectDB();
    const { phone } = await params;

    if (!phone || phone.length > 30) {
      return NextResponse.json({ success: false, message: "Invalid customer phone number." }, { status: 400 });
    }

    await HiddenCustomer.deleteOne({ phone });
    return NextResponse.json({ success: true, message: "Customer restored successfully." });
  } catch (error) {
    console.error("Restore customer error:", error);
    return NextResponse.json({ success: false, message: "Unable to restore customer." }, { status: 500 });
  }
}
