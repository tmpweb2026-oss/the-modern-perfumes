import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Order from "@/lib/models/Order";


function normalizePhone(value: string) {
  return value.replace(/\D/g, "").slice(-10);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const orderNumber =
      typeof body.orderNumber === "string"
        ? body.orderNumber.trim().toUpperCase().slice(0, 60)
        : "";

    const phone =
      typeof body.phone === "string"
        ? normalizePhone(body.phone)
        : "";

    if (!orderNumber || phone.length !== 10) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid order number and phone number." },
        { status: 400 }
      );
    }

    await connectDB();

    const order = await Order.findOne({ orderNumber })
      .select("orderNumber customer.phone status items.name items.size items.quantity createdAt updatedAt")
      .lean();

    if (!order || normalizePhone(order.customer.phone) !== phone) {
      return NextResponse.json(
        {
          success: false,
          message: "No order found with these details. Please check your Order Number and Phone Number.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      order: {
        orderNumber: order.orderNumber,
        status: order.status,
        items: order.items.map((item: { name: string; size?: string; quantity: number }) => ({
          name: item.name,
          size: item.size || "",
          quantity: item.quantity,
        })),
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
      },
    });
  } catch (error) {
    console.error("Order tracking error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to track your order right now. Please try again." },
      { status: 500 }
    );
  }
}


export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();

    const orderNumber =
      typeof body.orderNumber === "string"
        ? body.orderNumber.trim().toUpperCase().slice(0, 60)
        : "";

    const phone =
      typeof body.phone === "string"
        ? normalizePhone(body.phone)
        : "";

    if (!orderNumber || phone.length !== 10) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid order number and phone number." },
        { status: 400 }
      );
    }

    await connectDB();

    const order = await Order.findOne({ orderNumber }).select("_id customer.phone");

    if (!order || normalizePhone(order.customer.phone) !== phone) {
      return NextResponse.json(
        {
          success: false,
          message: "Order verification failed. Please check your details.",
        },
        { status: 404 }
      );
    }

    await Order.findOneAndDelete({
      _id: order._id,
      orderNumber,
    });

    return NextResponse.json({
      success: true,
      message: "Your order has been deleted successfully.",
    });
  } catch (error) {
    console.error("Customer order deletion error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to delete your order. Please try again." },
      { status: 500 }
    );
  }
}


