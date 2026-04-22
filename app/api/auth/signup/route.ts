import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { findUserByEmail, createUser } from "@/lib/store";

export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ message: "Password must be at least 6 characters" }, { status: 400 });
    }

    const useMongoDB = !!process.env.MONGODB_URI;

    if (useMongoDB) {
      await connectDB();
      const existing = await User.findOne({ email: email.toLowerCase() });
      if (existing) {
        return NextResponse.json({ message: "Email already registered" }, { status: 400 });
      }
      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await User.create({ name, email: email.toLowerCase(), password: hashedPassword });
      return NextResponse.json({ message: "Account created (MongoDB)", userId: user._id }, { status: 201 });
    } else {
      // Fallback to File Storage
      const existing = findUserByEmail(email);
      if (existing) {
        return NextResponse.json({ message: "Email already registered" }, { status: 400 });
      }
      const hashedPassword = await bcrypt.hash(password, 8);
      const user = createUser({ name, email, password: hashedPassword });
      return NextResponse.json({ message: "Account created (Local File)", userId: user.id }, { status: 201 });
    }
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
