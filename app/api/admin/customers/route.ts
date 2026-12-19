
import { NextRequest, NextResponse } from "next/server";
import type { PipelineStage } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Order from "@/lib/models/Order";
import HiddenCustomer from "@/lib/models/HiddenCustomer";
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

    const search = searchParams.get("search")?.trim().slice(0, 100);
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

    const showHidden = searchParams.get("showHidden") === "1";

    const hiddenCustomers = await HiddenCustomer.find().select("phone").lean();
    const hiddenPhones = hiddenCustomers.map((customer) => customer.phone);

    const matchStages: PipelineStage[] = [];

    if (search) {
      matchStages.push({
        $match: {
          $or: [
            { "customer.name": { $regex: search, $options: "i" } },
            { "customer.email": { $regex: search, $options: "i" } },
            { "customer.phone": { $regex: search, $options: "i" } },
          ],
        },
      });
    }

    matchStages.push({
      $match: {
        "customer.phone": showHidden
          ? { $in: hiddenPhones }
          : { $nin: hiddenPhones },
      },
    });

    const pipeline: PipelineStage[] = [
      ...matchStages,

      {
        $sort: {
          createdAt: -1,
        },
      },

      {
        $group: {
          _id: "$customer.phone",

          name: {
            $first: "$customer.name",
          },

          email: {
            $first: "$customer.email",
          },

          phone: {
            $first: "$customer.phone",
          },

          totalOrders: {
            $sum: 1,
          },

          totalSpent: {
            $sum: {
              $cond: [
                { $ne: ["$status", "Cancelled"] },
                "$total",
                0,
              ],
            },
          },

          lastOrderDate: {
            $max: "$createdAt",
          },
        },
      },

      {
        $sort: {
          lastOrderDate: -1,
        },
      },

      {
        $facet: {
          customers: [
            { $skip: (page - 1) * limit },
            { $limit: limit },
          ],

          metadata: [
            { $count: "total" },
          ],
        },
      },
    ];

    const result = await Order.aggregate(pipeline);

    const customers = result[0]?.customers || [];
    const total = result[0]?.metadata?.[0]?.total || 0;

    return NextResponse.json({
      success: true,
      customers,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Admin customers GET error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch customers.",
      },
      { status: 500 }
    );
  }
}

