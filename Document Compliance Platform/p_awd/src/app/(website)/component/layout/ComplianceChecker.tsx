"use client";

import { useState, useEffect } from "react";

type Criteria = {
  _id: string;
  title: string;
  keywords: string[];
  sections: string[];
  evidence: string[];
};

export default function ComplianceChecker({
  title,
  mode
}: {
  title: string;
  mode: string;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [criteria, setCriteria] = useState("");
  const [savedCriteria, setSavedCriteria] = useState<Criteria[]>([]);
  const [results, setResults] = useState<
    { item: string; found: boolean }[]
  >([]);

  useEffect(() => {
    async function loadCriteria() {
      const res = await fetch("/api/criteria", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      });

      if (res.ok) {
        setSavedCriteria(await res.json());
      }
    }

    loadCriteria();
  }, []);

  function selectCriteria(id: string) {
    const selected = savedCriteria.find(c => c._id === id);

    setResults([]);

    if (!selected) {
      setCriteria("");
      return;
    }

    if (mode === "keywords") {
      setCriteria(selected.keywords.join(", "));
    } else if (mode === "sections") {
      setCriteria(selected.sections.join(", "));
    } else if (mode === "evidence") {
      setCriteria(selected.evidence.join(", "));
    } else {
      setCriteria([
        ...selected.keywords,
        ...selected.sections,
        ...selected.evidence
      ].join(", "));
    }
  }

  async function checkDocument() {
    const items = [...new Set(
      criteria.split(",")
        .map(item => item.trim().toLowerCase())
        .filter(Boolean)
    )];

    if (!file || items.length === 0) {
      alert("Select a file and enter requirements");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/read-file", {
      method: "POST",
      body: formData
    });

    const data = await res.json();

    if (!res.ok) {
      alert("Could not read file");
      return;
    }

    const text = data.text.toLowerCase();

    setResults(
      items.map(item => ({
        item,
        found: text.includes(item)
      }))
    );
  }

  const found = results.filter(r => r.found).length;
  const missing = results.filter(r => !r.found);

  const score = results.length
    ? Math.round(found / results.length * 100)
    : 0;

  return (
    <div className="max-w-4xl mx-auto p-8">

      <h1 className="text-3xl font-bold mb-6">
        {title}
      </h1>

      <div className="bg-white border rounded p-6">

        <input
          type="file"
          accept=".pdf,.doc,.docx,.xls,.xlsx,.csv"
          onChange={e => {
            setFile(e.target.files?.[0] || null);
            setResults([]);
          }}
        />

        <select
          className="border p-3 w-full mt-5"
          onChange={e => selectCriteria(e.target.value)}
        >
          <option value="">Select Saved Criteria</option>

          {savedCriteria.map(c => (
            <option key={c._id} value={c._id}>
              {c.title}
            </option>
          ))}
        </select>

        <textarea
          className="border p-3 w-full mt-4"
          placeholder="Enter requirements separated by commas"
          value={criteria}
          onChange={e => {
            setCriteria(e.target.value);
            setResults([]);
          }}
        />

        <button
          onClick={checkDocument}
          className="bg-slate-800 text-white px-5 py-2 rounded mt-4"
        >
          Check Document
        </button>

      </div>

      {results.length > 0 && (
        <div className="bg-white border rounded p-6 mt-6">

          <h2 className="text-2xl font-bold mb-4">
            Results
          </h2>

          {["keywords", "sections", "evidence"].includes(mode) &&
            results.map(r => (
              <div
                key={r.item}
                className="flex justify-between border-b p-3"
              >
                <span>{r.item}</span>

                <span className={
                  r.found ? "text-green-600" : "text-red-600"
                }>
                  {r.found ? "Found" : "Missing"}
                </span>
              </div>
            ))
          }

          {mode === "missing" && (
            missing.length === 0
              ? <p>All requirements found.</p>
              : missing.map(r => (
                  <p key={r.item} className="text-red-600 p-2">
                    Missing: {r.item}
                  </p>
                ))
          )}

          {mode === "suggestions" && (
            missing.length === 0
              ? <p>No missing requirements found.</p>
              : missing.map(r => (
                  <p key={r.item} className="p-2">
                    Add or address "{r.item}" in your document.
                  </p>
                ))
          )}

          {mode === "score" && (
            <div className="text-center">

              <h2 className="text-5xl font-bold mb-4">
                {score}%
              </h2>

              <p>Total Requirements: {results.length}</p>
              <p>Found: {found}</p>
              <p>Missing: {missing.length}</p>

              <div className="bg-gray-200 rounded mt-5">
                <div
                  className="bg-green-600 h-5 rounded"
                  style={{ width: `${score}%` }}
                />
              </div>

            </div>
          )}

        </div>
      )}

    </div>
  );
}