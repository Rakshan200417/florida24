"use client";

import React, { useState, useEffect } from "react";
import { EyeOff, Eye, ArrowLeft, AlertTriangle, X } from "lucide-react";
import SkeletonLoading from "@/components/common/SkeletonLoading";

const OFFICIAL_ADMIN_EMAIL = "direct@florida24news.com";

export default function LoginForm() {
  const [pageLoading, setPageLoading] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [suspendedAlert, setSuspendedAlert] = useState<string>("");
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: true,
  });

  useEffect(() => {
    const timer = setTimeout(() => setPageLoading(false), 250);
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const urlError = params.get("error");
      if (urlError) setError(decodeURIComponent(urlError));
      if (params.get("suspended") === "1") {
        setSuspendedAlert(
          `You are suspended. If you want to login, please contact the admin at ${OFFICIAL_ADMIN_EMAIL}.`
        );
      }
    }
    return () => clearTimeout(timer);
  }, []);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.suspended) {
          setSuspendedAlert(
            data.error ||
              `You are suspended. If you want to login, please contact the admin at ${data.adminEmail || OFFICIAL_ADMIN_EMAIL}.`
          );
          setError("");
        } else {
          setSuspendedAlert("");
          setError(data.error || "Login failed");
        }
      } else {
        setSuccess(true);
        console.log("Logged in user:", data.user);

        // Save user session in localStorage
        localStorage.setItem("user", JSON.stringify(data.user));

        // Redirect to home page with news
        setTimeout(() => {
          window.location.href = "/";
        }, 1000);
      }
    } catch (err) {
      setError("An error occurred. Make sure XAMPP MySQL is running.");
    }
  };

  if (pageLoading) {
    return <SkeletonLoading />;
  }

  return (
    <div className="min-h-screen w-full bg-[#eef1f5] flex items-center justify-center p-4 sm:p-6 lg:p-8 font-sans relative">
      {/* Top Suspension Alert Banner */}
      {suspendedAlert && (
        <div
          role="alert"
          className="fixed top-0 left-0 right-0 z-50 bg-[#ce1126] text-white shadow-lg border-b-2 border-[#8c0a18]"
        >
          <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-xs sm:text-sm font-bold leading-snug">
              <AlertTriangle size={18} className="shrink-0 text-[#fccc0d]" />
              <span>
                You are suspended. If you want to login, please contact the admin at{" "}
                <a
                  href={`mailto:${OFFICIAL_ADMIN_EMAIL}`}
                  className="underline text-[#fccc0d] hover:text-white font-black"
                >
                  {OFFICIAL_ADMIN_EMAIL}
                </a>
                .
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSuspendedAlert("")}
              className="text-white/80 hover:text-white p-1 shrink-0"
              aria-label="Dismiss suspension alert"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Back to Home Link */}
      <a
        href="/"
        className={`absolute ${suspendedAlert ? "top-16" : "top-6"} left-6 text-gray-600 hover:text-gray-900 transition-all flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider z-20`}
      >
        <ArrowLeft size={16} strokeWidth={2.2} />
        Back to Florida 24
      </a>

      {/* Main Split Authentication Card */}
      <div className="w-full max-w-[860px] bg-white rounded-2xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.15)] overflow-hidden grid grid-cols-1 md:grid-cols-2 relative z-10 min-h-[540px]">
        {/* Left Column: Signature Brand Panel with Logo */}
        <div className="bg-[#10141e] flex flex-col items-center justify-center p-10 text-white relative select-none border-b md:border-b-0 md:border-r border-gray-800">
          <div className="flex flex-col items-center justify-center text-center">
            {/* Florida 24 Icon */}
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white/10 shadow-[0_14px_35px_rgba(0,0,0,0.35)] flex items-center justify-center mb-5 transition-all duration-300 hover:scale-105 p-2">
              <img src="/icon.png" alt="Florida 24" className="w-full h-full object-contain" />
            </div>

            {/* Florida 24 Brand Logo */}
            <img src="/images/footer-logo.svg" alt="Florida 24" className="h-9 sm:h-11 w-auto object-contain" />
            <p className="text-white/70 text-[11px] font-medium tracking-widest uppercase mt-3">
              Florida 24 News Network
            </p>
          </div>
        </div>

        {/* Right Column: Clean White Form */}
        <div className="p-8 sm:p-10 lg:p-12 flex flex-col justify-between bg-white">
          <div>
            {/* Header */}
            <div className="text-center mb-6">
              <h1 className="text-xl sm:text-2xl font-black text-gray-950 uppercase tracking-wider">
                SIGN IN
              </h1>
              <p className="text-gray-400 text-xs mt-1.5">
                Sign in to your Florida 24 account to access breaking news, analysis, and newsletters
              </p>
            </div>

            {/* Alerts */}
            {error && (
              <div className="mb-4 bg-red-50 text-red-600 p-2.5 rounded text-xs border border-red-200 font-medium">
                {error}
              </div>
            )}

            {success && (
              <div className="mb-4 bg-green-50 text-green-600 p-2.5 rounded text-xs border border-green-200 font-medium">
                Login successful! Redirecting...
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email / Username Field */}
              <div>
                <input
                  type="text"
                  name="user_identifier"
                  id="user_identifier"
                  placeholder="Email or username"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full border-b border-gray-300 py-2 text-[13px] text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#ce1126] transition-colors bg-transparent selection:bg-gray-200 selection:text-gray-900"
                  required
                  autoComplete="one-time-code"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  data-lpignore="true"
                  data-form-type="other"
                  data-1p-ignore="true"
                  data-bwignore="true"
                  data-private="true"
                />
              </div>

              {/* Password Field */}
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full border-b border-gray-300 py-2 text-[13px] text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#ce1126] transition-colors pr-8 bg-transparent selection:bg-gray-200 selection:text-gray-900"
                  required
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-0 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none p-1"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <Eye size={16} strokeWidth={1.7} /> : <EyeOff size={16} strokeWidth={1.7} />}
                </button>
              </div>

              {/* Terms / Remember Me Checkbox */}
              <div className="flex items-center pt-1">
                <input
                  type="checkbox"
                  id="rememberMe"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                  className="w-4 h-4 text-[#ce1126] border-gray-300 rounded focus:ring-[#ce1126] accent-[#ce1126] cursor-pointer"
                />
                <label htmlFor="rememberMe" className="ml-2 text-xs text-gray-600 cursor-pointer select-none">
                  I agree all statements in{" "}
                  <a href="#" className="text-[#ce1126] hover:underline font-medium">
                    terms of service
                  </a>
                </label>
              </div>

              {/* Sign In Primary Action Button */}
              <button
                type="submit"
                className="w-full bg-[#ce1126] hover:bg-[#b00d1f] text-white font-bold py-3 text-xs tracking-wider uppercase rounded-sm shadow-md transition-all duration-200 mt-2 active:scale-[0.99]"
              >
                SIGN IN
              </button>
            </form>

            {/* Divider */}
            <div className="relative flex items-center my-4">
              <div className="flex-grow border-t border-gray-200"></div>
              <span className="flex-shrink-0 mx-3 text-gray-400 text-xs">or</span>
              <div className="flex-grow border-t border-gray-200"></div>
            </div>

            {/* Google Sign In Button */}
            <button
              type="button"
              onClick={() => {
                window.location.href = "/api/auth/google";
              }}
              className="w-full border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold py-2.5 px-4 text-xs rounded-sm transition-colors flex items-center justify-center gap-2.5 shadow-sm active:scale-[0.99] cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-4 h-4 flex-shrink-0">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                <path fill="none" d="M0 0h48v48H0z" />
              </svg>
              Log in with Google
            </button>

            {/* Create Account Link under Google button */}
            <div className="text-center mt-3.5 text-xs text-gray-600">
              Don&apos;t have an account?{" "}
              <a href="/registration" className="text-[#ce1126] font-bold hover:underline">
                Create an account
              </a>
            </div>
          </div>

          {/* Bottom Card Footer */}
          <div className="flex items-center justify-between text-[11px] text-gray-400 mt-6 pt-4 border-t border-gray-100">
            <a href="#" className="hover:text-gray-700 transition-colors">
              Reset password
            </a>
            <a href="#" className="hover:text-gray-700 transition-colors">
              Help & Support
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
