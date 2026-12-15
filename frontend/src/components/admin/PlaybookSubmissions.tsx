"use client";

import React, { useState, useEffect } from "react";
import { Eye, Trash2, X, Mail, Building2, Briefcase } from "lucide-react";

interface PlaybookSignup {
  id: number;
  created_at: string;
  email: string;
  employer: string;
  job_title: string;
  status: string;
}

export default function PlaybookSubmissions() {
  const [signups, setSignups] = useState<PlaybookSignup[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [viewItem, setViewItem] = useState<PlaybookSignup | null>(null);

  useEffect(() => {
    fetch(`/api/playbook?_t=${Date.now()}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.signups)) {
          setSignups(data.signups);
        }
        setIsLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch playbook signups:", err);
        setIsLoading(false);
      });
  }, []);

  const handleStatusChange = async (id: number, newStatus: string) => {
    try {
      await fetch("/api/playbook", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      });
      setSignups((prev) => prev.map((s) => (s.id === id ? { ...s, status: newStatus } : s)));
      if (viewItem && viewItem.id === id) {
        setViewItem({ ...viewItem, status: newStatus });
      }
    } catch (err) {
      console.error("Failed to update Playbook signup status:", err);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this Playbook signup?")) return;
    try {
      const res = await fetch(`/api/playbook?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        setSignups((prev) => prev.filter((s) => s.id !== id));
        if (viewItem && viewItem.id === id) setViewItem(null);
      }
    } catch (err) {
      console.error("Failed to delete Playbook signup:", err);
    }
  };

  const filteredSignups = signups.filter((s) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      (s.email || "").toLowerCase().includes(q) ||
      (s.employer || "").toLowerCase().includes(q) ||
      (s.job_title || "").toLowerCase().includes(q);
    const matchesStatus = statusFilter === "All Status" || (s.status || "New") === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr || "—";
    }
  };

  return (
    <div className="bg-white rounded-none border border-gray-100 shadow-sm overflow-hidden p-6 sm:p-8">
      {/* Header matching Contact Us Submissions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-gray-100">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-gray-950 tracking-tight font-din">
            Playbook Signups
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Manage Playbook newsletter form submissions collected from the homepage.
          </p>
        </div>
        <div className="text-[11px] font-bold text-gray-600 bg-gray-100 px-3.5 py-1.5 rounded border border-gray-200 w-fit">
          Total: {signups.length}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by email, employer, or job title..."
          className="flex-1 border border-gray-200 px-3.5 py-2 text-xs focus:outline-none focus:border-[#ce1126]"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-gray-200 px-3 py-2 text-xs bg-white focus:outline-none focus:border-[#ce1126]"
        >
          <option value="All Status">All Status</option>
          <option value="New">New</option>
          <option value="Reviewed">Reviewed</option>
          <option value="Archived">Archived</option>
        </select>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="py-16 text-center text-xs text-gray-400">Loading Playbook signups...</div>
      ) : filteredSignups.length === 0 ? (
        <div className="py-16 text-center text-sm text-gray-400 border border-dashed border-gray-200">
          No Playbook signups found.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="py-3 px-4 text-[9px] font-bold uppercase tracking-widest text-gray-400">
                  Date
                </th>
                <th className="py-3 px-4 text-[9px] font-bold uppercase tracking-widest text-gray-400">
                  Email
                </th>
                <th className="py-3 px-4 text-[9px] font-bold uppercase tracking-widest text-gray-400">
                  Employer
                </th>
                <th className="py-3 px-4 text-[9px] font-bold uppercase tracking-widest text-gray-400">
                  Job Title
                </th>
                <th className="py-3 px-4 text-[9px] font-bold uppercase tracking-widest text-gray-400">
                  Status
                </th>
                <th className="py-3 px-4 text-[9px] font-bold uppercase tracking-widest text-gray-400 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredSignups.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50/60 transition-colors">
                  <td className="py-3.5 px-4 text-xs text-gray-500 whitespace-nowrap">
                    {formatDate(item.created_at)}
                  </td>
                  <td className="py-3.5 px-4 text-xs font-semibold text-gray-900">
                    {item.email}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-gray-700">
                    {item.employer || "—"}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-gray-700">
                    {item.job_title || "—"}
                  </td>
                  <td className="py-3.5 px-4">
                    <select
                      value={item.status || "New"}
                      onChange={(e) => handleStatusChange(item.id, e.target.value)}
                      className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 border rounded-sm cursor-pointer focus:outline-none ${
                        item.status === "Reviewed"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : item.status === "Archived"
                            ? "bg-gray-100 text-gray-600 border-gray-200"
                            : "bg-red-50 text-[#ce1126] border-red-200"
                      }`}
                    >
                      <option value="New">New</option>
                      <option value="Reviewed">Reviewed</option>
                      <option value="Archived">Archived</option>
                    </select>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setViewItem(item)}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors cursor-pointer"
                        title="View Details"
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Detail View Modal */}
      {viewItem && (
        <div
          className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4"
          onClick={() => setViewItem(null)}
        >
          <div
            className="bg-white w-full max-w-[460px] shadow-2xl border border-gray-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h3 className="text-base font-bold text-[#ce1126] font-din uppercase tracking-wider">
                Playbook Signup Details
              </h3>
              <button
                type="button"
                onClick={() => setViewItem(null)}
                className="text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Mail size={16} className="text-gray-400 mt-0.5 shrink-0" />
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Email</div>
                  <div className="font-semibold text-gray-900">{viewItem.email}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Building2 size={16} className="text-gray-400 mt-0.5 shrink-0" />
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Employer</div>
                  <div className="text-gray-800">{viewItem.employer || "Not provided"}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Briefcase size={16} className="text-gray-400 mt-0.5 shrink-0" />
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Job Title</div>
                  <div className="text-gray-800">{viewItem.job_title || "Not provided"}</div>
                </div>
              </div>
              <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                <span>Submitted: {formatDate(viewItem.created_at)}</span>
                <span className="font-bold uppercase text-[#ce1126]">{viewItem.status || "New"}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
