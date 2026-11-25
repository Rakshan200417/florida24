"use client";

import React, { useState } from "react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";

interface NewsletterItem {
  id: string;
  name: string;
  description: string;
}

interface NewsletterGroup {
  category: string;
  items: NewsletterItem[];
}

const NEWSLETTER_GROUPS: NewsletterGroup[] = [
  {
    category: "International",
    items: [
      {
        id: "canada-playbook",
        name: "Canada Playbook",
        description: "A daily look inside Canadian politics and power.",
      },
      {
        id: "canberra-playbook",
        name: "Canberra Playbook",
        description: "Your essential guide to what's driving the day in Canberra.",
      },
      {
        id: "florida-24-forecast",
        name: "FLORIDA 24 Forecast",
        description: "Global power is in flux. Your daily guide to what comes next.",
      },
      {
        id: "florida-24-magazine",
        name: "FLORIDA 24 Magazine",
        description: "Power. Politics. Policy. Every week, in depth.",
      },
    ],
  },
  {
    category: "Policy Newsletters",
    items: [
      {
        id: "decoded-florida-24",
        name: "Decoded by FLORIDA 24",
        description:
          "The must-read briefing on the people, power moves, policy battles and market shifts defining what's next in global technology.",
      },
      {
        id: "decoded-code-counsel",
        name: "Decoded by FLORIDA 24: Code & Counsel",
        description:
          "The must-read briefing on the emerging legal and regulatory fights reshaping the technology industry and therefore the world.",
      },
      {
        id: "global-security",
        name: "Global Security",
        description:
          "This FLORIDA 24 Pro newsletter preview explores the people, policies and power shifts shaping today's international security landscape.",
      },
      {
        id: "morning-money",
        name: "Morning Money",
        description:
          "Delivered daily by 8 a.m., Morning Money examines the latest news in finance, politics and policy — and on Fridays, Morning Money: Capital Risk highlights the downstream effects on markets.",
      },
      {
        id: "national-security-daily",
        name: "National Security Daily",
        description:
          "From the SitRoom to the E-Ring, the inside scoop on defense, national security and foreign policy.",
      },
      {
        id: "pro-space-preview",
        name: "FLORIDA 24 Pro Space Preview",
        description:
          "This weekly newsletter preview will explore the people, policy fights and political battles behind America's new space age.",
      },
    ],
  },
  {
    category: "Politics",
    items: [
      {
        id: "florida-playbook",
        name: "Florida Playbook",
        description:
          "Must-read briefing on what's shaping the political agenda across the Sunshine State.",
      },
      {
        id: "huddle",
        name: "Huddle",
        description:
          "A play-by-play preview of the day's congressional agenda and political buzz.",
      },
      {
        id: "inside-congress",
        name: "Inside Congress",
        description:
          "Deep-dive intelligence on committee hearings, floor votes, and behind-the-scenes negotiations.",
      },
      {
        id: "playbook",
        name: "Playbook",
        description:
          "The unofficial guide to official Washington and the political world.",
      },
    ],
  },
];

export default function MemberRegistrationForm() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    zipCode: "",
    ageVerified: false,
    email: "",
    password: "",
    verifyPassword: "",
  });

  const [selectedNewsletters, setSelectedNewsletters] = useState<string[]>([
    "florida-24-forecast",
    "florida-playbook",
  ]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const toggleNewsletter = (id: string) => {
    setSelectedNewsletters((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      setError("Please enter your first and last name.");
      return;
    }

    if (!formData.zipCode.trim()) {
      setError("Please enter your zip code.");
      return;
    }

    if (!formData.ageVerified) {
      setError("You must certify that you are 18 or over to register.");
      return;
    }

    if (!formData.email.trim() || !formData.password) {
      setError("Please enter an email and password.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (formData.password !== formData.verifyPassword) {
      setError("Passwords do not match. Please verify your password.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          zipCode: formData.zipCode.trim(),
          ageVerified: formData.ageVerified,
          email: formData.email.trim(),
          password: formData.password,
          newsletters: selectedNewsletters,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Registration failed. Please try again.");
        setLoading(false);
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        window.location.href = "/";
      }, 1200);
    } catch (err) {
      setError("Network or server error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#111111] font-sans flex flex-col justify-between">
      <Header hideNav={true} />

      <main className="flex-1 w-full max-w-[1080px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Page Heading & Intro matching Politico Member Registration */}
        <div className="mb-8">
          <h1 className="text-[28px] sm:text-[34px] font-black uppercase tracking-tight text-[#111111] font-din mb-1.5">
            MEMBER REGISTRATION
          </h1>
          <p className="text-[14px] sm:text-[15px] text-gray-700 font-sans leading-normal">
            Subscribe now to get more of FLORIDA 24&apos;s politics and policy coverage, delivered to your inbox.
          </p>
          <p className="text-[14px] text-gray-700 mt-1 font-sans">
            Click here to{" "}
            <a href="/login" className="text-[#005580] hover:underline font-semibold">
              sign in
            </a>
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-[#ce1126] text-[#ce1126] text-xs font-semibold">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 bg-green-50 border-l-4 border-green-600 text-green-800 text-xs font-semibold">
            Account created successfully! Redirecting you to Florida 24...
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* ── 1. GENERAL INFORMATION ── */}
          <section>
            <h2 className="text-[17px] font-bold text-[#111111] pb-2 border-b border-gray-300 font-sans">
              General Information
            </h2>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-gray-800 mb-1.5 font-sans">
                  First Name <span className="text-[#ce1126] font-semibold text-[10px]">(REQUIRED)</span>
                </label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  placeholder="Enter First Name"
                  required
                  className="w-full border border-gray-300 rounded-none px-3.5 py-2 text-sm text-[#111111] focus:outline-none focus:border-[#005580] transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-800 mb-1.5 font-sans">
                  Last Name <span className="text-[#ce1126] font-semibold text-[10px]">(REQUIRED)</span>
                </label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  placeholder="Enter Last Name"
                  required
                  className="w-full border border-gray-300 rounded-none px-3.5 py-2 text-sm text-[#111111] focus:outline-none focus:border-[#005580] transition-colors"
                />
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-gray-800 mb-1.5 font-sans">
                  Zip Code <span className="text-[#ce1126] font-semibold text-[10px]">(REQUIRED)</span>
                </label>
                <input
                  type="text"
                  name="zipCode"
                  value={formData.zipCode}
                  onChange={handleInputChange}
                  placeholder="Enter Zip Code"
                  required
                  className="w-full border border-gray-300 rounded-none px-3.5 py-2 text-sm text-[#111111] focus:outline-none focus:border-[#005580] transition-colors"
                />
              </div>
            </div>

            <div className="mt-5">
              <label className="block text-xs font-bold text-gray-800 mb-2 font-sans">
                Age <span className="text-[#ce1126] font-semibold text-[10px]">(REQUIRED)</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  name="ageVerified"
                  checked={formData.ageVerified}
                  onChange={handleInputChange}
                  required
                  className="w-4 h-4 border-gray-300 rounded-none text-[#005580] focus:ring-0 cursor-pointer"
                />
                <span className="text-xs text-gray-700 font-sans">
                  I certify that I am 18 or over
                </span>
              </label>
            </div>
          </section>

          {/* ── 2. LOGIN INFORMATION ── */}
          <section>
            <h2 className="text-[17px] font-bold text-[#111111] pb-2 border-b border-gray-300 font-sans">
              Login Information
            </h2>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-bold text-gray-800 mb-1.5 font-sans">
                  Email Address <span className="text-[#ce1126] font-semibold text-[10px]">(REQUIRED)</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Enter Email Address"
                  required
                  className="w-full border border-gray-300 rounded-none px-3.5 py-2 text-sm text-[#111111] focus:outline-none focus:border-[#005580] transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-800 mb-1.5 font-sans">
                  Password <span className="text-[#ce1126] font-semibold text-[10px]">(REQUIRED)</span>
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Enter Password"
                  required
                  className="w-full border border-gray-300 rounded-none px-3.5 py-2 text-sm text-[#111111] focus:outline-none focus:border-[#005580] transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-800 mb-1.5 font-sans">
                  Verify Password <span className="text-[#ce1126] font-semibold text-[10px]">(REQUIRED)</span>
                </label>
                <input
                  type="password"
                  name="verifyPassword"
                  value={formData.verifyPassword}
                  onChange={handleInputChange}
                  placeholder="Verify Password"
                  required
                  className="w-full border border-gray-300 rounded-none px-3.5 py-2 text-sm text-[#111111] focus:outline-none focus:border-[#005580] transition-colors"
                />
              </div>
            </div>
          </section>

          {/* ── 3. FLORIDA 24 NEWSLETTERS ── */}
          <section className="pt-2">
            <div>
              <h2 className="text-[20px] font-bold text-[#111111] font-sans">
                FLORIDA 24 Newsletters
              </h2>
              <p className="text-[13px] italic text-gray-600 mt-0.5 mb-6 font-serif">
                Select which Newsletters you would like to receive.
              </p>
            </div>

            <div className="space-y-8">
              {NEWSLETTER_GROUPS.map((group) => (
                <div key={group.category} className="space-y-3">
                  <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider pb-1.5 border-b border-gray-200">
                    {group.category}
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4 pt-1">
                    {group.items.map((item) => {
                      const isChecked = selectedNewsletters.includes(item.id);
                      return (
                        <label
                          key={item.id}
                          className="flex items-start gap-2.5 cursor-pointer group"
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleNewsletter(item.id)}
                            className="mt-1 w-4 h-4 border-gray-300 rounded-none text-[#005580] focus:ring-0 cursor-pointer"
                          />
                          <div className="flex-1 select-none">
                            <span className="block text-xs font-bold text-gray-900 group-hover:text-[#005580] transition-colors">
                              {item.name}
                            </span>
                            <span className="block text-[11.5px] leading-[1.35] text-gray-600 mt-0.5 font-sans">
                              {item.description}
                            </span>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ── ACTION BUTTONS ── */}
          <div className="pt-4 border-t border-gray-300 flex items-center gap-4">
            <button
              type="submit"
              disabled={loading}
              className="bg-[#005580] hover:bg-[#004060] text-white font-bold text-xs uppercase tracking-widest px-8 py-3 rounded-none transition-colors disabled:opacity-50"
            >
              {loading ? "REGISTERING..." : "REGISTER"}
            </button>
            <span className="text-xs text-gray-500 font-sans">
              or{" "}
              <a href="/" className="text-[#005580] hover:underline font-semibold">
                Cancel
              </a>
            </span>
          </div>

          <p className="text-[11px] text-gray-500 leading-relaxed font-sans pt-1">
            By registering you acknowledge and agree to Florida 24&apos;s{" "}
            <a href="/terms" className="underline text-gray-700">
              Terms of Service
            </a>{" "}
            and{" "}
            <a href="/privacy" className="underline text-gray-700">
              Privacy Policy
            </a>
            .
          </p>
        </form>
      </main>

      <Footer />
    </div>
  );
}
