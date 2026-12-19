
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import Admin from "@/lib/models/Admin";
import { connectDB } from "@/lib/mongodb";

const ADMIN_SECRET = process.env.ADMIN_SECRET;

if (!ADMIN_SECRET) {
  throw new Error("ADMIN_SECRET is missing from .env.local");
}

const secretKey = new TextEncoder().encode(ADMIN_SECRET);

export async function verifyAdminCredentials(
  email: string,
  password: string
) {
  const bcrypt = await import("bcryptjs");

  await connectDB();

  const admin = await Admin.findOne({
    email: email.trim().toLowerCase(),
    active: true,
  }).select("+password");

  if (!admin) return false;

  return bcrypt.compare(password, admin.password);
}

export async function createAdminSession(email: string) {
  await connectDB();

  const admin = await Admin.findOne({
    email: email.trim().toLowerCase(),
    active: true,
  });

  if (!admin) {
    throw new Error("Admin account not found or inactive.");
  }

  const token = await new SignJWT({
    email: admin.email,
    role: "admin",
    sessionVersion: admin.sessionVersion,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secretKey);

  const cookieStore = await cookies();

  cookieStore.set("admin_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function verifyAdminSession() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("admin_token")?.value;

    if (!token) return false;

    const { payload } = await jwtVerify(token, secretKey);

    if (
      payload.role !== "admin" ||
      typeof payload.email !== "string" ||
      typeof payload.sessionVersion !== "number"
    ) {
      return false;
    }

    await connectDB();

    const admin = await Admin.findOne({
      email: payload.email,
      active: true,
    });

    if (!admin) return false;

    return admin.sessionVersion === payload.sessionVersion;
  } catch {
    return false;
  }
}

export async function destroyAdminSession() {
  const cookieStore = await cookies();

  cookieStore.set("admin_token", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
}
