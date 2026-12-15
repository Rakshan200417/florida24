"use client";

import React, { useState } from "react";

export default function PlaybookSignupForm() {
  const [email, setEmail] = useState("");
  const [employer, setEmployer] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!email.trim()) {
      setFeedback({ type: "error", text: "Please enter your email address." });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/playbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          employer: employer.trim(),
          job_title: jobTitle.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "Could not complete signup." });
        return;
      }
      setFeedback({ type: "success", text: "Thank you for signing up for Playbook!" });
      setEmail("");
      setEmployer("");
      setJobTitle("");
    } catch {
      setFeedback({ type: "error", text: "Network error. Please try again." });
    } finally {
      setSubmitting(false);
    }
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
      <div>
        <label className="block text-[9px] font-bold uppercase tracking-widest text-[#111111] mb-1 font-sans">
          EMPLOYER
        </label>
        <input
          type="text"
          value={employer}
          onChange={(e) => setEmployer(e.target.value)}
          placeholder="Employer"
          className="w-full border-b border-gray-300 pb-2 text-[14px] text-[#111111] placeholder-gray-500 focus:outline-none focus:border-[#d32f2f]"
        />
      </div>
      <div>
        <label className="block text-[9px] font-bold uppercase tracking-widest text-[#111111] mb-1 font-sans">
          JOB TITLE
        </label>
        <input
          type="text"
          value={jobTitle}
          onChange={(e) => setJobTitle(e.target.value)}
          placeholder="Job Title"
          className="w-full border-b border-gray-300 pb-2 text-[14px] text-[#111111] placeholder-gray-500 focus:outline-none focus:border-[#d32f2f]"
        />
      </div>

      {feedback && (
        <p
          className={`text-[11px] font-semibold ${
            feedback.type === "success" ? "text-emerald-700" : "text-[#ce1126]"
          }`}
        >
          {feedback.text}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="bg-[#555555] hover:bg-[#333333] disabled:opacity-50 text-white text-[11px] font-bold uppercase tracking-widest py-3 px-6 rounded-full transition-colors mt-2 cursor-pointer"
      >
        {submitting ? "SAVING..." : "SIGN UP"}
      </button>
    </form>
  );
}
