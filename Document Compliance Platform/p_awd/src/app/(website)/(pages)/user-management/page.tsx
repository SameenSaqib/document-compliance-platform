"use client";

import { useState, useEffect } from "react";

type User = {
  _id: string;
  name: string;
  contactNo: string;
  email: string;
  role: string;
};

export default function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [editId, setEditId] = useState("");
  const [name, setName] = useState("");
  const [contactNo, setContactNo] = useState("");
  const [email, setEmail] = useState("");
  const [allowed, setAllowed] = useState(false);

  function headers() {
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`
    };
  }

  async function loadUsers() {
    const res = await fetch("/api/users", {
      headers: headers()
    });

    setAllowed(res.ok);

    if (res.ok) {
      setUsers(await res.json());
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  function editUser(user: User) {
    setEditId(user._id);
    setName(user.name);
    setContactNo(user.contactNo);
    setEmail(user.email);
  }

  async function updateUser(e: React.FormEvent) {
    e.preventDefault();

    const res = await fetch("/api/users", {
      method: "PUT",
      headers: headers(),
      body: JSON.stringify({
        id: editId,
        name,
        contactNo,
        email
      })
    });

    const data = await res.json();
    alert(data.message);

    if (res.ok) {
      setEditId("");
      loadUsers();
    }
  }

  async function deleteUser(id: string) {
    if (!confirm("Delete this user?")) return;

    const res = await fetch("/api/users", {
      method: "DELETE",
      headers: headers(),
      body: JSON.stringify({ id })
    });

    const data = await res.json();
    alert(data.message);

    if (res.ok) {
      if (editId === id) setEditId("");
      loadUsers();
    }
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
        User Management
      </h1>

      {editId && (
        <form
          onSubmit={updateUser}
          className="bg-white border rounded p-6 mb-6"
        >

          <h2 className="text-xl font-bold mb-4">
            Update User
          </h2>

          <input
            className="border p-3 w-full mb-3"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Name"
            required
          />

          <input
            className="border p-3 w-full mb-3"
            value={contactNo}
            onChange={e => setContactNo(e.target.value)}
            placeholder="Contact Number"
            required
          />

          <input
            type="email"
            className="border p-3 w-full mb-3"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Email"
            required
          />

          <button className="bg-blue-600 text-white px-4 py-2 rounded">
            Save Changes
          </button>

          <button
            type="button"
            onClick={() => setEditId("")}
            className="border px-4 py-2 rounded ml-3"
          >
            Cancel
          </button>

        </form>
      )}

      <div className="overflow-x-auto">

        <table className="w-full bg-white border">

          <thead className="bg-slate-800 text-white">
            <tr>
              <th className="border p-3">No.</th>
              <th className="border p-3">Name</th>
              <th className="border p-3">Contact No.</th>
              <th className="border p-3">Email</th>
              <th className="border p-3">Role</th>
              <th className="border p-3">Actions</th>
            </tr>
          </thead>

          <tbody>

            {users.map((user, index) => (
              <tr key={user._id}>

                <td className="border p-3">
                  {index + 1}
                </td>

                <td className="border p-3">
                  {user.name}
                </td>

                <td className="border p-3">
                  {user.contactNo}
                </td>

                <td className="border p-3">
                  {user.email}
                </td>

                <td className="border p-3">
                  {user.role || "user"}
                </td>

                <td className="border p-3">

                  <button
                    onClick={() => editUser(user)}
                    className="bg-blue-600 text-white px-3 py-1 rounded mr-2"
                  >
                    Update
                  </button>

                  {user.role !== "admin" && (
                    <button
                      onClick={() => deleteUser(user._id)}
                      className="bg-red-600 text-white px-3 py-1 rounded"
                    >
                      Delete
                    </button>
                  )}

                </td>

              </tr>
            ))}

          </tbody>

        </table>

      </div>

    </div>
  );
}