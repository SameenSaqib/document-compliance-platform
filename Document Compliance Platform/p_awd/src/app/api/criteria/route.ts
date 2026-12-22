import { NextResponse } from "next/server";
import connectDB from "../../../lib/mongodb";
import Criteria from "../../../models/Criteria";
import jwt from "jsonwebtoken";
import checkAdmin from "../../../lib/admin";

function authorized(req: Request) {
  try {
    const token = req.headers.get("Authorization")?.split(" ")[1];
    jwt.verify(token || "", process.env.JWT_SECRET!);
    return true;
  } catch {
    return false;
  }
}

export async function GET(req: Request) {
  if (!authorized(req)) {
    return NextResponse.json(
      { message: "Unauthorized" },
      { status: 401 }
    );
  }

  await connectDB();

  return NextResponse.json(await Criteria.find());
}

export async function POST(req: Request) {
  if (!(await checkAdmin(req))) {
    return NextResponse.json(
      { message: "Unauthorized" },
      { status: 401 }
    );
  }

  await connectDB();

  const data = await req.json();

  if (!data.title?.trim()) {
    return NextResponse.json(
      { message: "Enter criteria title" },
      { status: 400 }
    );
  }

  await Criteria.create({
    title: data.title,
    keywords: data.keywords,
    sections: data.sections,
    evidence: data.evidence
  });

  return NextResponse.json({
    message: "Criteria saved successfully"
  });
}

export async function PUT(req: Request) {
  if (!(await checkAdmin(req))) {
    return NextResponse.json(
      { message: "Unauthorized" },
      { status: 401 }
    );
  }

  await connectDB();

  const data = await req.json();

  if (!data.title?.trim()) {
    return NextResponse.json(
      { message: "Enter criteria title" },
      { status: 400 }
    );
  }

  const updated = await Criteria.findByIdAndUpdate(
    data.id,
    {
      title: data.title,
      keywords: data.keywords,
      sections: data.sections,
      evidence: data.evidence
    },
    { runValidators: true, new: true }
  );

  if (!updated) {
    return NextResponse.json(
      { message: "Record not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    message: "Criteria updated successfully"
  });
}

export async function DELETE(req: Request) {
  if (!(await checkAdmin(req))) {
    return NextResponse.json(
      { message: "Unauthorized" },
      { status: 401 }
    );
  }

  await connectDB();

  const { id } = await req.json();

  const deleted = await Criteria.findByIdAndDelete(id);

  if (!deleted) {
    return NextResponse.json(
      { message: "Record not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    message: "Criteria deleted successfully"
  });
}