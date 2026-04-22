import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import connectDB from "@/lib/db";
import Resume from "@/models/Resume";
import { getResumesByUser } from "@/lib/store";

const JWT_SECRET = process.env.JWT_SECRET || "resumebuilder_jwt_secret_2024";

export async function GET() {
  try {
    const token = cookies().get("token")?.value;
    if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    const useMongoDB = !!process.env.MONGODB_URI;

    if (useMongoDB) {
      await connectDB();
      const resumes = await Resume.find({ userId: decoded.userId }).sort({ createdAt: -1 }).select("-generatedContent");
      return NextResponse.json({ resumes });
    } else {
      const resumes = getResumesByUser(decoded.userId).map(({ generatedContent: _, ...r }) => r);
      return NextResponse.json({ resumes });
    }
  } catch {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
