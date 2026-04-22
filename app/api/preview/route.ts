import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { findUserById } from "@/lib/store";

const JWT_SECRET = process.env.JWT_SECRET || "resumebuilder_jwt_secret_2024";

export async function GET() {
  try {
    const token = cookies().get("token")?.value;
    if (!token) return NextResponse.json({ resume: "" });

    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    const useMongoDB = !!process.env.MONGODB_URI;

    if (useMongoDB) {
      await connectDB();
      const user = await User.findById(decoded.userId).select("currentGeneratedResume");
      return NextResponse.json({ resume: user?.currentGeneratedResume || "" });
    } else {
      const user = findUserById(decoded.userId);
      return NextResponse.json({ resume: user?.currentGeneratedResume || "" });
    }
  } catch {
    return NextResponse.json({ resume: "" });
  }
}