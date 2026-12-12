"use client";

import React, { useState, useEffect } from "react";
import { Users, Plus, Trash2, Edit, X, Upload, Loader2, Cloud } from "lucide-react";

interface TeamMember {
  id: number;
  name: string;
  role_title: string;
  section: "executive" | "contributor";
  image_url: string;
  bio: string;
  display_order: number;
}

export default function ManageTeam() {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [filterSection, setFilterSection] = useState<"all" | "executive" | "contributor">("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);

  const [form, setForm] = useState({
    name: "",
    role_title: "",
    section: "executive" as "executive" | "contributor",
    bio: "",
    image_url: "",
    image_base64: "",
    display_order: 0,
  });

  const loadMembers = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/team?_t=${Date.now()}`);
      if (res.ok) {
        const data = await res.json();
        setMembers(Array.isArray(data.members) ? data.members : []);
      }
    } catch (e) {
      console.error("Failed to fetch team members:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMembers();
  }, []);

  const getSectionCount = (sec: "executive" | "contributor") =>
    members.filter((m) => m.section === sec).length;

  const openAddModal = () => {
    setEditingMember(null);
    const defaultSection: "executive" | "contributor" =
      filterSection === "contributor" ? "contributor" : "executive";
    setForm({
      name: "",
      role_title: "",
      section: defaultSection,
      bio: "",
      image_url: "",
      image_base64: "",
      display_order: getSectionCount(defaultSection) + 1,
    });
    setModalOpen(true);
  };

  const openEditModal = (m: TeamMember) => {
    setEditingMember(m);
    const sectionMembers = members
      .filter((x) => x.section === m.section)
      .sort((a, b) => (a.display_order - b.display_order) || (a.id - b.id));
    const currentPos = Math.max(1, sectionMembers.findIndex((x) => x.id === m.id) + 1);
    setForm({
      name: m.name,
      role_title: m.role_title,
      section: m.section,
      bio: m.bio || "",
      image_url: m.image_url || "",
      image_base64: "",
      display_order: currentPos,
    });
    setModalOpen(true);
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 6 * 1024 * 1024) {
      alert("Please select an image smaller than 6MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, image_base64: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.role_title.trim()) return;
    setSaving(true);
    try {
      const isEdit = Boolean(editingMember);
      const res = await fetch("/api/team", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isEdit ? { id: editingMember!.id, ...form } : form),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Failed to save team member");
        return;
      }
      setModalOpen(false);
      await loadMembers();
    } catch (err) {
      console.error("Failed to save team member:", err);
      alert("Network error while saving team member.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (m: TeamMember) => {
    if (!window.confirm(`Remove "${m.name}" from Leadership / Team?`)) return;
    try {
      const res = await fetch(`/api/team?id=${m.id}`, { method: "DELETE" });
      if (res.ok) {
        await loadMembers();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to remove team member");
      }
    } catch (err) {
      console.error("Delete team member error:", err);
    }
  };

  const filtered = members
    .filter((m) => filterSection === "all" || m.section === filterSection)
    .sort((a, b) => {
      if (filterSection === "all" && a.section !== b.section) {
        return a.section === "executive" ? -1 : 1;
      }
      return (a.display_order - b.display_order) || (a.id - b.id);
    });

  const maxPositionForFormSection = (() => {
    const countInSection = getSectionCount(form.section);
    if (editingMember && editingMember.section === form.section) {
      return Math.max(1, countInSection);
    }
    return countInSection + 1;
  })();

  return (
    <div className="bg-white rounded-none border border-gray-100 shadow-sm overflow-hidden p-6 sm:p-8">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6 border-b border-gray-100 pb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-gray-950 tracking-tight font-din">
            Leadership &amp; Team Management
          </h2>
          <p className="text-xs text-gray-500 mt-1 flex items-center gap-1.5">
            <Cloud size={13} className="text-[#c89126]" />
            Manage Executive Leadership &amp; Contributors. All portraits &amp; data sync automatically to MySQL &amp; Backblaze B2 (<code className="text-[11px]">team/</code>).
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={openAddModal}
            className="text-[11px] font-bold text-white bg-[#ce1126] hover:bg-[#b00d1f] px-4 py-2 rounded flex items-center gap-1.5 transition shadow-sm uppercase tracking-wider"
          >
            <Plus size={14} /> Add Team Member
          </button>
        </div>
      </div>

      {/* Section Filter Tabs */}
      <div className="flex flex-wrap gap-6 border-b border-gray-100 mb-6 px-2">
        {[
          { id: "all", label: `ALL MEMBERS (${members.length})` },
          { id: "executive", label: `EXECUTIVE LEADERSHIP (${members.filter((m) => m.section === "executive").length})` },
          { id: "contributor", label: `OUR CONTRIBUTORS (${members.filter((m) => m.section === "contributor").length})` },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setFilterSection(t.id as any)}
            className={`pb-3 text-xs font-bold tracking-wider uppercase border-b-2 transition-colors ${
              filterSection === t.id
                ? "border-[#ce1126] text-[#ce1126]"
                : "border-transparent text-gray-400 hover:text-gray-700"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center text-gray-400">
          <Loader2 size={28} className="animate-spin text-[#ce1126] mb-3" />
          <span className="text-xs font-bold uppercase tracking-wider">Loading team members...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center text-gray-400 text-sm border border-dashed border-gray-200">
          <Users size={28} className="mx-auto mb-2 text-gray-300" />
          No team members found in this section.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.map((member) => (
            <div
              key={member.id}
              className="border border-gray-200 bg-white flex flex-col overflow-hidden group hover:shadow-md transition-shadow"
            >
              <div className="aspect-[4/3] bg-gray-100 overflow-hidden relative">
                <img
                  src={
                    member.image_url ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&background=111111&color=fff&size=600`
                  }
                  alt={member.name}
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (!img.dataset.fallback) {
                      img.dataset.fallback = "1";
                      img.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&background=111111&color=fff&size=600`;
                    }
                  }}
                  className="w-full h-full object-cover object-[50%_20%]"
                />
                <span
                  className={`absolute top-2.5 left-2.5 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 ${
                    member.section === "executive"
                      ? "bg-[#111111] text-[#fccc0d]"
                      : "bg-[#ce1126] text-white"
                  }`}
                >
                  {member.section === "executive" ? "Executive" : "Contributor"}
                </span>
                <span className="absolute top-2.5 right-2.5 text-[9px] font-black bg-black/75 text-white px-2 py-0.5 tracking-wider">
                  #{member.display_order || 1}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="font-din font-bold text-[15px] text-gray-900 leading-snug">
                    {member.name}
                  </h4>
                  <p className="text-xs text-gray-500 mt-0.5">{member.role_title}</p>
                </div>
                <div className="flex items-center justify-end gap-2 pt-3 mt-3 border-t border-gray-100">
                  <button
                    onClick={() => openEditModal(member)}
                    className="text-[10px] font-bold uppercase tracking-wider text-gray-600 hover:text-gray-900 px-2.5 py-1 border border-gray-200 hover:bg-gray-50 flex items-center gap-1"
                  >
                    <Edit size={12} /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(member)}
                    className="text-[10px] font-bold uppercase tracking-wider text-red-600 hover:text-white border border-red-200 hover:bg-red-600 hover:border-red-600 px-2.5 py-1 flex items-center gap-1 transition-colors"
                  >
                    <Trash2 size={12} /> Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white shadow-2xl w-full max-w-[460px] overflow-hidden my-auto">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h3 className="text-lg font-bold text-[#ce1126] font-din flex items-center gap-2">
                <Users size={18} />
                {editingMember ? "Edit Team Member" : "Add Team Member"}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Portrait Upload */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-1.5">
                  Portrait Photo (Saved to Backblaze B2)
                </label>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-20 bg-gray-100 border border-gray-200 overflow-hidden shrink-0">
                    {form.image_base64 || form.image_url ? (
                      <img
                        src={form.image_base64 || form.image_url}
                        alt="Preview"
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-300 text-[10px]">
                        No Photo
                      </div>
                    )}
                  </div>
                  <div className="flex-1 space-y-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold cursor-pointer transition">
                      <Upload size={13} /> Upload Image
                      <input type="file" accept="image/*" onChange={handleImageFileChange} className="hidden" />
                    </label>
                    <input
                      type="url"
                      value={form.image_url}
                      onChange={(e) => setForm({ ...form, image_url: e.target.value, image_base64: "" })}
                      placeholder="Or paste image URL..."
                      className="w-full border border-gray-200 px-3 py-1.5 text-xs focus:outline-none focus:border-[#ce1126]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Danielle Williams"
                  className="w-full border border-gray-200 px-3.5 py-2 text-sm focus:outline-none focus:border-[#ce1126]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-1">
                    Role / Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.role_title}
                    onChange={(e) => setForm({ ...form, role_title: e.target.value })}
                    placeholder="e.g. Editor In Chief"
                    className="w-full border border-gray-200 px-3.5 py-2 text-sm focus:outline-none focus:border-[#ce1126]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-1">
                    Section *
                  </label>
                  <select
                    value={form.section}
                    onChange={(e) => {
                      const nextSec = e.target.value as "executive" | "contributor";
                      const nextMax =
                        editingMember && editingMember.section === nextSec
                          ? Math.max(1, getSectionCount(nextSec))
                          : getSectionCount(nextSec) + 1;
                      setForm({ ...form, section: nextSec, display_order: nextMax });
                    }}
                    className="w-full border border-gray-200 px-3 py-2 text-sm bg-white focus:outline-none focus:border-[#ce1126]"
                  >
                    <option value="executive">Executive Leadership</option>
                    <option value="contributor">Our Contributors</option>
                  </select>
                </div>
              </div>

              {/* Priority / Position Selector */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-1">
                  Priority Position
                </label>
                <select
                  value={Math.min(Math.max(1, form.display_order || 1), maxPositionForFormSection)}
                  onChange={(e) => setForm({ ...form, display_order: Number(e.target.value) })}
                  className="w-full border border-gray-200 px-3 py-2 text-sm bg-white focus:outline-none focus:border-[#ce1126]"
                >
                  {Array.from({ length: maxPositionForFormSection }, (_, i) => i + 1).map((pos) => (
                    <option key={pos} value={pos}>
                      {pos === 1
                        ? `Position #1 (Top Priority)`
                        : pos === maxPositionForFormSection
                          ? `Position #${pos} (End of Section)`
                          : `Position #${pos}`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-1">
                  Short Bio (Optional)
                </label>
                <textarea
                  rows={2}
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  placeholder="Brief editorial background..."
                  className="w-full border border-gray-200 px-3.5 py-2 text-xs focus:outline-none focus:border-[#ce1126]"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2.5 bg-[#ce1126] hover:bg-[#a00d1d] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {saving && <Loader2 size={14} className="animate-spin" />}
                  {editingMember ? "Save Changes" : "Add Member"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
