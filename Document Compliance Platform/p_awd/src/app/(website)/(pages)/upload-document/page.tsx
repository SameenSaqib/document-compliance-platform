"use client";

import { FormEvent, useState } from "react";

export default function UploadDocumentPage() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function readFile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      setError("Please choose a file first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/read-file", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "The file could not be read.");
      }

      setResult(data.text ?? "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 900, margin: "36px auto", padding: "0 20px 40px" }}>
      <section
        style={{
          background: "var(--cardBackground)",
          color: "var(--cardForeground)",
          border: "1px solid var(--cardBorder)",
          borderRadius: 12,
          padding: 24,
        }}
      >
        <h1 style={{ marginTop: 0, fontSize: 30 }}>Read Document</h1>
        <p>Upload a Word, PDF, Excel, or CSV file, then click the button to display its contents.</p>

        <form onSubmit={readFile}>
          <label htmlFor="document-file" style={{ display: "block", fontWeight: 700, margin: "20px 0 8px" }}>
            Choose a file
          </label>
          <input
            id="document-file"
            type="file"
            accept=".doc,.docx,.pdf,.xls,.xlsx,.csv"
            onChange={(event) => {
              setFile(event.target.files?.[0] ?? null);
              setResult(null);
              setError("");
            }}
            style={{ display: "block", width: "100%", marginBottom: 18 }}
          />
          <button type="submit" disabled={!file || loading} style={{ padding: "10px 18px", cursor: loading ? "wait" : "pointer" }}>
            {loading ? "Reading file..." : "Read File"}
          </button>
        </form>

        {file && <p style={{ fontSize: 14, marginBottom: 0 }}>Selected: {file.name}</p>}
        {error && <p role="alert" style={{ color: "#b91c1c", marginTop: 18 }}>{error}</p>}

        {result !== null && (
          <section style={{ marginTop: 28 }}>
            <h2 style={{ fontSize: 22 }}>File Contents</h2>
            {result.trim() ? (
              <pre
                style={{
                  whiteSpace: "pre-wrap",
                  overflowWrap: "anywhere",
                  maxHeight: 600,
                  overflow: "auto",
                  padding: 16,
                  border: "1px solid var(--cardBorder)",
                  borderRadius: 8,
                  background: "var(--background)",
                  fontFamily: "var(--font-family-mono)",
                  fontSize: 13,
                }}
              >
                {result}
              </pre>
            ) : (
              <p>No readable text was found in this file. A scanned PDF may need OCR.</p>
            )}
          </section>
        )}
      </section>
    </main>
  );
}
