import { NextResponse } from "next/server";
import User from "../../../models/User";
import checkAdmin from "../../../lib/admin";
import mongoose from "mongoose";

export async function GET(req: Request) {
  const admin = await checkAdmin(req);

  if (!admin) {
    return NextResponse.json(
      { message: "Access denied" },
      { status: 403 }
    );
  }

  const users = await User.find().select("-password");

  return NextResponse.json(users);
}

export async function PUT(req: Request) {
  const admin = await checkAdmin(req);

  if (!admin) {
    return NextResponse.json(
      { message: "Access denied" },
      { status: 403 }
    );
  }

  const { id, name, contactNo, email } = await req.json();

  if (
    !mongoose.isValidObjectId(id) ||
    typeof name !== "string" ||
    !name.trim() ||
    !/^03\d{9}$/.test(contactNo) ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return NextResponse.json(
      { message: "Invalid input" },
      { status: 400 }
    );
  }

  const existing = await User.findOne({
    email: email.toLowerCase(),
    _id: { $ne: id }
  });

  if (existing) {
    return NextResponse.json(
      { message: "Email already exists" },
      { status: 400 }
    );
  }

  const updated = await User.findByIdAndUpdate(
    id,
    {
      name,
      contactNo,
      email: email.toLowerCase()
    },
    { runValidators: true }
  );

  if (!updated) {
    return NextResponse.json(
      { message: "User not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    message: "User updated successfully"
  });
}

export async function DELETE(req: Request) {
  const admin = await checkAdmin(req);

  if (!admin) {
    return NextResponse.json(
      { message: "Access denied" },
      { status: 403 }
    );
  }

  const { id } = await req.json();

  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json(
      { message: "Invalid user ID" },
      { status: 400 }
    );
  }

  const deleted = await User.findOneAndDelete({
    _id: id,
    role: { $ne: "admin" }
  });

  if (!deleted) {
    return NextResponse.json(
      { message: "User not found or administrator protected" },
      { status: 400 }
    );
  }

  return NextResponse.json({
    message: "User deleted successfully"
  });
}