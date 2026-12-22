"use client";

import { useState, useEffect } from "react";

type Project = {
  _id: string;
  title: string;
};

type Audit = {
  score: number;
  missing: string[];
  errors: string[];
  suggestions: string[];
  summary: string;
};

type Version = {
  version: number;
  documentName: string;
  content: string;
  date: string;
  audit?: Audit;
};

type Submission = {
  _id: string;
  projectId: Project | null;
  userId: { name: string } | null;
  documentName: string;
  content: string;
  status: string;
  version: number;
  history: Version[];
  audit?: Audit;
};

export default function DocumentSubmissions() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);

  const [projectId, setProjectId] = useState("");
  const [documentName, setDocumentName] = useState("");
  const [content, setContent] = useState("");
  const [editId, setEditId] = useState("");

  const [allowed, setAllowed] = useState(false);
  const [loading, setLoading] = useState(true);

  const [audit, setAudit] = useState<Audit | null>(null);
  const [auditing, setAuditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [reading, setReading] = useState(false);

  const [selectedHistory, setSelectedHistory] =
    useState<Submission | null>(null);

  const busy = auditing || saving || reading;

  function headers() {
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`
    };
  }

  async function loadData() {
    const projectRes = await fetch("/api/projects", {
      headers: headers()
    });

    const submissionRes = await fetch("/api/submissions", {
      headers: headers()
    });

    setAllowed(projectRes.ok && submissionRes.ok);

    if (projectRes.ok) {
      setProjects(await projectRes.json());
    }

    if (submissionRes.ok) {
      setSubmissions(await submissionRes.json());
    }

    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  function clearForm() {
    setProjectId("");
    setDocumentName("");
    setContent("");
    setEditId("");
    setAudit(null);
  }

  async function readDocument(file: File) {
    setAudit(null);
    setContent("");
    setDocumentName("");
    setReading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/read-file", {
        method: "POST",
        body: formData
      });

      const data = await res.json();

      if (res.ok && typeof data.text === "string") {
        setDocumentName(file.name);
        setContent(data.text);
      } else {
        alert("Could not read document");
      }
    } finally {
      setReading(false);
    }
  }

  async function runAudit() {
    if (!projectId || !content.trim()) {
      alert("Select a project and enter document content");
      return;
    }

    setAuditing(true);
    setAudit(null);

    try {
      const res = await fetch("/api/ai-audit", {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({
          projectId,
          content
        })
      });

      const data = await res.json();

      if (res.ok) {
        setAudit(data);
      } else {
        alert(data.message);
      }
    } finally {
      setAuditing(false);
    }
  }

  async function saveSubmission(e: React.FormEvent) {
    e.preventDefault();

    if (busy) return;

    setSaving(true);

    try {
      const res = await fetch("/api/submissions", {
        method: editId ? "PUT" : "POST",
        headers: headers(),
        body: JSON.stringify({
          id: editId,
          projectId,
          documentName,
          content
        })
      });

      const data = await res.json();
      alert(data.message);

      if (res.ok) {
        clearForm();
        setSelectedHistory(null);
        await loadData();
      }
    } finally {
      setSaving(false);
    }
  }

  function editSubmission(item: Submission) {
    setEditId(item._id);
    setProjectId(item.projectId?._id || "");
    setDocumentName(item.documentName);
    setContent(item.content);
    setAudit(null);

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteSubmission(id: string) {
    if (!confirm("Delete this submission and its history?")) return;

    const res = await fetch("/api/submissions", {
      method: "DELETE",
      headers: headers(),
      body: JSON.stringify({ id })
    });

    const data = await res.json();
    alert(data.message);

    if (res.ok) {
      if (editId === id) clearForm();

      setSelectedHistory(null);
      loadData();
    }
  }

  if (loading) {
    return <p className="text-center mt-10">Loading...</p>;
  }

  if (!allowed) {
    return <h1 className="text-center mt-10">Login Required</h1>;
  }

  return (
    <div className="max-w-6xl mx-auto p-8">

      <h1 className="text-3xl font-bold mb-6">
        Document Submissions
      </h1>

      <form
        onSubmit={saveSubmission}
        className="bg-white border rounded p-6 mb-8"
      >

        <h2 className="text-xl font-bold mb-4">
          {editId ? "Resubmit Document" : "New Submission"}
        </h2>

        <select
          className="border p-3 w-full mb-4"
          value={projectId}
          disabled={busy}
          onChange={e => {
            setProjectId(e.target.value);
            setAudit(null);
          }}
          required
        >
          <option value="">Select Project</option>

          {projects.map(project => (
            <option key={project._id} value={project._id}>
              {project.title}
            </option>
          ))}
        </select>

        <input
          type="file"
          accept=".pdf,.docx,.xlsx,.csv"
          className="border p-3 w-full mb-4"
          disabled={busy}
          onChange={e => {
            const file = e.target.files?.[0];

            if (file) readDocument(file);

            e.target.value = "";
          }}
        />

        <input
          className="border p-3 w-full mb-4"
          placeholder="Document Name"
          value={documentName}
          disabled={busy}
          onChange={e => setDocumentName(e.target.value)}
          required
        />

        <textarea
          className="border p-3 w-full mb-4"
          placeholder="Document Content"
          value={content}
          disabled={busy}
          onChange={e => {
            setContent(e.target.value);
            setAudit(null);
          }}
          rows={6}
          required
        />

        <p className="text-sm mb-4">
          Document text is sent to Groq for AI analysis.
          Use non-confidential documents only.
        </p>

        <button
          type="button"
          onClick={runAudit}
          disabled={busy}
          className="bg-slate-800 text-white px-4 py-2 rounded mr-3"
        >
          {auditing ? "Analyzing..." : "Run AI Audit"}
        </button>

        <button
          type="submit"
          disabled={busy}
          className="bg-teal-600 text-white px-4 py-2 rounded"
        >
          {saving
            ? "Submitting..."
            : editId
              ? "Resubmit Document"
              : "Submit Document"}
        </button>

        {editId && (
          <button
            type="button"
            onClick={clearForm}
            disabled={busy}
            className="border px-4 py-2 rounded ml-3"
          >
            Cancel
          </button>
        )}

        {audit && (
          <div className="border rounded p-5 mt-6">

            <h2 className="text-2xl font-bold mb-4">
              AI Audit Results
            </h2>

            <div className="text-center mb-6">

              <p className="text-5xl font-bold text-teal-600">
                {audit.score}%
              </p>

              <p>Compliance Score</p>

            </div>

            <h3 className="text-xl font-bold mb-2">
              Summary
            </h3>

            <p className="mb-5">{audit.summary}</p>

            <h3 className="text-xl font-bold text-red-600 mb-2">
              Missing Requirements
            </h3>

            {audit.missing.length === 0 && (
              <p>No missing requirements reported.</p>
            )}

            {audit.missing.map((item, index) => (
              <p key={index} className="mb-2">
                • {item}
              </p>
            ))}

            <h3 className="text-xl font-bold mt-5 mb-2">
              Detected Errors
            </h3>

            {audit.errors.length === 0 && (
              <p>No errors reported.</p>
            )}

            {audit.errors.map((item, index) => (
              <p key={index} className="mb-2">
                • {item}
              </p>
            ))}

            <h3 className="text-xl font-bold mt-5 mb-2">
              AI Suggestions
            </h3>

            {audit.suggestions.length === 0 && (
              <p>No suggestions reported.</p>
            )}

            {audit.suggestions.map((item, index) => (
              <p key={index} className="mb-2">
                • {item}
              </p>
            ))}

          </div>
        )}

      </form>

      <h2 className="text-2xl font-bold mb-4">
        Saved Submissions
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
              <th className="border p-3">Compliance Score</th>
              <th className="border p-3">Status</th>
              <th className="border p-3">Actions</th>
            </tr>
          </thead>

          <tbody>

            {submissions.map((item, index) => (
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

                <td className="border p-3 font-bold text-teal-600">
                  {item.audit
                    ? `${item.audit.score}%`
                    : "Not Audited"}
                </td>

                <td className="border p-3">
                  {item.status}
                </td>

                <td className="border p-3">

                  <button
                    onClick={() => editSubmission(item)}
                    disabled={busy}
                    className="bg-blue-600 text-white px-3 py-1 rounded mr-2 mb-2"
                  >
                    Update
                  </button>

                  <button
                    onClick={() => setSelectedHistory(item)}
                    className="bg-slate-600 text-white px-3 py-1 rounded mr-2 mb-2"
                  >
                    History
                  </button>

                  <button
                    onClick={() => deleteSubmission(item._id)}
                    disabled={busy}
                    className="bg-red-600 text-white px-3 py-1 rounded"
                  >
                    Delete
                  </button>

                </td>

              </tr>
            ))}

            {submissions.length === 0 && (
              <tr>
                <td colSpan={8} className="text-center p-5">
                  No submissions found.
                </td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

      {selectedHistory && (
        <div className="bg-white border rounded p-6 mt-8">

          <h2 className="text-2xl font-bold mb-4">
            Version History
          </h2>

          <h3 className="font-bold mb-2">
            Current Version: {selectedHistory.version || 1}
          </h3>

          <p className="mb-3">
            Compliance Score:{" "}
            {selectedHistory.audit
              ? `${selectedHistory.audit.score}%`
              : "Not Audited"}
          </p>

          <pre className="whitespace-pre-wrap break-words border p-4 mb-5">
            {selectedHistory.content}
          </pre>

          {(selectedHistory.history || []).length === 0 && (
            <p>No previous versions available.</p>
          )}

          {(selectedHistory.history || []).map((item, index) => (
            <div key={index} className="border p-4 mb-4">

              <h3 className="font-bold">
                Version {item.version}
              </h3>

              <p>Document: {item.documentName}</p>

              <p>
                Date: {new Date(item.date).toLocaleString()}
              </p>

              <p className="font-bold text-teal-600">
                Compliance Score:{" "}
                {item.audit
                  ? `${item.audit.score}%`
                  : "Not Audited"}
              </p>

              <pre className="whitespace-pre-wrap break-words mt-3">
                {item.content}
              </pre>

            </div>
          ))}

          <button
            onClick={() => setSelectedHistory(null)}
            className="bg-slate-800 text-white px-4 py-2 rounded"
          >
            Close History
          </button>

        </div>
      )}

    </div>
  );
}