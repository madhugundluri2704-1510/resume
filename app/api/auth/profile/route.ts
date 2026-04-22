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
    if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    const useMongoDB = !!process.env.MONGODB_URI;

    if (useMongoDB) {
      await connectDB();
      const user = await User.findById(decoded.userId).select("-password");
      if (!user) {
        console.warn(`[AUTH] User not found in MongoDB: ${decoded.userId}`);
        return NextResponse.json({ message: "User not found" }, { status: 401 });
      }
      return NextResponse.json({ user: { id: user._id, name: user.name, email: user.email } });
    } else {
      const user = findUserById(decoded.userId);
      if (!user) {
        console.warn(`[AUTH] User not found in File Storage: ${decoded.userId}`);
        return NextResponse.json({ message: "User not found" }, { status: 401 });
      }
      return NextResponse.json({ user: { id: user.id, name: user.name, email: user.email } });
    }
  } catch {
    return NextResponse.json({ message: "Invalid token" }, { status: 401 });
  }
}
