"use client";

import { useState, useEffect } from "react";

type Criteria = {
  _id: string;
  title: string;
  keywords: string[];
  sections: string[];
  evidence: string[];
};

export default function CriteriaBuilder() {
  const [title, setTitle] = useState("");
  const [keywords, setKeywords] = useState("");
  const [sections, setSections] = useState("");
  const [evidence, setEvidence] = useState("");
  const [criteria, setCriteria] = useState<Criteria[]>([]);
  const [editId, setEditId] = useState("");

  function headers() {
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`
    };
  }

  async function loadCriteria() {
    const res = await fetch("/api/criteria", {
      headers: headers()
    });

    if (res.ok) {
      setCriteria(await res.json());
    }
  }

  useEffect(() => {
    loadCriteria();
  }, []);

  function makeList(value: string) {
    return value.split(",")
      .map(item => item.trim())
      .filter(Boolean);
  }

  function clearForm() {
    setTitle("");
    setKeywords("");
    setSections("");
    setEvidence("");
    setEditId("");
  }

  async function saveCriteria(e: React.FormEvent) {
    e.preventDefault();

    const res = await fetch("/api/criteria", {
      method: editId ? "PUT" : "POST",
      headers: headers(),
      body: JSON.stringify({
        id: editId,
        title,
        keywords: makeList(keywords),
        sections: makeList(sections),
        evidence: makeList(evidence)
      })
    });

    const data = await res.json();
    alert(data.message);

    if (res.ok) {
      clearForm();
      loadCriteria();
    }
  }

  function updateCriteria(item: Criteria) {
    setEditId(item._id);
    setTitle(item.title);
    setKeywords(item.keywords.join(", "));
    setSections(item.sections.join(", "));
    setEvidence(item.evidence.join(", "));

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteCriteria(id: string) {
    if (!confirm("Are you sure you want to delete this record?")) {
      return;
    }

    const res = await fetch("/api/criteria", {
      method: "DELETE",
      headers: headers(),
      body: JSON.stringify({ id })
    });

    const data = await res.json();
    alert(data.message);

    if (res.ok) {
      if (editId === id) clearForm();
      loadCriteria();
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-8">

      <h1 className="text-3xl font-bold mb-6">
        Criteria Builder
      </h1>

      <form
        onSubmit={saveCriteria}
        className="bg-white border rounded p-6"
      >

        <input
          placeholder="Criteria Title"
          className="border p-3 w-full mb-4"
          value={title}
          onChange={e => setTitle(e.target.value)}
          required
        />

        <textarea
          placeholder="Required Keywords (comma separated)"
          className="border p-3 w-full mb-4"
          value={keywords}
          onChange={e => setKeywords(e.target.value)}
        />

        <textarea
          placeholder="Required Sections (comma separated)"
          className="border p-3 w-full mb-4"
          value={sections}
          onChange={e => setSections(e.target.value)}
        />

        <textarea
          placeholder="Required Evidence (comma separated)"
          className="border p-3 w-full mb-4"
          value={evidence}
          onChange={e => setEvidence(e.target.value)}
        />

        <button className="bg-slate-800 text-white px-5 py-2 rounded">
          {editId ? "Update Criteria" : "Save Criteria"}
        </button>

        {editId && (
          <button
            type="button"
            onClick={clearForm}
            className="border px-5 py-2 rounded ml-3"
          >
            Cancel
          </button>
        )}

      </form>

      <h2 className="text-2xl font-bold mt-8 mb-4">
        Saved Criteria
      </h2>

      <div className="overflow-x-auto">

        <table className="w-full bg-white border">

          <thead className="bg-slate-800 text-white">
            <tr>
              <th className="border p-3">No.</th>
              <th className="border p-3">Title</th>
              <th className="border p-3">Keywords</th>
              <th className="border p-3">Sections</th>
              <th className="border p-3">Evidence</th>
              <th className="border p-3">Actions</th>
            </tr>
          </thead>

          <tbody>

            {criteria.map((item, index) => (
              <tr key={item._id}>

                <td className="border p-3">
                  {index + 1}
                </td>

                <td className="border p-3">
                  {item.title}
                </td>

                <td className="border p-3">
                  {item.keywords.join(", ")}
                </td>

                <td className="border p-3">
                  {item.sections.join(", ")}
                </td>

                <td className="border p-3">
                  {item.evidence.join(", ")}
                </td>

                <td className="border p-3">

                  <button
                    onClick={() => updateCriteria(item)}
                    className="bg-blue-600 text-white px-3 py-1 rounded mr-2 mb-2"
                  >
                    Update
                  </button>

                  <button
                    onClick={() => deleteCriteria(item._id)}
                    className="bg-red-600 text-white px-3 py-1 rounded"
                  >
                    Delete
                  </button>

                </td>

              </tr>
            ))}

            {criteria.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center p-5">
                  No saved criteria found.
                </td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

    </div>
  );
}