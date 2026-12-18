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

export default function AIAudit() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectId, setProjectId] = useState("");
  const [content, setContent] = useState("");
  const [result, setResult] = useState<Audit | null>(null);
  const [loading, setLoading] = useState(false);

  function headers() {
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`
    };
  }

  useEffect(() => {
    async function loadProjects() {
      const res = await fetch("/api/projects", {
        headers: headers()
      });

      if (res.ok) {
        setProjects(await res.json());
      }
    }

    loadProjects();
  }, []);

  async function readDocument(file: File) {
    setResult(null);
    setContent("");
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/read-file", {
        method: "POST",
        body: formData
      });

      const data = await res.json();

      if (res.ok && typeof data.text === "string") {
        setContent(data.text);
      } else {
        alert("Could not read document");
      }
    } finally {
      setLoading(false);
    }
  }

  async function auditDocument() {
    if (!projectId || !content.trim()) {
      alert("Select a project and provide document content");
      return;
    }

    setLoading(true);
    setResult(null);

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
        setResult(data);
      } else {
        alert(data.message);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto p-8">

      <h1 className="text-3xl font-bold mb-6">
        AI Document Audit
      </h1>

      <div className="bg-white border rounded p-6">

        <select
          className="border p-3 w-full mb-4"
          value={projectId}
          onChange={e => {
            setProjectId(e.target.value);
            setResult(null);
          }}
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
          disabled={loading}
          className="border p-3 w-full mb-4"
          onChange={e => {
            const file = e.target.files?.[0];

            if (file) readDocument(file);
          }}
        />

        <textarea
          className="border p-3 w-full mb-4"
          placeholder="Document Content"
          value={content}
          rows={8}
          onChange={e => {
            setContent(e.target.value);
            setResult(null);
          }}
        />

        <p className="mb-4 text-sm">
          Document text will be sent to Groq for AI analysis.
          Use non-confidential documents only.
        </p>

        <button
          onClick={auditDocument}
          disabled={loading}
          className="bg-teal-600 text-white px-5 py-2 rounded"
        >
          {loading ? "Processing..." : "Run AI Audit"}
        </button>

      </div>

      {result && (
        <div className="bg-white border rounded p-6 mt-6">

          <h2 className="text-2xl font-bold mb-4">
            AI Audit Results
          </h2>

          <div className="text-center mb-6">

            <p className="text-5xl font-bold text-teal-600">
              {result.score}%
            </p>

            <p>Compliance Score</p>

          </div>

          <h3 className="text-xl font-bold mb-2">
            Summary
          </h3>

          <p className="mb-5">{result.summary}</p>

          <h3 className="text-xl font-bold text-red-600 mb-2">
            Missing Requirements
          </h3>

          {result.missing.length === 0 && (
            <p>No missing requirements reported.</p>
          )}

          {result.missing.map((item, index) => (
            <p key={index} className="mb-2">• {item}</p>
          ))}

          <h3 className="text-xl font-bold mt-5 mb-2">
            Detected Errors
          </h3>

          {result.errors.length === 0 && (
            <p>No errors reported.</p>
          )}

          {result.errors.map((item, index) => (
            <p key={index} className="mb-2">• {item}</p>
          ))}

          <h3 className="text-xl font-bold mt-5 mb-2">
            AI Suggestions
          </h3>

          {result.suggestions.map((item, index) => (
            <p key={index} className="mb-2">• {item}</p>
          ))}

        </div>
      )}

    </div>
  );
}