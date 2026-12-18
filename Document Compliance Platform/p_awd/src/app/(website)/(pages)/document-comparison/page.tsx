"use client";

import { useState } from "react";

export default function DocumentComparison() {
  const [file1, setFile1] = useState<File | null>(null);
  const [file2, setFile2] = useState<File | null>(null);

  const [original, setOriginal] = useState("");
  const [updated, setUpdated] = useState("");

  const [added, setAdded] = useState<string[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);
  const [similarity, setSimilarity] = useState(0);
  const [compared, setCompared] = useState(false);

  async function readFile(file: File) {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/read-file", {
      method: "POST",
      body: formData
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error("Unable to read document");
    }

    const text = data.text ?? data.content;

    if (typeof text !== "string") {
      throw new Error("Document content not found");
    }

    return text;
  }

  async function compareDocuments() {
    if (!file1 || !file2) {
      alert("Please select both documents");
      return;
    }

    setCompared(false);

    try {
      const text1 = await readFile(file1);
      const text2 = await readFile(file2);

      setOriginal(text1);
      setUpdated(text2);

      const lines1 = text1.split(/\r?\n/)
        .map(line => line.trim()).filter(Boolean);

      const lines2 = text2.split(/\r?\n/)
        .map(line => line.trim()).filter(Boolean);

      const remaining = [...lines2];
      const removedLines: string[] = [];
      let common = 0;

      lines1.forEach(line => {
        const index = remaining.indexOf(line);

        if (index !== -1) {
          common++;
          remaining.splice(index, 1);
        } else {
          removedLines.push(line);
        }
      });

      const total = Math.max(lines1.length, lines2.length);

      setAdded(remaining);
      setRemoved(removedLines);

      setSimilarity(
        total === 0 ? 100 : Math.round(common / total * 100)
      );

      setCompared(true);
    } catch {
      alert("Unable to compare documents");
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-8">

      <h1 className="text-3xl font-bold mb-6">
        Document Comparison
      </h1>

      <div className="bg-white border rounded p-6 mb-6">

        <label className="block font-bold mb-2">
          Original Document
        </label>

        <input
          type="file"
          accept=".pdf,.docx,.xlsx,.csv"
          onChange={e => setFile1(e.target.files?.[0] || null)}
          className="border p-3 w-full mb-5"
        />

        <label className="block font-bold mb-2">
          Updated Document
        </label>

        <input
          type="file"
          accept=".pdf,.docx,.xlsx,.csv"
          onChange={e => setFile2(e.target.files?.[0] || null)}
          className="border p-3 w-full mb-5"
        />

        <button
          onClick={compareDocuments}
          className="bg-teal-600 text-white px-5 py-2 rounded"
        >
          Compare Documents
        </button>

      </div>

      {compared && (
        <>

          <div className="bg-white border rounded p-5 mb-6">
            <h2 className="text-xl font-bold">
              Similarity: {similarity}%
            </h2>

            <p>Added Lines: {added.length}</p>
            <p>Removed Lines: {removed.length}</p>
          </div>

          <div className="grid md:grid-cols-2 gap-5 mb-6">

            <div className="bg-white border rounded p-5">
              <h2 className="text-xl font-bold mb-3">
                Original Document
              </h2>

              <pre className="whitespace-pre-wrap break-words">
                {original}
              </pre>
            </div>

            <div className="bg-white border rounded p-5">
              <h2 className="text-xl font-bold mb-3">
                Updated Document
              </h2>

              <pre className="whitespace-pre-wrap break-words">
                {updated}
              </pre>
            </div>

            <div className="bg-white border rounded p-5">
              <h2 className="text-xl font-bold text-green-600 mb-3">
                Added Content
              </h2>

              {added.length === 0 && <p>No added content</p>}

              {added.map((line, index) => (
                <p key={index} className="text-green-600 mb-2">
                  + {line}
                </p>
              ))}
            </div>

            <div className="bg-white border rounded p-5">
              <h2 className="text-xl font-bold text-red-600 mb-3">
                Removed Content
              </h2>

              {removed.length === 0 && <p>No removed content</p>}

              {removed.map((line, index) => (
                <p key={index} className="text-red-600 mb-2">
                  - {line}
                </p>
              ))}
            </div>

          </div>

        </>
      )}

    </div>
  );
}