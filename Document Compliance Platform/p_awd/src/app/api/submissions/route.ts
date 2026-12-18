import { NextResponse } from "next/server";
import Submission from "../../../models/Submission";
import Project from "../../../models/Project";
import checkUser from "../../../lib/auth";
import aiAudit from "../../../lib/aiAudit";
import mongoose from "mongoose";

export async function GET(req: Request) {
  const user = await checkUser(req);

  if (!user) {
    return NextResponse.json(
      { message: "Access denied" },
      { status: 403 }
    );
  }

  const filter = user.role === "admin"
    ? {}
    : { userId: user._id };

  const submissions = await Submission.find(filter)
    .populate("projectId", "title")
    .populate("userId", "name");

  return NextResponse.json(submissions);
}

export async function POST(req: Request) {
  const user = await checkUser(req);

  if (!user) {
    return NextResponse.json(
      { message: "Access denied" },
      { status: 403 }
    );
  }

  const { projectId, documentName, content } = await req.json();

  if (
    !mongoose.isValidObjectId(projectId) ||
    typeof documentName !== "string" ||
    !documentName.trim() ||
    typeof content !== "string" ||
    !content.trim()
  ) {
    return NextResponse.json(
      { message: "Invalid input" },
      { status: 400 }
    );
  }

  try {
    const audit = await aiAudit(projectId, content);

    await Submission.create({
      userId: user._id,
      projectId,
      documentName,
      content,
      version: 1,
      status: "Audited",
      audit,
      history: []
    });

    return NextResponse.json({
      message: "Document submitted and audited successfully"
    });

  } catch (error) {
    console.error(
      error instanceof Error ? error.message : "Audit failed"
    );

    return NextResponse.json(
      { message: "Submission failed. Check AI and project criteria." },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  const user = await checkUser(req);

  if (!user) {
    return NextResponse.json(
      { message: "Access denied" },
      { status: 403 }
    );
  }

  const { id, projectId, documentName, content } = await req.json();

  if (
    !mongoose.isValidObjectId(id) ||
    !mongoose.isValidObjectId(projectId) ||
    typeof documentName !== "string" ||
    !documentName.trim() ||
    typeof content !== "string" ||
    !content.trim()
  ) {
    return NextResponse.json(
      { message: "Invalid input" },
      { status: 400 }
    );
  }

  const filter = user.role === "admin"
    ? { _id: id }
    : { _id: id, userId: user._id };

  const submission = await Submission.findOne(filter);

  if (!submission) {
    return NextResponse.json(
      { message: "Submission not found" },
      { status: 404 }
    );
  }

  try {
    const audit = await aiAudit(projectId, content);

    const currentVersion = submission.version || 1;

    const updated = await Submission.findOneAndUpdate(
      { ...filter, updatedAt: submission.updatedAt },
      {
        $push: {
          history: {
            version: currentVersion,
            projectId: submission.projectId,
            documentName: submission.documentName,
            content: submission.content,
            date: submission.updatedAt || submission.createdAt,
            audit: submission.audit
          }
        },
        $set: {
          projectId,
          documentName,
          content,
          version: currentVersion + 1,
          status: "Audited",
          audit
        }
      },
      { runValidators: true }
    );

    if (!updated) {
      return NextResponse.json(
        { message: "Submission changed. Refresh and try again." },
        { status: 409 }
      );
    }

    return NextResponse.json({
      message: "Document resubmitted and audited successfully"
    });

  } catch (error) {
    console.error(
      error instanceof Error ? error.message : "Audit failed"
    );

    return NextResponse.json(
      { message: "Resubmission failed. Check AI and criteria." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  const user = await checkUser(req);

  if (!user) {
    return NextResponse.json(
      { message: "Access denied" },
      { status: 403 }
    );
  }

  const { id } = await req.json();

  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json(
      { message: "Invalid ID" },
      { status: 400 }
    );
  }

  const filter = user.role === "admin"
    ? { _id: id }
    : { _id: id, userId: user._id };

  const deleted = await Submission.findOneAndDelete(filter);

  if (!deleted) {
    return NextResponse.json(
      { message: "Submission not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    message: "Submission deleted successfully"
  });
}