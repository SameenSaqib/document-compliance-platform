
import Link from "next/link";

export default function Home() {
  return (
    <div className="text-center mt-24 p-6">
      <h1 className="text-4xl font-bold mb-4">
        Document Compliance Platform
      </h1>

      <p className="text-lg mb-8">
        Upload, review and analyze your documents
        in one place.
      </p>

      <div className="flex justify-center gap-4">
        <Link
          href="/login"
          className="bg-slate-800 text-white px-6 py-3 rounded"
        >
          Login
        </Link>

        <Link
          href="/register"
          className="border border-slate-800 px-6 py-3 rounded"
        >
          Register
        </Link>
      </div>
    </div>
  );
}
