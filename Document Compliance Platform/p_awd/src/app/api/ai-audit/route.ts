import { NextResponse } from "next/server";
import mongoose from "mongoose";
import checkUser from "../../../lib/auth";
import aiAudit from "../../../lib/aiAudit";

export async function POST(req: Request) {
  const user = await checkUser(req);

  if (!user) {
    return NextResponse.json(
      { message: "Access denied" },
      { status: 403 }
    );
  }

  const { projectId, content } = await req.json();

  if (
    !mongoose.isValidObjectId(projectId) ||
    typeof content !== "string" ||
    !content.trim()
  ) {
    return NextResponse.json(
      { message: "Invalid input" },
      { status: 400 }
    );
  }

  try {
    const result = await aiAudit(projectId, content);

    return NextResponse.json(result);

  } catch (error) {
    console.error(
      error instanceof Error ? error.message : "Audit failed"
    );

    return NextResponse.json(
      { message: "AI audit failed. Check criteria and API." },
      { status: 500 }
    );
  }
}