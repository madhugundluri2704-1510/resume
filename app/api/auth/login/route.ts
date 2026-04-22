import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { findUserByEmail } from "@/lib/store";

const JWT_SECRET = process.env.JWT_SECRET || "resumebuilder_jwt_secret_2024";

export async function POST(req: Request) {
  try {
    const { email, password, rememberMe } = await req.json();
    if (!email || !password) return NextResponse.json({ message: "Required fields missing" }, { status: 400 });

    const useMongoDB = !!process.env.MONGODB_URI;
    let user: any = null;

    if (useMongoDB) {
      await connectDB();
      user = await User.findOne({ email: email.toLowerCase() }).select("+password");
    } else {
      user = findUserByEmail(email);
    }

    if (!user) return NextResponse.json({ message: "Invalid credentials" }, { status: 401 });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return NextResponse.json({ message: "Invalid credentials" }, { status: 401 });

    const userId = useMongoDB ? user._id : user.id;
    const expiresIn = rememberMe ? "30d" : "1d";
    const token = jwt.sign({ userId, email: user.email }, JWT_SECRET, { expiresIn });

    cookies().set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: rememberMe ? 30 * 24 * 60 * 60 : 24 * 60 * 60,
    });

    return NextResponse.json({ message: "Logged in", user: { name: user.name, email: user.email } });
  } catch (error) {
    return NextResponse.json({ message: "Internal error" }, { status: 500 });
  }
}
