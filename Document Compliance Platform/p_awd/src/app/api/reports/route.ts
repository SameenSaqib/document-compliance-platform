import { NextResponse } from "next/server";
import checkUser from "../../../lib/auth";
import Project from "../../../models/Project";
import Submission from "../../../models/Submission";
import Criteria from "../../../models/Criteria";
import User from "../../../models/User";

export async function GET(req: Request) {
  const user = await checkUser(req);

  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { message: "Access denied" },
      { status: 403 }
    );
  }

  const projects = await Project.find();

  const submissions = await Submission.find()
    .populate("projectId", "title")
    .populate("userId", "name");

  const totalUsers = await User.countDocuments();
  const totalCriteria = await Criteria.countDocuments();

  const pending = submissions.filter(
    item => item.status === "Pending"
  ).length;

  const resubmissions = submissions.reduce(
    (total, item) => total + Math.max((item.version || 1) - 1, 0),
    0
  );

  const audited = submissions.filter(
    item => typeof item.audit?.score === "number"
  );

  const averageScore = audited.length
    ? Math.round(
        audited.reduce(
          (total, item) => total + item.audit.score,
          0
        ) / audited.length
      )
    : null;

  const projectReports = projects.map(project => {
    const records = submissions.filter(
      item =>
        String(item.projectId?._id) === String(project._id)
    );

    const auditedRecords = records.filter(
      item => typeof item.audit?.score === "number"
    );

    const average = auditedRecords.length
      ? Math.round(
          auditedRecords.reduce(
            (total, item) => total + item.audit.score,
            0
          ) / auditedRecords.length
        )
      : null;

    return {
      title: project.title,
      deadline: project.deadline,
      submissions: records.length,
      audited: auditedRecords.length,
      averageScore: average
    };
  });

  return NextResponse.json({
    totalUsers,
    totalProjects: projects.length,
    totalCriteria,
    totalSubmissions: submissions.length,
    pending,
    resubmissions,
    totalAudited: audited.length,
    averageScore,
    projectReports,
    submissions
  });
}