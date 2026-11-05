import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiUser,
  FiMail,
  FiLock,
  FiPhone,
  FiArrowRight,
  FiArrowLeft,
  FiCheckCircle,
  FiAlertCircle,
} from "react-icons/fi";
import { apiRequest } from "../api";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [step, setStep] = useState("form"); // "form" vs "otp"
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "" });
  const [otp, setOtp] = useState("");
  const [timer, setTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let interval = null;
    if (step === "otp" && timer > 0) {
      interval = setInterval(() => setTimer((t) => t - 1), 1000);
    } else if (timer === 0) {
      setCanResend(true);
    }
    return () => clearInterval(interval);
  }, [step, timer]);

  async function handleRequestOtp(e) {
    e.preventDefault();
    setError("");

    if (!form.name.trim()) {
      setError("Please enter your full name");
      return;
    }
    if (!form.email.trim()) {
      setError("Please enter a valid email address");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest("/auth/register-email-request", {
        method: "POST",
        body: JSON.stringify(form),
      });

      setStep("otp");
      setTimer(30);
      setCanResend(false);
      toast.success(`✉️ ${data.message || `Verification code sent to ${form.email}`}`);
    } catch (err) {
      setError(err.message || "Registration failed");
      toast.error(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault();
    setError("");

    if (otp.trim().length !== 6) {
      setError("Please enter the complete 6-digit OTP code");
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest("/auth/verify-register-email-otp", {
        method: "POST",
        body: JSON.stringify({
          email: form.email.trim(),
          otp: otp.trim(),
        }),
      });

      login(data.token, data.user);
      toast.success(`🎉 Account verified! Welcome to Blinkit, ${data.user.name}!`);
      navigate("/");
    } catch (err) {
      setError(err.message || "Invalid or expired OTP");
      toast.error(err.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    if (!canResend) return;
    setError("");
    setLoading(true);
    try {
      const data = await apiRequest("/auth/register-email-request", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setTimer(30);
      setCanResend(false);
      toast.success(`✉️ ${data.message || "New verification code sent to your email!"}`);
    } catch (err) {
      toast.error(err.message || "Failed to resend code");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 px-4 py-8">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 sm:p-8 shadow-xl border border-gray-100 animate-in fade-in zoom-in-95 duration-150">
        <div className="mb-6 text-center">
          <Link to="/" className="inline-block">
            <h1 className="text-4xl font-black">
              <span className="text-yellow-500">blink</span>
              <span className="text-green-600">it</span>
            </h1>
          </Link>
          <h2 className="mt-1.5 text-base sm:text-lg font-bold text-gray-800">
            {step === "form" ? "Create an Account" : "Verify Your Email"}
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            10-minute grocery delivery at your doorstep
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 p-3 text-xs text-red-600 border border-red-200 flex items-center gap-2">
            <FiAlertCircle className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {step === "form" ? (
          <form onSubmit={handleRequestOtp} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <div className="flex items-center rounded-xl border border-gray-300 px-3 py-2.5 focus-within:border-green-600 focus-within:ring-1 focus-within:ring-green-600 bg-white">
                <FiUser className="text-gray-400 shrink-0 text-sm" />
                <input
                  required
                  type="text"
                  placeholder="e.g. Rahul Sharma"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-2.5 outline-none text-xs sm:text-sm text-gray-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                Email Address <span className="text-red-500">*</span>
              </label>
              <div className="flex items-center rounded-xl border border-gray-300 px-3 py-2.5 focus-within:border-green-600 focus-within:ring-1 focus-within:ring-green-600 bg-white">
                <FiMail className="text-gray-400 shrink-0 text-sm" />
                <input
                  required
                  type="email"
                  placeholder="name@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-2.5 outline-none text-xs sm:text-sm text-gray-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                Mobile Number <span className="text-gray-400 text-[10px]">(Optional)</span>
              </label>
              <div className="flex items-center rounded-xl border border-gray-300 px-3 py-2.5 focus-within:border-green-600 focus-within:ring-1 focus-within:ring-green-600 bg-white">
                <FiPhone className="text-gray-400 shrink-0 text-sm" />
                <input
                  type="tel"
                  maxLength={10}
                  placeholder="9876543210 (10 digits)"
                  value={form.phone}
                  onChange={(e) =>
                    setForm({ ...form, phone: e.target.value.replace(/[^0-9]/g, "") })
                  }
                  className="w-full px-2.5 outline-none text-xs sm:text-sm text-gray-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                Password (min 6 chars) <span className="text-red-500">*</span>
              </label>
              <div className="flex items-center rounded-xl border border-gray-300 px-3 py-2.5 focus-within:border-green-600 focus-within:ring-1 focus-within:ring-green-600 bg-white">
                <FiLock className="text-gray-400 shrink-0 text-sm" />
                <input
                  required
                  type="password"
                  minLength={6}
                  placeholder="Create a strong password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full px-2.5 outline-none text-xs sm:text-sm text-gray-900"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-green-600 py-3.5 text-xs sm:text-sm font-bold text-white shadow-md shadow-green-600/20 hover:bg-green-700 transition disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 mt-4"
            >
              {loading ? (
                <span>Sending Verification Code...</span>
              ) : (
                <>
                  <span>Verify with Email OTP</span>
                  <FiArrowRight size={16} />
                </>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setStep("form");
                  setOtp("");
                  setError("");
                }}
                className="inline-flex items-center gap-1 text-xs font-bold text-green-700 hover:underline cursor-pointer"
              >
                <FiArrowLeft size={13} />
                <span>Edit Details ({form.email})</span>
              </button>
              <span className="text-[10px] font-bold text-gray-400 uppercase">
                Step 2 of 2
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                Enter 6-Digit Email Code
              </label>
              <p className="text-xs text-gray-500 mb-2.5">
                We sent a 6-digit verification code to <b className="text-gray-800">{form.email}</b>. Please check your inbox or spam folder.
              </p>

              <input
                type="text"
                required
                autoFocus
                maxLength={6}
                placeholder="• • • • • •"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ""))}
                className="w-full rounded-2xl border-2 border-gray-300 px-4 py-3 text-center text-2xl font-mono font-black tracking-widest outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100 transition"
              />
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-gray-500">Didn&apos;t receive code?</span>
              {canResend ? (
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={loading}
                  className="font-bold text-green-700 hover:underline cursor-pointer"
                >
                  Resend Code
                </button>
              ) : (
                <span className="text-gray-400 font-medium">
                  Resend in <b className="text-gray-600">{timer}s</b>
                </span>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="w-full rounded-xl bg-green-600 py-3.5 text-sm font-bold text-white shadow-md shadow-green-600/20 hover:bg-green-700 transition disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <span>Creating Account...</span>
              ) : (
                <>
                  <FiCheckCircle size={16} />
                  <span>Verify & Create Account</span>
                </>
              )}
            </button>
          </form>
        )}

        <div className="mt-6 text-center border-t border-gray-100 pt-4 space-y-2">
          <p className="text-xs text-gray-500">
            Already have an account?{" "}
            <Link to="/login" className="font-bold text-green-700 hover:underline">
              Sign In
            </Link>
          </p>

          <p className="text-[11px] text-gray-400">
            Prefer instant OTP?{" "}
            <Link to="/login" className="font-semibold text-green-600 hover:underline">
              Login via Mobile OTP
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
