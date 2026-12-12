"use client";

import React, { useState } from "react";
import { Users, Globe, Award, ChevronUp, ChevronDown } from "lucide-react";
import type { TeamMember } from "@/lib/teamService";

export default function LeadershipClient({ members }: { members: TeamMember[] }) {
  const [execOpen, setExecOpen] = useState(true);
  const [contribOpen, setContribOpen] = useState(true);

  const executives = members.filter((m) => m.section === "executive");
  const contributors = members.filter((m) => m.section === "contributor");
  const totalCount = Math.max(members.length, 14);

  return (
    <main className="w-full max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      {/* Hero Header (Matching Reference Images 3-5) */}
      <section className="max-w-[760px] mb-12">
        <span className="inline-block px-3 py-1 bg-gray-100 border border-gray-200 text-[10px] font-bold uppercase tracking-[0.16em] text-gray-600 mb-5 font-din">
          OUR LEADERSHIP
        </span>

        <h1 className="font-din text-[38px] sm:text-[48px] lg:text-[54px] font-bold leading-[1.05] tracking-tight text-[#111111]">
          The Team Behind
          <span className="block text-gray-500">Our Vision</span>
        </h1>

        <div className="w-10 h-[2px] bg-[#111111] my-6" />

        <p className="font-georgia-regular text-[15px] sm:text-[16px] leading-[1.7] text-gray-600">
          Our leadership team brings together experienced journalists, editors, and industry leaders dedicated to independent reporting and authoritative analysis. With expertise spanning investigative journalism, financial intelligence, and global policy, our leaders guide Florida 24 News Network&apos;s mission and uphold the highest editorial standards.
        </p>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-4 sm:gap-8 mt-9 max-w-[540px]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-700 shrink-0">
              <Users size={18} />
            </div>
            <div>
              <div className="text-lg sm:text-xl font-black text-[#111111] font-din leading-none">
                {totalCount}+
              </div>
              <div className="text-[11px] text-gray-500 mt-1">Team Members</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-700 shrink-0">
              <Globe size={18} />
            </div>
            <div>
              <div className="text-lg sm:text-xl font-black text-[#111111] font-din leading-none">
                6+
              </div>
              <div className="text-[11px] text-gray-500 mt-1">Countries</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-700 shrink-0">
              <Award size={18} />
            </div>
            <div>
              <div className="text-lg sm:text-xl font-black text-[#111111] font-din leading-none">
                10+
              </div>
              <div className="text-[11px] text-gray-500 mt-1">Years Combined</div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 1: Executive Leadership */}
      <section className="mb-14">
        <div className="flex items-center justify-between border-b border-gray-200 pb-3 mb-7">
          <div className="flex items-center gap-3">
            <h2 className="font-din text-[26px] sm:text-[30px] font-bold text-[#111111] tracking-tight leading-none">
              Executive Leadership
            </h2>
            <button
              type="button"
              onClick={() => setExecOpen((prev) => !prev)}
              aria-label="Toggle Executive Leadership"
              className="w-6 h-6 bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center transition-colors"
            >
              {execOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>
          </div>
        </div>

        {execOpen && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-9">
            {executives.map((person) => (
              <div key={person.id} className="group">
                <div className="aspect-[4/3] w-full bg-[#e8e8e8] overflow-hidden mb-3">
                  <img
                    src={
                      person.image_url ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(person.name)}&background=111111&color=fff&size=600`
                    }
                    alt={person.name}
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (!img.dataset.fallback) {
                        img.dataset.fallback = "1";
                        img.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(person.name)}&background=111111&color=fff&size=600`;
                      }
                    }}
                    className="w-full h-full object-cover object-[50%_20%] group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <h3 className="font-din text-[17px] font-bold text-[#111111] group-hover:text-[#ce1126] transition-colors leading-snug">
                  {person.name}
                </h3>
                <p className="text-[13px] text-gray-500 font-sans mt-1 leading-snug">
                  {person.role_title}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Section 2: Our Contributors */}
      <section className="pt-4">
        <div className="flex items-center justify-between border-b border-gray-200 pb-3 mb-7">
          <div className="flex items-center gap-3">
            <h2 className="font-din text-[26px] sm:text-[30px] font-bold text-[#111111] tracking-tight leading-none">
              Our Contributors
            </h2>
            <button
              type="button"
              onClick={() => setContribOpen((prev) => !prev)}
              aria-label="Toggle Our Contributors"
              className="w-6 h-6 bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center transition-colors"
            >
              {contribOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>
          </div>
        </div>

        {contribOpen && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-9">
            {contributors.map((person) => (
              <div key={person.id} className="group">
                <div className="aspect-[4/3] w-full bg-[#e8e8e8] overflow-hidden mb-3">
                  <img
                    src={
                      person.image_url ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(person.name)}&background=111111&color=fff&size=600`
                    }
                    alt={person.name}
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (!img.dataset.fallback) {
                        img.dataset.fallback = "1";
                        img.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(person.name)}&background=111111&color=fff&size=600`;
                      }
                    }}
                    className="w-full h-full object-cover object-[50%_20%] group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <h3 className="font-din text-[17px] font-bold text-[#111111] group-hover:text-[#ce1126] transition-colors leading-snug">
                  {person.name}
                </h3>
                <p className="text-[13px] text-gray-500 font-sans mt-1 leading-snug">
                  {person.role_title}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
