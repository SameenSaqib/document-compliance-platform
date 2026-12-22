import { NextResponse } from "next/server";
import Project from "../../../models/Project";
import Criteria from "../../../models/Criteria";
import checkAdmin from "../../../lib/admin";
import checkUser from "../../../lib/auth";
import mongoose from "mongoose";

export async function GET(req: Request) {
  const user = await checkUser(req);

  if (!user) {
    return NextResponse.json(
      { message: "Access denied" },
      { status: 403 }
    );
  }

  if (
    new URL(req.url).searchParams.get("admin") === "true" &&
    user.role !== "admin"
  ) {
    return NextResponse.json(
      { message: "Access denied" },
      { status: 403 }
    );
  }

  const projects = await Project.find()
    .populate({
      path: "criteriaId",
      model: Criteria
    });

  return NextResponse.json(projects);
}

export async function POST(req: Request) {
  if (!(await checkAdmin(req))) {
    return NextResponse.json(
      { message: "Access denied" },
      { status: 403 }
    );
  }

  const {
    title,
    description,
    deadline,
    criteriaId
  } = await req.json();

  if (
    typeof title !== "string" || !title.trim() ||
    typeof description !== "string" || !description.trim() ||
    typeof deadline !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(deadline) ||
    !mongoose.isValidObjectId(criteriaId)
  ) {
    return NextResponse.json(
      { message: "Invalid input" },
      { status: 400 }
    );
  }

  if (!(await Criteria.findById(criteriaId))) {
    return NextResponse.json(
      { message: "Criteria not found" },
      { status: 404 }
    );
  }

  await Project.create({
    title,
    description,
    deadline,
    criteriaId
  });

  return NextResponse.json({
    message: "Project created successfully"
  });
}

export async function PUT(req: Request) {
  if (!(await checkAdmin(req))) {
    return NextResponse.json(
      { message: "Access denied" },
      { status: 403 }
    );
  }

  const {
    id,
    title,
    description,
    deadline,
    criteriaId
  } = await req.json();

  if (
    !mongoose.isValidObjectId(id) ||
    typeof title !== "string" || !title.trim() ||
    typeof description !== "string" || !description.trim() ||
    typeof deadline !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(deadline) ||
    !mongoose.isValidObjectId(criteriaId)
  ) {
    return NextResponse.json(
      { message: "Invalid input" },
      { status: 400 }
    );
  }

  if (!(await Criteria.findById(criteriaId))) {
    return NextResponse.json(
      { message: "Criteria not found" },
      { status: 404 }
    );
  }

  const project = await Project.findByIdAndUpdate(
    id,
    {
      title,
      description,
      deadline,
      criteriaId
    },
    { runValidators: true }
  );

  if (!project) {
    return NextResponse.json(
      { message: "Project not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    message: "Project updated successfully"
  });
}

export async function DELETE(req: Request) {
  if (!(await checkAdmin(req))) {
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

  const project = await Project.findByIdAndDelete(id);

  if (!project) {
    return NextResponse.json(
      { message: "Project not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    message: "Project deleted successfully"
  });
}