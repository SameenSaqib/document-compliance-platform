"use client";

import { useState, useEffect } from "react";

type Criteria = {
  _id: string;
  title: string;
};

type Project = {
  _id: string;
  title: string;
  description: string;
  deadline: string;
  criteriaId: Criteria | null;
};

export default function ProjectManagement() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [criteria, setCriteria] = useState<Criteria[]>([]);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("");
  const [criteriaId, setCriteriaId] = useState("");
  const [editId, setEditId] = useState("");

  const [allowed, setAllowed] = useState(false);
  const [loading, setLoading] = useState(true);

  function headers() {
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`
    };
  }

  async function loadProjects() {
    const res = await fetch("/api/projects?admin=true", {
      headers: headers()
    });

    setAllowed(res.ok);

    if (res.ok) {
      setProjects(await res.json());

      const criteriaRes = await fetch("/api/criteria", {
        headers: headers()
      });

      if (criteriaRes.ok) {
        setCriteria(await criteriaRes.json());
      }
    }

    setLoading(false);
  }

  useEffect(() => {
    loadProjects();
  }, []);

  function clearForm() {
    setTitle("");
    setDescription("");
    setDeadline("");
    setCriteriaId("");
    setEditId("");
  }

  async function saveProject(e: React.FormEvent) {
    e.preventDefault();

    const res = await fetch("/api/projects", {
      method: editId ? "PUT" : "POST",
      headers: headers(),
      body: JSON.stringify({
        id: editId,
        title,
        description,
        deadline,
        criteriaId
      })
    });

    const data = await res.json();
    alert(data.message);

    if (res.ok) {
      clearForm();
      loadProjects();
    }
  }

  function editProject(project: Project) {
    setEditId(project._id);
    setTitle(project.title);
    setDescription(project.description);
    setDeadline(project.deadline);
    setCriteriaId(project.criteriaId?._id || "");
  }

  async function deleteProject(id: string) {
    if (!confirm("Delete this project?")) return;

    const res = await fetch("/api/projects", {
      method: "DELETE",
      headers: headers(),
      body: JSON.stringify({ id })
    });

    const data = await res.json();
    alert(data.message);

    if (res.ok) {
      if (editId === id) clearForm();
      loadProjects();
    }
  }

  if (loading) {
    return <p className="text-center mt-10">Loading...</p>;
  }

  if (!allowed) {
    return (
      <h1 className="text-center text-2xl mt-10">
        Administrator Access Required
      </h1>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-8">

      <h1 className="text-3xl font-bold mb-6">
        Project Management
      </h1>

      <form
        onSubmit={saveProject}
        className="bg-white border rounded p-6 mb-8"
      >

        <h2 className="text-xl font-bold mb-4">
          {editId ? "Update Project" : "Create Project"}
        </h2>

        <input
          className="border p-3 w-full mb-4"
          placeholder="Project Title"
          value={title}
          onChange={e => setTitle(e.target.value)}
          required
        />

        <textarea
          className="border p-3 w-full mb-4"
          placeholder="Project Description"
          value={description}
          onChange={e => setDescription(e.target.value)}
          required
        />

        <label className="block mb-2">
          Submission Deadline
        </label>

        <input
          type="date"
          className="border p-3 w-full mb-4"
          value={deadline}
          onChange={e => setDeadline(e.target.value)}
          required
        />

        <label className="block mb-2">
          Compliance Criteria
        </label>

        <select
          className="border p-3 w-full mb-4"
          value={criteriaId}
          onChange={e => setCriteriaId(e.target.value)}
          required
        >
          <option value="">Select Criteria</option>

          {criteria.map(item => (
            <option key={item._id} value={item._id}>
              {item.title}
            </option>
          ))}
        </select>

        <button className="bg-teal-600 text-white px-4 py-2 rounded">
          {editId ? "Save Changes" : "Create Project"}
        </button>

        {editId && (
          <button
            type="button"
            onClick={clearForm}
            className="border px-4 py-2 rounded ml-3"
          >
            Cancel
          </button>
        )}

      </form>

      <h2 className="text-2xl font-bold mb-4">
        Saved Projects
      </h2>

      <div className="overflow-x-auto">

        <table className="w-full bg-white border">

          <thead className="bg-slate-800 text-white">
            <tr>
              <th className="border p-3">No.</th>
              <th className="border p-3">Title</th>
              <th className="border p-3">Description</th>
              <th className="border p-3">Deadline</th>
              <th className="border p-3">Criteria</th>
              <th className="border p-3">Actions</th>
            </tr>
          </thead>

          <tbody>

            {projects.map((project, index) => (
              <tr key={project._id}>

                <td className="border p-3">
                  {index + 1}
                </td>

                <td className="border p-3">
                  {project.title}
                </td>

                <td className="border p-3">
                  {project.description}
                </td>

                <td className="border p-3">
                  {project.deadline}
                </td>

                <td className="border p-3">
                  {project.criteriaId?.title || "Not Assigned"}
                </td>

                <td className="border p-3">

                  <button
                    onClick={() => editProject(project)}
                    className="bg-blue-600 text-white px-3 py-1 rounded mr-2"
                  >
                    Update
                  </button>

                  <button
                    onClick={() => deleteProject(project._id)}
                    className="bg-red-600 text-white px-3 py-1 rounded"
                  >
                    Delete
                  </button>

                </td>

              </tr>
            ))}

          </tbody>

        </table>

      </div>

    </div>
  );
}