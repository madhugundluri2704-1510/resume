import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { findUserById, updateUser } from "@/lib/store";

const JWT_SECRET = process.env.JWT_SECRET || "resumebuilder_jwt_secret_2024";

export async function GET() {
  try {
    const token = cookies().get("token")?.value;
    if (!token) return NextResponse.json({}); // allow guest if needed, or return empty

    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    const useMongoDB = !!process.env.MONGODB_URI;

    if (useMongoDB) {
      await connectDB();
      const user = await User.findById(decoded.userId).select("currentProfile");
      return NextResponse.json(user?.currentProfile || {});
    } else {
      const user = findUserById(decoded.userId);
      return NextResponse.json(user?.currentProfile || {});
    }
  } catch {
    return NextResponse.json({});
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = cookies().get("token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    const profile = await request.json();
    const useMongoDB = !!process.env.MONGODB_URI;

    if (useMongoDB) {
      await connectDB();
      await User.findByIdAndUpdate(decoded.userId, { currentProfile: profile });
    } else {
      updateUser(decoded.userId, { currentProfile: profile });
    }
    return NextResponse.json({ message: "Profile saved" });
  } catch {
    return NextResponse.json({ error: "Failed to save profile" }, { status: 500 });
  }
}