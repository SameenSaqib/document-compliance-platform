"use client";

import { useState, useEffect } from "react";

type Audit = {
  score: number;
  missing: string[];
  errors: string[];
  suggestions: string[];
  summary: string;
};

type ProjectReport = {
  title: string;
  deadline: string;
  submissions: number;
  audited: number;
  averageScore: number | null;
};

type Submission = {
  _id: string;
  userId: { name: string } | null;
  projectId: { title: string } | null;
  documentName: string;
  version: number;
  status: string;
  audit?: Audit;
};

type Report = {
  totalUsers: number;
  totalProjects: number;
  totalCriteria: number;
  totalSubmissions: number;
  pending: number;
  resubmissions: number;
  totalAudited: number;
  averageScore: number | null;
  projectReports: ProjectReport[];
  submissions: Submission[];
};

export default function Reports() {
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);

  const [selected, setSelected] =
    useState<Submission | null>(null);

  async function loadReport() {
    setLoading(true);
    setSelected(null);

    const res = await fetch("/api/reports", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`
      }
    });

    if (res.ok) {
      setReport(await res.json());
    } else {
      setReport(null);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadReport();
  }, []);

  if (loading) {
    return <p className="text-center mt-10">Loading...</p>;
  }

  if (!report) {
    return (
      <h1 className="text-center mt-10 text-2xl font-bold">
        Administrator Access Required
      </h1>
    );
  }

  const stats = [
    {
      title: "Total Users",
      value: report.totalUsers
    },
    {
      title: "Total Projects",
      value: report.totalProjects
    },
    {
      title: "Saved Criteria",
      value: report.totalCriteria
    },
    {
      title: "Total Submissions",
      value: report.totalSubmissions
    },
    {
      title: "Pending Submissions",
      value: report.pending
    },
    {
      title: "Total Resubmissions",
      value: report.resubmissions
    },
    {
      title: "Audited Documents",
      value: report.totalAudited
    },
    {
      title: "Unaudited Documents",
      value: report.totalSubmissions - report.totalAudited
    },
    {
      title: "Average Compliance",
      value: report.averageScore === null
        ? "N/A"
        : `${report.averageScore}%`
    }
  ];

  return (
    <div className="max-w-6xl mx-auto p-8">

      <h1 className="text-3xl font-bold mb-2">
        Automated Reports
      </h1>

      <p className="mb-6">
        Summary of projects, document submissions and AI compliance results.
      </p>

      <div className="mb-6 print:hidden">

        <button
          onClick={loadReport}
          className="bg-teal-600 text-white px-4 py-2 rounded mr-3"
        >
          Refresh Report
        </button>

        <button
          onClick={() => window.print()}
          className="bg-slate-800 text-white px-4 py-2 rounded"
        >
          Print Report
        </button>

      </div>

      <div className="grid md:grid-cols-3 gap-5 mb-8">

        {stats.map(item => (
          <div
            key={item.title}
            className="bg-white border rounded p-6 text-center"
          >
            <h2 className="font-bold mb-3">
              {item.title}
            </h2>

            <p className="text-3xl font-bold text-teal-600">
              {item.value}
            </p>
          </div>
        ))}

      </div>

      <h2 className="text-2xl font-bold mb-4">
        Project-wise Report
      </h2>

      <div className="overflow-x-auto mb-8">

        <table className="w-full bg-white border">

          <thead className="bg-slate-800 text-white">
            <tr>
              <th className="border p-3">No.</th>
              <th className="border p-3">Project</th>
              <th className="border p-3">Deadline</th>
              <th className="border p-3">Submissions</th>
              <th className="border p-3">Audited</th>
              <th className="border p-3">Average Score</th>
            </tr>
          </thead>

          <tbody>

            {report.projectReports.map((item, index) => (
              <tr key={index}>

                <td className="border p-3">
                  {index + 1}
                </td>

                <td className="border p-3">
                  {item.title}
                </td>

                <td className="border p-3">
                  {item.deadline}
                </td>

                <td className="border p-3">
                  {item.submissions}
                </td>

                <td className="border p-3">
                  {item.audited}
                </td>

                <td className="border p-3 font-bold text-teal-600">
                  {item.averageScore === null
                    ? "N/A"
                    : `${item.averageScore}%`}
                </td>

              </tr>
            ))}

          </tbody>

        </table>

      </div>

      <h2 className="text-2xl font-bold mb-4">
        Document Submission Report
      </h2>

      <div className="overflow-x-auto">

        <table className="w-full bg-white border">

          <thead className="bg-slate-800 text-white">
            <tr>
              <th className="border p-3">No.</th>
              <th className="border p-3">User</th>
              <th className="border p-3">Project</th>
              <th className="border p-3">Document</th>
              <th className="border p-3">Version</th>
              <th className="border p-3">Status</th>
              <th className="border p-3">Compliance Score</th>
              <th className="border p-3">Missing Requirements</th>
              <th className="border p-3 print:hidden">Details</th>
            </tr>
          </thead>

          <tbody>

            {report.submissions.map((item, index) => (
              <tr key={item._id}>

                <td className="border p-3">
                  {index + 1}
                </td>

                <td className="border p-3">
                  {item.userId?.name || "Deleted User"}
                </td>

                <td className="border p-3">
                  {item.projectId?.title || "Deleted Project"}
                </td>

                <td className="border p-3">
                  {item.documentName}
                </td>

                <td className="border p-3">
                  Version {item.version || 1}
                </td>

                <td className="border p-3">
                  {item.status}
                </td>

                <td className="border p-3 font-bold text-teal-600">
                  {item.audit
                    ? `${item.audit.score}%`
                    : "Not Audited"}
                </td>

                <td className="border p-3">
                  {item.audit
                    ? item.audit.missing.join(", ") || "None"
                    : "Not Audited"}
                </td>

                <td className="border p-3 print:hidden">

                  {item.audit ? (
                    <button
                      onClick={() => setSelected(item)}
                      className="bg-teal-600 text-white px-3 py-2 rounded"
                    >
                      View Audit
                    </button>
                  ) : (
                    "N/A"
                  )}

                </td>

              </tr>
            ))}

            {report.submissions.length === 0 && (
              <tr>
                <td colSpan={9} className="text-center p-5">
                  No submissions found.
                </td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

      {selected && selected.audit && (
        <div className="bg-white border rounded p-6 mt-8">

          <h2 className="text-2xl font-bold mb-4">
            Detailed AI Audit Report
          </h2>

          <p className="mb-2">
            Document: {selected.documentName}
          </p>

          <p className="mb-2">
            User: {selected.userId?.name || "Deleted User"}
          </p>

          <p className="mb-2">
            Project: {selected.projectId?.title || "Deleted Project"}
          </p>

          <p className="mb-5">
            Version: {selected.version || 1}
          </p>

          <div className="text-center mb-6">

            <p className="text-5xl font-bold text-teal-600">
              {selected.audit.score}%
            </p>

            <p>Compliance Score</p>

          </div>

          <h3 className="text-xl font-bold mb-2">
            Summary
          </h3>

          <p className="mb-5">
            {selected.audit.summary}
          </p>

          <h3 className="text-xl font-bold text-red-600 mb-2">
            Missing Requirements
          </h3>

          {selected.audit.missing.length === 0 && (
            <p>No missing requirements reported.</p>
          )}

          {selected.audit.missing.map((item, index) => (
            <p key={index} className="mb-2">
              • {item}
            </p>
          ))}

          <h3 className="text-xl font-bold mt-5 mb-2">
            Detected Errors
          </h3>

          {selected.audit.errors.length === 0 && (
            <p>No errors reported.</p>
          )}

          {selected.audit.errors.map((item, index) => (
            <p key={index} className="mb-2">
              • {item}
            </p>
          ))}

          <h3 className="text-xl font-bold mt-5 mb-2">
            AI Suggestions
          </h3>

          {selected.audit.suggestions.length === 0 && (
            <p>No suggestions reported.</p>
          )}

          {selected.audit.suggestions.map((item, index) => (
            <p key={index} className="mb-2">
              • {item}
            </p>
          ))}

          <button
            onClick={() => setSelected(null)}
            className="bg-slate-800 text-white px-4 py-2 rounded mt-5 print:hidden"
          >
            Close Report
          </button>

        </div>
      )}

    </div>
  );
}