"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const router = useRouter();

  async function login(e: React.FormEvent) {
    e.preventDefault();

    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (res.ok) {
      localStorage.setItem("token", data.token);
      alert(data.message);
      router.push("/dashboard");
    } else {
      alert(data.message);
    }
  }

  return (
    <div className="max-w-md mx-auto p-6 mt-10">
      <h1 className="text-2xl font-bold mb-4">
        Login
      </h1>

      <form onSubmit={login}>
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
          Login
        </button>
      </form>

      <p className="mt-4">
        New user? <Link href="/register">Register</Link>
      </p>
    </div>
  );
}