import { NextResponse } from "next/server";
import connectDB from "../../../lib/mongodb";
import User from "../../../models/User";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  const { name, contactNo, email, password } = await req.json();

  if (
    !name?.trim() ||
    !/^03\d{9}$/.test(contactNo) ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !password || password.length < 6
  ) {
    return NextResponse.json(
      { message: "Invalid input" },
      { status: 400 }
    );
  }

  await connectDB();

  const existingUser = await User.findOne({
    email: email.toLowerCase()
  });

  if (existingUser) {
    return NextResponse.json(
      { message: "Email already registered" },
      { status: 400 }
    );
  }

  await User.create({
    name,
    contactNo,
    email: email.toLowerCase(),
    password: await bcrypt.hash(password, 10)
  });

  return NextResponse.json({
    message: "Registration successful"
  });
}