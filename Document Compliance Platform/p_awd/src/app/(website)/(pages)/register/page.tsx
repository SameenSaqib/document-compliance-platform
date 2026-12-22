"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Register() {
  const [name, setName] = useState("");
  const [contactNo, setContactNo] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const router = useRouter();

  async function register(e: React.FormEvent) {
    e.preventDefault();

    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name, contactNo, email, password
      })
    });

    const data = await res.json();
    alert(data.message);

    if (res.ok) {
      router.push("/login");
    }
  }

  return (
    <div className="max-w-md mx-auto p-6 mt-10">
      <h1 className="text-2xl font-bold mb-4">
        Registration
      </h1>

      <form onSubmit={register}>
        <input
          placeholder="Name"
          className="border p-2 w-full mb-3"
          onChange={e => setName(e.target.value)}
          required
        />

        <input
          placeholder="Contact Number"
          type="tel"
          className="border p-2 w-full mb-3"
          onChange={e => setContactNo(e.target.value)}
          required
        />

        <input
          type="email"
          placeholder="Email"
          className="border p-2 w-full mb-3"
          onChange={e => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          className="border p-2 w-full mb-3"
          onChange={e => setPassword(e.target.value)}
          required
        />

        <button className="bg-blue-600 text-white p-2 w-full">
          Register
        </button>
      </form>
    </div>
  );
}