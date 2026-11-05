import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  FiMail,
  FiLock,
  FiPhone,
  FiArrowRight,
  FiArrowLeft,
  FiCheckCircle,
  FiAlertCircle,
  FiEye,
  FiEyeOff,
  FiShield,
  FiSmartphone,
} from "react-icons/fi";
import { apiRequest } from "../api";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  // Tab: "phone" (Mobile OTP) vs "email" (Email + Password + OTP)
  const [authMethod, setAuthMethod] = useState("phone");

  // Step: "input" (entering phone or email/password) vs "otp" (verifying 6-digit code)
  const [step, setStep] = useState("input");

  // Phone state
  const [phone, setPhone] = useState("");
  const [customerName, setCustomerName] = useState("");

  // Email state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // OTP state
  const [otp, setOtp] = useState("");
  const [timer, setTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Countdown timer for resending OTP
  useEffect(() => {
    let interval = null;
    if (step === "otp" && timer > 0) {
      interval = setInterval(() => setTimer((t) => t - 1), 1000);
    } else if (timer === 0) {
      setCanResend(true);
    }
    return () => clearInterval(interval);
  }, [step, timer]);

  // Switch tabs
  function handleTabChange(method) {
    setAuthMethod(method);
    setStep("input");
    setError("");
    setOtp("");
  }

  // ------------------------------------------------------------------
  // 1. MOBILE PHONE OTP FLOW
  // ------------------------------------------------------------------
  async function handleSendPhoneOtp(e) {
    e.preventDefault();
    setError("");

    const cleanPhone = phone.replace(/[^0-9]/g, "").trim();
    if (cleanPhone.length !== 10) {
      setError("Please enter a valid 10-digit mobile number");
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest("/auth/send-phone-otp", {
        method: "POST",
        body: JSON.stringify({ phone: cleanPhone }),
      });

      setStep("otp");
      setTimer(30);
      setCanResend(false);
      toast.success(`📲 ${data.message || `Verification OTP sent to +91 ${cleanPhone}`}`);
    } catch (err) {
      setError(err.message || "Failed to send OTP to mobile");
      toast.error(err.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyPhoneOtp(e) {
    e.preventDefault();
    setError("");

    const cleanPhone = phone.replace(/[^0-9]/g, "").trim();
    const cleanOtp = otp.trim();

    if (cleanOtp.length !== 6) {
      setError("Please enter the complete 6-digit OTP code");
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest("/auth/verify-phone-otp", {
        method: "POST",
        body: JSON.stringify({
          phone: cleanPhone,
          otp: cleanOtp,
          name: customerName.trim() || undefined,
        }),
      });

      login(data.token, data.user);
      toast.success(`🎉 Welcome, ${data.user.name}!`);

      const from = location.state?.from?.pathname || "/";
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || "Invalid or expired OTP");
      toast.error(err.message || "Invalid OTP code");
    } finally {
      setLoading(false);
    }
  }

  // ------------------------------------------------------------------
  // 2. EMAIL & PASSWORD + REAL EMAIL OTP FLOW
  // ------------------------------------------------------------------
  async function handleSendEmailOtp(e) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Email and password are required");
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest("/auth/login-email-request", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      setStep("otp");
      setTimer(30);
      setCanResend(false);
      toast.success(`✉️ ${data.message || `Verification OTP sent to ${email}`}`);
    } catch (err) {
      setError(err.message || "Invalid email or password");
      toast.error(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyEmailOtp(e) {
    e.preventDefault();
    setError("");

    const cleanOtp = otp.trim();
    if (cleanOtp.length !== 6) {
      setError("Please enter the complete 6-digit verification code");
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest("/auth/verify-email-otp", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim(),
          otp: cleanOtp,
        }),
      });

      login(data.token, data.user);
      toast.success(`🎉 Welcome back, ${data.user.name}!`);

      const from = location.state?.from?.pathname || "/";
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || "Invalid or expired OTP");
      toast.error(err.message || "Invalid OTP code");
    } finally {
      setLoading(false);
    }
  }

  // Resend OTP trigger
  async function handleResendOtp() {
    if (!canResend) return;
    setError("");
    setLoading(true);

    try {
      if (authMethod === "phone") {
        const data = await apiRequest("/auth/send-phone-otp", {
          method: "POST",
          body: JSON.stringify({ phone: phone.replace(/[^0-9]/g, "").trim() }),
        });
        toast.success(`📲 ${data.message || "New SMS OTP sent!"}`);
      } else {
        const data = await apiRequest("/auth/login-email-request", {
          method: "POST",
          body: JSON.stringify({ email: email.trim(), password }),
        });
        toast.success(`✉️ ${data.message || "New Email OTP sent!"}`);
      }
      setTimer(30);
      setCanResend(false);
    } catch (err) {
      toast.error(err.message || "Failed to resend OTP");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4 py-8">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 sm:p-8 shadow-xl border border-gray-100 animate-in fade-in zoom-in-95 duration-150">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <Link to="/" className="inline-block">
            <h1 className="text-4xl font-black tracking-tight">
              <span className="text-yellow-500">blink</span>
              <span className="text-green-600">it</span>
            </h1>
          </Link>
          <p className="mt-1 text-xs sm:text-sm text-gray-500 font-medium">
            India&apos;s last minute app · 10-Minute Grocery Delivery
          </p>
        </div>

        {/* Tab Selection (Mobile Phone vs Email & Password) */}
        {step === "input" && (
          <div className="mb-6 grid grid-cols-2 rounded-2xl bg-gray-100 p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => handleTabChange("phone")}
              className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl transition cursor-pointer ${
                authMethod === "phone"
                  ? "bg-white text-green-700 shadow-xs font-extrabold"
                  : "text-gray-500 hover:text-gray-800"
              }`}
            >
              <FiSmartphone size={14} />
              <span>Mobile OTP</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange("email")}
              className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl transition cursor-pointer ${
                authMethod === "email"
                  ? "bg-white text-green-700 shadow-xs font-extrabold"
                  : "text-gray-500 hover:text-gray-800"
              }`}
            >
              <FiMail size={14} />
              <span>Email & Password</span>
            </button>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="mb-4 rounded-xl bg-red-50 p-3 text-xs text-red-600 border border-red-200 flex items-center gap-2">
            <FiAlertCircle className="shrink-0 text-sm" />
            <span>{error}</span>
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* VIEW 1: MOBILE NUMBER OTP FLOW                                */}
        {/* ------------------------------------------------------------- */}
        {authMethod === "phone" && (
          <>
            {step === "input" ? (
              <form onSubmit={handleSendPhoneOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-600 mb-1.5">
                    10-Digit Mobile Number
                  </label>
                  <div className="flex rounded-xl border border-gray-300 focus-within:border-green-600 focus-within:ring-1 focus-within:ring-green-600 transition overflow-hidden bg-white">
                    <span className="flex items-center bg-gray-50 px-3.5 text-xs font-bold text-gray-600 border-r border-gray-200">
                      🇮🇳 +91
                    </span>
                    <input
                      type="tel"
                      required
                      autoFocus
                      maxLength={10}
                      placeholder="9876543210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ""))}
                      className="w-full px-3 py-3 text-sm font-mono font-bold tracking-wider outline-none text-gray-900 placeholder:font-normal placeholder:tracking-normal placeholder:text-gray-400"
                    />
                  </div>
                  <p className="text-[11px] text-gray-400 mt-1">
                    An OTP will be sent to your mobile number via SMS.
                  </p>
                </div>

                {/* Optional Name for first-time users */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">
                    Your Name <span className="text-gray-400 text-[10px]">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Rahul Sharma"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-xs outline-none focus:border-green-600 transition"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || phone.length !== 10}
                  className="w-full rounded-xl bg-green-600 py-3.5 text-sm font-bold text-white shadow-md shadow-green-600/20 hover:bg-green-700 transition disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 mt-2"
                >
                  {loading ? (
                    <span>Sending SMS OTP...</span>
                  ) : (
                    <>
                      <span>Continue with OTP</span>
                      <FiArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>
            ) : (
              // Step 2: Mobile OTP Entry
              <form onSubmit={handleVerifyPhoneOtp} className="space-y-4">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      setStep("input");
                      setOtp("");
                      setError("");
                    }}
                    className="inline-flex items-center gap-1 text-xs font-bold text-green-700 hover:underline cursor-pointer"
                  >
                    <FiArrowLeft size={13} />
                    <span>Change Mobile (+91 {phone})</span>
                  </button>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    Step 2 of 2
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                    Enter 6-Digit SMS OTP
                  </label>
                  <p className="text-xs text-gray-500 mb-2.5">
                    We have sent a verification code to <b className="text-gray-800">+91 {phone}</b>. Please check your SMS.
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
                  <span className="text-gray-500">
                    Didn&apos;t receive SMS?
                  </span>
                  {canResend ? (
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={loading}
                      className="font-bold text-green-700 hover:underline cursor-pointer"
                    >
                      Resend OTP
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
                    <span>Verifying...</span>
                  ) : (
                    <>
                      <FiCheckCircle size={16} />
                      <span>Verify & Enter Store</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </>
        )}

        {/* ------------------------------------------------------------- */}
        {/* VIEW 2: EMAIL & PASSWORD WITH OTP FLOW                        */}
        {/* ------------------------------------------------------------- */}
        {authMethod === "email" && (
          <>
            {step === "input" ? (
              <form onSubmit={handleSendEmailOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-600 mb-1.5">
                    Email Address
                  </label>
                  <div className="flex items-center rounded-xl border border-gray-300 px-3.5 focus-within:border-green-600 focus-within:ring-1 focus-within:ring-green-600 transition bg-white">
                    <FiMail className="text-gray-400 text-base shrink-0" />
                    <input
                      type="email"
                      required
                      autoFocus
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full px-3 py-2.5 outline-none text-xs sm:text-sm text-gray-900"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold uppercase text-gray-600">
                      Password
                    </label>
                    <Link
                      to="/forgot-password"
                      className="text-xs font-semibold text-green-700 hover:underline"
                    >
                      Forgot?
                    </Link>
                  </div>
                  <div className="flex items-center rounded-xl border border-gray-300 px-3.5 focus-within:border-green-600 focus-within:ring-1 focus-within:ring-green-600 transition bg-white">
                    <FiLock className="text-gray-400 text-base shrink-0" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter account password"
                      className="w-full px-3 py-2.5 outline-none text-xs sm:text-sm text-gray-900"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-gray-400 hover:text-gray-600 cursor-pointer p-1"
                    >
                      {showPassword ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || !email.trim() || !password}
                  className="w-full rounded-xl bg-green-600 py-3.5 text-sm font-bold text-white shadow-md shadow-green-600/20 hover:bg-green-700 transition disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 mt-2"
                >
                  {loading ? (
                    <span>Sending Email OTP...</span>
                  ) : (
                    <>
                      <span>Send Verification Code to Email</span>
                      <FiArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>
            ) : (
              // Step 2: Email OTP Entry
              <form onSubmit={handleVerifyEmailOtp} className="space-y-4">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      setStep("input");
                      setOtp("");
                      setError("");
                    }}
                    className="inline-flex items-center gap-1 text-xs font-bold text-green-700 hover:underline cursor-pointer"
                  >
                    <FiArrowLeft size={13} />
                    <span>Change Email ({email})</span>
                  </button>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    Step 2 of 2
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                    Enter 6-Digit Email OTP
                  </label>
                  <p className="text-xs text-gray-500 mb-2.5">
                    We have sent a verification code to your email inbox: <b className="text-gray-800">{email}</b>. Please check your inbox or spam folder.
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
                  <span className="text-gray-500">
                    Didn&apos;t receive email?
                  </span>
                  {canResend ? (
                    <button
                      type="button"
                      onClick={handleResendOtp}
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
                    <span>Verifying...</span>
                  ) : (
                    <>
                      <FiCheckCircle size={16} />
                      <span>Verify & Enter Store</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </>
        )}

        {/* Signup Link */}
        <p className="mt-6 text-center text-xs text-gray-500 border-t border-gray-100 pt-4">
          Don&apos;t have an account yet?{" "}
          <Link
            to="/register"
            className="font-bold text-green-700 hover:underline"
          >
            Create an Account
          </Link>
        </p>

        {/* Admin Portal Gateway */}
        <div className="mt-4 text-center">
          <Link
            to="/admin/login"
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 hover:text-slate-600 transition"
          >
            <FiShield size={12} />
            <span>Staff or Administrator? Sign In Here</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
