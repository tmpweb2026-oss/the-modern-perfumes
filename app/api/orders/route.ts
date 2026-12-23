import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Order from "@/lib/models/Order";
import Product from "@/lib/models/Product";
import { sendOrderNotification } from "@/lib/email";


type SubmittedItem = {
  productId: string;
  size: string;
  quantity: number;
};

function cleanText(value: unknown, maxLength: number) {
  return typeof value === "string"
    ? value.trim().slice(0, maxLength)
    : "";
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const name = cleanText(body.name, 100);
    const email = cleanText(body.email, 150).toLowerCase();
    const phone = cleanText(body.phone, 30);
    const address = cleanText(body.address, 300);
    const city = cleanText(body.city, 100);
    const province = cleanText(body.province, 100);
    const postalCode = cleanText(body.postalCode, 20);
    const notes = cleanText(body.notes, 500);

    if (!name || !phone || !address || !city) {
      return NextResponse.json(
        { success: false, message: "Please complete all required customer and delivery fields." },
        { status: 400 }
      );
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 30) {
      return NextResponse.json(
        { success: false, message: "Your cart is empty or contains too many items." },
        { status: 400 }
      );
    }

    const submittedItems = body.items as SubmittedItem[];

    for (const item of submittedItems) {
      if (
        !item ||
        typeof item.productId !== "string" ||
        !mongoose.Types.ObjectId.isValid(item.productId) ||
        typeof item.size !== "string" ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 20
      ) {
        return NextResponse.json(
          { success: false, message: "One or more cart items are invalid." },
          { status: 400 }
        );
      }
    }

    const uniqueItemKeys = new Set<string>();

    for (const item of submittedItems) {
      const itemKey = `${item.productId.toLowerCase()}::${item.size.trim().toLowerCase()}`;

      if (uniqueItemKeys.has(itemKey)) {
        return NextResponse.json(
          { success: false, message: "Duplicate product sizes are not allowed in the same order." },
          { status: 400 }
        );
      }

      uniqueItemKeys.add(itemKey);
    }

    await connectDB();

    const orderItems = [];
    let subtotal = 0;

    for (const item of submittedItems) {
      const product = await Product.findOne({
        _id: item.productId,
        active: true,
        $or: [
          { status: "published" },
          { status: { $exists: false } },
        ],
      }).lean();

      if (!product) {
        return NextResponse.json(
          { success: false, message: "A product in your cart is no longer available. Please refresh your cart." },
          { status: 409 }
        );
      }

      const sizes = (Array.isArray(product.sizes) ? product.sizes : []) as Array<{
        size: string;
        regularPrice?: number | null;
        salePrice?: number | null;
        image?: string;
        stock?: number | null;
      }>;
      let selectedSize: (typeof sizes)[number] | undefined;

      if (sizes.length > 0) {
        selectedSize = sizes.find((entry) => entry.size === item.size);

        if (!selectedSize) {
          return NextResponse.json(
            { success: false, message: `${product.name}: selected size is no longer available.` },
            { status: 409 }
          );
        }

        if ((selectedSize.stock ?? 0) < item.quantity) {
          return NextResponse.json(
            { success: false, message: `${product.name} (${item.size}): insufficient stock.` },
            { status: 409 }
          );
        }
      } else if (item.size) {
        return NextResponse.json(
          { success: false, message: `${product.name}: please select the correct product option.` },
          { status: 409 }
        );
      } else if ((product.stock ?? 0) < item.quantity) {
        return NextResponse.json(
          { success: false, message: `${product.name}: insufficient stock.` },
          { status: 409 }
        );
      }

      const regularPrice = selectedSize?.regularPrice ?? product.price ?? 0;
      const salePrice = selectedSize?.salePrice;
      const price = salePrice != null && salePrice > 0
        ? salePrice
        : regularPrice;

      if (!Number.isFinite(price) || price < 0) {
        return NextResponse.json(
          { success: false, message: `${product.name}: invalid product price.` },
          { status: 400 }
        );
      }

      const itemSubtotal = price * item.quantity;
      subtotal += itemSubtotal;

      orderItems.push({
        product: product._id,
        name: product.name,
        size: selectedSize?.size || "",
        image: selectedSize?.image || product.images?.[0] || "",
        price,
        quantity: item.quantity,
        subtotal: itemSubtotal,
      });
    }

    const shippingFee = 0;
    const discount = 0;
    const total = subtotal + shippingFee - discount;

    const orderNumber = `TMP-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const order = await Order.create({
      orderNumber,
      customer: { name, email, phone },
      items: orderItems,
      shippingAddress: {
        address,
        city,
        province,
        postalCode,
        country: "Pakistan",
      },
      paymentMethod: "Bank Transfer",
      paymentStatus: "Pending",
      subtotal,
      shippingFee,
      discount,
      total,
      status: "Pending",
      notes,
    });

    try {
      await sendOrderNotification({
        orderNumber: order.orderNumber,
        customer: {
          name: order.customer.name,
          email: order.customer.email,
          phone: order.customer.phone,
        },
        items: orderItems.map((item) => ({
          name: item.name,
          size: item.size,
          quantity: item.quantity,
          price: item.price,
          subtotal: item.subtotal,
        })),
        shippingAddress: {
          address: order.shippingAddress.address,
          city: order.shippingAddress.city,
          province: order.shippingAddress.province,
          postalCode: order.shippingAddress.postalCode,
          country: order.shippingAddress.country,
        },
        subtotal: order.subtotal,
        shippingFee: order.shippingFee,
        total: order.total,
      });
    } catch (emailError) {
      console.error("Order notification email failed:", emailError);
    }
    return NextResponse.json(
      {
        success: true,
        message: "Your order has been placed successfully.",
        order: {
          orderNumber: order.orderNumber,
          subtotal: order.subtotal,
          shippingFee: order.shippingFee,
          total: order.total,
          paymentMethod: order.paymentMethod,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Customer order creation error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to place your order. Please try again." },
      { status: 500 }
    );
  }
}



