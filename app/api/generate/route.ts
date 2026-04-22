import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from "@google/generative-ai";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { findUserById, updateUser } from "@/lib/store";

const JWT_SECRET = process.env.JWT_SECRET || "resumebuilder_jwt_secret_2024";

export async function POST(request: NextRequest) {
  try {
    const token = cookies().get("token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    const useMongoDB = !!process.env.MONGODB_URI;

    let user: any = null;
    if (useMongoDB) {
      await connectDB();
      user = await User.findById(decoded.userId);
    } else {
      user = findUserById(decoded.userId);
    }

    if (!user) {
      console.warn(`[GENERATE] User not found: ${decoded.userId}`);
      return NextResponse.json({ error: "User not found" }, { status: 401 });
    }

    const profile = user.currentProfile;
    const jobDescription = user.currentJobDescription || "";

    if (!profile || !profile.name) {
      return NextResponse.json({ error: 'Please complete Step 1: Save your profile first.' }, { status: 400 })
    }
    if (!jobDescription) {
      return NextResponse.json({ error: 'Please complete Step 2: Add a job description first.' }, { status: 400 })
    }

    const prompt = `You are an expert resume writer. Create a professional resume based on the following:
Name: ${profile.name}
Email: ${profile.email || ''}
Skills: ${profile.skills || ''}
Projects: ${profile.projects || ''}

Target Job Description:
${jobDescription}

Format as Markdown with # Name, ## Professional Summary, ## Skills, ## Projects, ## Education.`;

    const genAI = new GoogleGenerativeAI(process.env.OPENAI_API_KEY!);
    
    // Retry logic for 429 errors
    const modelsToTry = ["gemini-2.0-flash", "gemini-flash-latest", "gemini-2.0-flash-lite", "gemini-pro-latest", "gemini-2.5-flash"];
    let resume = "";
    let lastError = null;

    for (const modelName of modelsToTry) {
      let retries = 0;
      const maxRetries = 2;
      
      while (retries <= maxRetries) {
        try {
          console.log(`[GENERATE] Attempting with model: ${modelName} (Retry: ${retries})`);
          const aiModel = genAI.getGenerativeModel({ model: modelName }, { apiVersion: 'v1beta' });
          const result = await aiModel.generateContent(prompt);
          resume = result.response.text();
          if (resume) break;
        } catch (error: any) {
          lastError = error;
          const isRateLimit = error.status === 429 || error.message?.includes("429") || error.response?.status === 429;
          
          if (isRateLimit && retries < maxRetries) {
            const waitTime = Math.pow(2, retries) * 2000; // 2s, 4s
            console.warn(`[GENERATE] Rate limit hit. Retrying in ${waitTime}ms...`);
            await new Promise(resolve => setTimeout(resolve, waitTime));
            retries++;
            continue;
          }
          console.error(`[GENERATE] Error with ${modelName}:`, error.message || error);
          break; // Try next model
        }
      }
      if (resume) break;
    }

    if (!resume) {
      throw lastError || new Error("Failed to generate resume after multiple attempts.");
    }

    if (useMongoDB) {
      await User.findByIdAndUpdate(decoded.userId, { currentGeneratedResume: resume });
    } else {
      updateUser(decoded.userId, { currentGeneratedResume: resume });
    }

    return NextResponse.json({ resume, message: 'Resume generated successfully!' });
  } catch (error: any) {
    console.error("[GENERATE] Error:", error.message || error);
    const status = error.status || error.response?.status || 500;
    return NextResponse.json({ error: error.message || 'Error' }, { status });
  }
}