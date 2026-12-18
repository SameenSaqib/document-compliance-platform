"use client";

import { useState } from "react";

export default function DocumentAnalyzer({
  title,
  accept
}: {
  title: string;
  accept: string;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("");
  const [analyzed, setAnalyzed] = useState(false);

  async function analyze() {
    if (!file) {
      alert("Please select a file");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/read-file", {
      method: "POST",
      body: formData
    });

    const data = await res.json();

    if (res.ok) {
      setText(data.text);
      setAnalyzed(true);
    } else {
      alert(data.error);
    }
  }

  return (
    <div className="max-w-5xl mx-auto p-8">

      <h1 className="text-3xl font-bold mb-6">
        {title}
      </h1>

      <div className="bg-white border rounded p-6">

        <input
          type="file"
          accept={accept}
          onChange={e => {
            setFile(e.target.files?.[0] || null);
            setText("");
            setAnalyzed(false);
          }}
        />

        <button
          onClick={analyze}
          className="bg-slate-800 text-white px-5 py-2 rounded ml-4"
        >
          Analyze Document
        </button>

      </div>

      {analyzed && (
        <div className="mt-6">

          <h2 className="text-2xl font-bold mb-4">
            Analysis Result
          </h2>

          <div className="grid grid-cols-3 gap-4 mb-6">

            <div className="bg-white border rounded p-4">
              <h3 className="font-bold">Words</h3>
              <p>{text.trim().split(/\s+/).filter(Boolean).length}</p>
            </div>

            <div className="bg-white border rounded p-4">
              <h3 className="font-bold">Characters</h3>
              <p>{text.length}</p>
            </div>

            <div className="bg-white border rounded p-4">
              <h3 className="font-bold">Non-empty Lines</h3>
              <p>{text.split("\n").filter(line => line.trim()).length}</p>
            </div>

          </div>

          <h2 className="text-xl font-bold mb-3">
            Document Content
          </h2>

          <pre className="bg-white border rounded p-5 whitespace-pre-wrap break-words max-h-96 overflow-auto">
            {text || "No readable text found."}
          </pre>

        </div>
      )}

    </div>
  );
}