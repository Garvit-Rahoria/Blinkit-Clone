import { useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api";
import { FiMail } from "react-icons/fi";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const res = await apiRequest("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setMessage(res.message || "Reset link or instructions have been sent to your email.");
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 px-4 py-8">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">
        <div className="mb-6 text-center">
          <Link to="/" className="inline-block">
            <h1 className="text-4xl font-black">
              <span className="text-yellow-500">blink</span>
              <span className="text-green-600">it</span>
            </h1>
          </Link>
          <h2 className="mt-2 text-lg font-bold text-gray-800">Reset Password</h2>
          <p className="text-xs text-gray-500 mt-1">
            Enter your email address and we'll send you recovery details.
          </p>
        </div>

        {message && (
          <div className="mb-4 rounded-xl bg-green-50 p-3 text-sm text-green-700 border border-green-200">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-600 border border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-gray-600">
              Registered Email
            </label>
            <div className="flex items-center rounded-xl border border-gray-300 px-3.5 focus-within:border-green-600 transition">
              <FiMail className="text-lg text-gray-400" />
              <input
                required
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-transparent px-3 py-2.5 outline-none text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#0C831F] py-3 font-semibold text-white shadow hover:bg-[#0A6E1A] transition disabled:bg-gray-400 cursor-pointer"
          >
            {loading ? "Sending..." : "Send Reset Instructions"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600 border-t pt-5">
          Remembered your password?{" "}
          <Link to="/login" className="font-semibold text-green-600 hover:underline">
            Back to Login
          </Link>
        </p>
      </div>
    </main>
  );
}

