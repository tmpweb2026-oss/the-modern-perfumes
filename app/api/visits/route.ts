
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Visit from "@/lib/models/Visit";
import { randomUUID } from "crypto";

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    let visitorId = request.cookies.get("visitor_id")?.value;

    if (!visitorId || !/^[a-f0-9-]{36}$/i.test(visitorId)) {
      visitorId = randomUUID();
    }

    const visitDate = new Date().toLocaleDateString("en-CA", {
      timeZone: "Asia/Karachi",
    });

    await Visit.updateOne(
      { visitorId, visitDate },
      { $setOnInsert: { visitorId, visitDate } },
      { upsert: true }
    );

    const response = NextResponse.json({ success: true });

    response.cookies.set("visitor_id", visitorId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });

    return response;
  } catch (error) {
    console.error("Visit tracking error:", error);

    return NextResponse.json(
      { success: false },
      { status: 500 }
    );
  }
}
