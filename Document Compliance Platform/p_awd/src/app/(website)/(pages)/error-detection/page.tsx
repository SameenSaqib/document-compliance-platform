"use client";

import { useState } from "react";

export default function ErrorDetection() {
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);

  async function detectErrors() {
    if (!file) {
      alert("Select a document");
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

    const text: string = data.text;
    const detected: string[] = [];

    if (!text.trim()) {
      detected.push("Document contains no readable text.");
    }

    if (/ {2,}/.test(text)) {
      detected.push("Multiple unnecessary spaces detected.");
    }

    if (/\b(\w+)\s+\1\b/i.test(text)) {
      detected.push("Repeated consecutive words detected.");
    }

    if (/[!?]{2,}/.test(text)) {
      detected.push("Repeated punctuation detected.");
    }

    if (/\b(TODO|TBD|FIXME)\b/i.test(text)) {
      detected.push("Unfinished content or placeholders detected.");
    }

    setErrors(detected);
    setChecked(true);
  }

  return (
    <div className="max-w-4xl mx-auto p-8">

      <h1 className="text-3xl font-bold mb-6">
        Error Detection
      </h1>

      <div className="bg-white border rounded p-6">

        <input
          type="file"
          accept=".pdf,.doc,.docx"
          onChange={e => {
            setFile(e.target.files?.[0] || null);
            setChecked(false);
          }}
        />

        <button
          onClick={detectErrors}
          className="bg-slate-800 text-white px-5 py-2 rounded ml-4"
        >
          Detect Errors
        </button>

      </div>

      {checked && (
        <div className="bg-white border rounded p-6 mt-6">

          <h2 className="text-xl font-bold mb-4">
            Detection Results
          </h2>

          {errors.length === 0
            ? <p className="text-green-600">
                No basic errors detected.
              </p>
            : errors.map((error, index) => (
                <p key={index} className="text-red-600 p-2">
                  {index + 1}. {error}
                </p>
              ))
          }

        </div>
      )}

    </div>
  );
}