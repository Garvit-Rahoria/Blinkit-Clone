import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { apiRequest } from "../api";
import { useAuth } from "../context/AuthContext";
import { FiMail, FiLock, FiShield, FiArrowLeft } from "react-icons/fi";
import { toast } from "react-toastify";

export default function AdminLogin() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function fillDemoAdmin() {
    setForm({
      email: "garvitrahoria2004@gmail.com",
      password: "BlinkitAdmin@2026",
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify(form),
      });

      if (data.user?.role !== "admin") {
        throw new Error("Access Denied: This account is not authorized as an Administrator.");
      }

      login(data.token, data.user);
      toast.success("🔐 Admin verified! Welcome to Control Center", { autoClose: 2000 });
      navigate("/admin");
    } catch (err) {
      setError(err.message || "Admin authentication failed");
      toast.error(err.message || "Admin authentication failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 px-4 py-8">
      <div className="w-full max-w-md bg-slate-800 border border-slate-700/60 rounded-3xl p-8 shadow-2xl text-white">
        {/* Top Back Link */}
        <div className="flex items-center justify-between mb-6">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-green-400 transition"
          >
            <FiArrowLeft size={14} /> Back to Store
          </Link>
          <span className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider bg-green-500/10 text-green-400 border border-green-500/20 px-2.5 py-1 rounded-full">
            <FiShield size={12} /> Secure Portal
          </span>
        </div>

        {/* Brand Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-black tracking-tight">
            <span className="text-yellow-400">blink</span>
            <span className="text-green-500">it</span>
          </h1>
          <h2 className="text-lg font-bold text-slate-200 mt-2">Admin Control Center</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Sign in with administrator credentials to manage the store
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-5 rounded-xl bg-red-500/10 border border-red-500/30 p-3.5 text-xs text-red-400">
            {error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Admin Email
            </label>
            <div className="flex items-center bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 focus-within:border-green-500 transition">
              <FiMail className="text-slate-500 text-base" />
              <input
                required
                type="email"
                placeholder="admin@blinkit.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full bg-transparent px-3 py-2.5 text-sm text-white placeholder-slate-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="flex items-center bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 focus-within:border-green-500 transition">
              <FiLock className="text-slate-500 text-base" />
              <input
                required
                type="password"
                placeholder="••••••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full bg-transparent px-3 py-2.5 text-sm text-white placeholder-slate-500 outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-green-600 hover:bg-green-500 py-3 font-bold text-white shadow-lg shadow-green-600/30 transition disabled:opacity-50 cursor-pointer text-sm mt-2"
          >
            {loading ? "Authenticating..." : "Sign In to Admin Portal"}
          </button>
        </form>

        {/* Quick Fill Demo Helper */}
        <div className="mt-6 pt-5 border-t border-slate-700/60 text-center">
          <p className="text-xs text-slate-400 mb-2">Want to test with default admin credentials?</p>
          <button
            type="button"
            onClick={fillDemoAdmin}
            className="text-xs font-semibold text-green-400 hover:text-green-300 hover:underline cursor-pointer"
          >
            ⚡ Auto-Fill Admin Credentials
          </button>
        </div>
      </div>
    </div>
  );
}

