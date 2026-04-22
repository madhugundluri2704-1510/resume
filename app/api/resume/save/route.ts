import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import connectDB from "@/lib/db";
import Resume from "@/models/Resume";
import { saveResume } from "@/lib/store";

const JWT_SECRET = process.env.JWT_SECRET || "resumebuilder_jwt_secret_2024";

export async function POST(req: Request) {
  try {
    const token = cookies().get("token")?.value;
    if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    const { title, profileData, jobDescription, generatedContent } = await req.json();

    if (!title || !generatedContent) {
      return NextResponse.json({ message: "Title and content are required" }, { status: 400 });
    }

    const useMongoDB = !!process.env.MONGODB_URI;

    if (useMongoDB) {
      await connectDB();
      const resume = await Resume.create({
        userId: decoded.userId,
        title,
        profileData,
        jobDescription,
        generatedContent,
        completionPercentage: 100,
      });
      return NextResponse.json({ message: "Resume saved", resume }, { status: 201 });
    } else {
      const resume = saveResume({
        userId: decoded.userId,
        title,
        profileData,
        jobDescription,
        generatedContent,
        completionPercentage: 100,
      });
      return NextResponse.json({ message: "Resume saved", resume }, { status: 201 });
    }
  } catch {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
