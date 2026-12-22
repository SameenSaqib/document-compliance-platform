"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

export default function Navbar() {
  const [loggedIn, setLoggedIn] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    async function checkLogin() {
      const token = localStorage.getItem("token");

      if (!token) {
        setLoggedIn(false);
        return;
      }

      const res = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token })
      });

      setLoggedIn(res.ok);
    }

    checkLogin();
  }, [pathname]);

  function logout() {
    localStorage.removeItem("token");
    setLoggedIn(false);
    router.push("/login");
  }

  return (
    <nav className="bg-slate-800 text-white p-5">
      <h1 className="text-3xl mb-4">
        Document Compliance Platform
      </h1>

      <div className="flex flex-wrap items-center gap-5">
        <Link href="/">Home</Link>

        {!loggedIn ? (
          <>
            <Link href="/login">Login</Link>
            <Link href="/register">Register</Link>
          </>
        ) : (
          <>
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/project-management">Project Management</Link>
            <Link href="/document-submissions">Document Submissions</Link>
            <Link href="/user-management">User Management</Link>
            <Link href="/upload-document">Upload Document</Link>

            <details className="relative">
              <summary className="cursor-pointer">
                Analyzers
              </summary>

              <div className="absolute z-50 bg-slate-700 p-4 rounded w-48 flex flex-col gap-3">
                <Link href="/pdf-analyzer">PDF Analyzer</Link>
                <Link href="/docx-analyzer">DOCX Analyzer</Link>
                <Link href="/excel-analyzer">Excel Analyzer</Link>
              </div>
            </details>

            <details className="relative">
              <summary className="cursor-pointer">
                Compliance Tools
              </summary>

              <div className="absolute z-50 bg-slate-700 p-4 rounded w-56 flex flex-col gap-3">
                <Link href="/criteria-builder">Criteria Builder</Link>
                <Link href="/required-sections">Required Sections</Link>
                <Link href="/keyword-checker">Keyword Checker</Link>
                <Link href="/evidence-checker">Evidence Checker</Link>
                <Link href="/missing-information">Missing Information</Link>
                <Link href="/compliance-score">Compliance Score</Link>
                <Link href="/error-detection">Error Detection</Link>
                <Link href="/suggestions">Suggestions</Link>
                <Link href="/document-comparison">Document Comparison</Link>
                <Link href="/ai-audit">AI Document Audit</Link>
              </div>
            </details>

            <Link href="/reports">Reports</Link>

            <button
              onClick={logout}
              className="bg-red-600 px-4 py-1 rounded ml-auto"
            >
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}