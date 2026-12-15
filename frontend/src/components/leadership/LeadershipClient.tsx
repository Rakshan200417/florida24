"use client";

import React, { useEffect, useState } from "react";
import { ChevronUp, ChevronDown, X } from "lucide-react";
import type { TeamMember } from "@/lib/teamService";

export default function LeadershipClient({ members }: { members: TeamMember[] }) {
  const [execOpen, setExecOpen] = useState(true);
  const [contribOpen, setContribOpen] = useState(true);
  const [activeMember, setActiveMember] = useState<TeamMember | null>(null);

  const executives = members.filter((m) => m.section === "executive");
  const contributors = members.filter((m) => m.section === "contributor");

  // Close Lightbox on Escape key & lock background scroll while open
  useEffect(() => {
    if (!activeMember) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveMember(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeMember]);

  const renderMemberCard = (person: TeamMember) => (
    <button
      key={person.id}
      type="button"
      onClick={() => setActiveMember(person)}
      className="group text-left w-full focus:outline-none cursor-pointer"
    >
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
          className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-300"
        />
      </div>
      <h3 className="font-din text-[17px] font-bold text-[#111111] group-hover:text-[#ce1126] transition-colors leading-snug">
        {person.name}
      </h3>
      <p className="text-[13px] text-gray-500 font-sans mt-1 leading-snug">
        {person.role_title}
      </p>
      {person.bio && person.bio.trim() && (
        <p className="text-[12px] text-gray-600 font-georgia-regular mt-1.5 leading-snug line-clamp-2">
          {person.bio}
        </p>
      )}
    </button>
  );

  return (
    <main className="w-full max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
      {/* Compact Header (Intro paragraph & insight stats removed as requested) */}
      <section className="max-w-[760px] mb-10">
        <span className="inline-block px-3 py-1 bg-gray-100 border border-gray-200 text-[10px] font-bold uppercase tracking-[0.16em] text-gray-600 mb-4 font-din">
          OUR LEADERSHIP
        </span>

        <h1 className="font-din text-[36px] sm:text-[44px] lg:text-[50px] font-bold leading-[1.05] tracking-tight text-[#111111]">
          The Team Behind
          <span className="block text-gray-500">Our Vision</span>
        </h1>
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
          executives.length === 0 ? (
            <p className="text-sm text-gray-400 py-8 border border-dashed border-gray-200 text-center">
              No executive leadership members added yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-9">
              {executives.map(renderMemberCard)}
            </div>
          )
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
          contributors.length === 0 ? (
            <p className="text-sm text-gray-400 py-8 border border-dashed border-gray-200 text-center">
              No contributors added yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-9">
              {contributors.map(renderMemberCard)}
            </div>
          )
        )}
      </section>

      {/* Team Member Profile Lightbox Modal */}
      {activeMember && (
        <div
          className="fixed inset-0 z-[120] bg-black/70 backdrop-blur-[2px] flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={() => setActiveMember(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activeMember.name}
        >
          <div
            className="bg-white w-full max-w-[680px] shadow-2xl overflow-hidden relative border border-gray-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setActiveMember(null)}
              aria-label="Close profile lightbox"
              className="absolute top-3.5 right-3.5 z-10 w-8 h-8 bg-white/90 hover:bg-[#ce1126] text-gray-700 hover:text-white border border-gray-200 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-12">
              {/* Member Photo */}
              <div className="sm:col-span-5 bg-[#e8e8e8] aspect-[4/3] sm:aspect-auto sm:min-h-[280px] overflow-hidden">
                <img
                  src={
                    activeMember.image_url ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(activeMember.name)}&background=111111&color=fff&size=600`
                  }
                  alt={activeMember.name}
                  className="w-full h-full object-cover object-top"
                />
              </div>

              {/* Member Details: Name, Position, Description */}
              <div className="sm:col-span-7 p-6 sm:p-7 flex flex-col justify-center">
                <span className="inline-block w-fit text-[9.5px] font-black uppercase tracking-[0.16em] text-[#ce1126] font-din mb-2">
                  {activeMember.section === "executive" ? "Executive Leadership" : "Our Contributors"}
                </span>
                <h3 className="font-din text-[24px] sm:text-[26px] font-bold text-[#111111] leading-tight">
                  {activeMember.name}
                </h3>
                <p className="text-[13px] font-semibold text-gray-500 mt-1 pb-4 border-b border-gray-200 font-sans">
                  {activeMember.role_title}
                </p>
                <div className="mt-4 text-[14px] leading-[1.65] text-[#2c2c2c] font-georgia-regular max-h-[220px] overflow-y-auto pr-1">
                  {activeMember.bio && activeMember.bio.trim() ? (
                    <p className="whitespace-pre-line">{activeMember.bio}</p>
                  ) : (
                    <p className="text-gray-400 italic font-sans text-xs">
                      {activeMember.name} serves as {activeMember.role_title} at Florida 24 News Network LLC.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
