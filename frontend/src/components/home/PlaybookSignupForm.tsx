"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

export default function PlaybookSignupForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    router.push(`/newsletters?email=${encodeURIComponent(trimmedEmail)}`);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-[9px] font-bold uppercase tracking-widest text-[#111111] mb-1 font-sans">
          EMAIL
        </label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your Email"
          className="w-full border-b border-gray-300 pb-2 text-[14px] text-[#111111] placeholder-gray-500 focus:outline-none focus:border-[#d32f2f]"
        />
      </div>

      {error && (
        <p className="text-[11px] font-semibold text-[#ce1126]">
          {error}
        </p>
      )}

      <button
        type="submit"
        className="bg-[#555555] hover:bg-[#333333] text-white text-[11px] font-bold uppercase tracking-widest py-3 px-6 rounded-full transition-colors mt-2 cursor-pointer"
      >
        SIGN UP
      </button>
    </form>
  );
}
