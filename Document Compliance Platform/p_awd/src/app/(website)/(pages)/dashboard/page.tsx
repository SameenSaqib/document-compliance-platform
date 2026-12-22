"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Dashboard() {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    async function checkLogin() {
      const token = localStorage.getItem("token");

      if (!token) {
        router.replace("/login");
        return;
      }

      const res = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token })
      });

      if (res.ok) {
        setAllowed(true);
      } else {
        localStorage.removeItem("token");
        router.replace("/login");
      }
    }

    checkLogin();
  }, [router]);

  if (!allowed) return null;

  
return (
  <div className="p-8">
    <h1 className="text-3xl font-bold mb-2">
      Dashboard
    </h1>

    <p className="mb-8">
      Welcome to Document Compliance Platform.
    </p>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      <Link href="/upload-document"
        className="bg-white border rounded p-6">
        <h2 className="text-xl font-bold">Upload Document</h2>
        <p>Upload and read your files.</p>
      </Link>

      <Link href="/pdf-analyzer"
        className="bg-white border rounded p-6">
        <h2 className="text-xl font-bold">Document Analyzer</h2>
        <p>Access document analysis tools.</p>
      </Link>

      <Link href="/reports"
        className="bg-white border rounded p-6">
        <h2 className="text-xl font-bold">Reports</h2>
        <p>View compliance reports.</p>
      </Link>
    </div>
  </div>
);

}