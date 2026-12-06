"use client";

import React, { useState, useEffect, useMemo } from "react";
import DashboardShell, { NavItem } from "@/components/dashboard/DashboardShell";
import {
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  Trash2,
  PlusCircle,
  Search,
  Plus,
  Loader2,
  Lock,
  AlertTriangle,
  Timer,
} from "lucide-react";
import WriterEditor, { ArticleData } from "@/components/writer/WriterEditor";
import WriterPostCard from "@/components/writer/WriterPostCard";
import DashboardSkeleton from "@/components/dashboard/DashboardSkeleton";

type TabType =
  "overview" | "published" | "drafts" | "pending" | "rejected" | "trash";

export default function WriterDashboard() {
  const [pageLoading, setPageLoading] = useState(true);
  // Navigation State
  const [activeTab, setActiveTabState] = useState<TabType>("published");

  useEffect(() => {
    const t = setTimeout(() => {
      setPageLoading(false);
    }, 400);
    return () => clearTimeout(t);
  }, []);
  
  const setActiveTab = (tab: TabType) => {
    setActiveTabState(tab);
    try {
      localStorage.setItem("writerActiveTab", tab);
    } catch (e) {}
  };

  useEffect(() => {
    const savedTab = localStorage.getItem("writerActiveTab") as TabType;
    if (savedTab) {
      setActiveTabState(savedTab);
    }
  }, []);

  const [searchQuery, setSearchQuery] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editingArticle, setEditingArticle] = useState<ArticleData | null>(
    null,
  );

  // User session
  const [user, setUser] = useState<{
    id?: number | string;
    name?: string;
    role: string;
    email: string;
    avatar_url?: string;
  } | null>(null);

  // Articles state
  const [articles, setArticles] = useState<ArticleData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Contributor quota & block state
  const [contributorStatus, setContributorStatus] = useState<{
    isContributor: boolean;
    isStaffWriter?: boolean;
    role: string;
    isHeld: boolean;
    isBlocked?: boolean;
    holdReason: string;
    weeklyQuota: number;
    submittedThisWeek: number;
    remainingThisWeek: number;
    quotaCompleted?: boolean;
    isSundayReminderWindow?: boolean;
    weekEnd: string;
    adminEmail?: string;
  } | null>(null);

  const [countdown, setCountdown] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  const loadContributorStatus = async (email: string) => {
    if (!email) return;
    try {
      const res = await fetch(`/api/contributor-status?email=${encodeURIComponent(email)}&_t=${Date.now()}`);
      if (res.ok) {
        const data = await res.json();
        setContributorStatus(data);

        // If Writer or Contributor has been suspended/blocked, force sign-out and show top suspended alert on /login
        if (data.isBlocked || data.isHeld) {
          localStorage.removeItem("user");
          fetch("/api/auth/logout", { method: "POST" }).finally(() => {
            window.location.href = "/login?suspended=1";
          });
        }
      }
    } catch (e) {
      console.warn("Could not fetch contributor status:", e);
    }
  };

  // Live 1-second countdown ticker for Contributors
  useEffect(() => {
    if (!contributorStatus?.isContributor || !contributorStatus.weekEnd) return;

    const updateTimer = () => {
      const target = new Date(contributorStatus.weekEnd).getTime();
      const diff = Math.max(0, target - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      setCountdown({ days, hours, minutes, seconds });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [contributorStatus?.isContributor, contributorStatus?.weekEnd]);

  // Load User Data
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        setUser(parsed);
      } catch (e) {
        console.error("Error parsing user:", e);
      }
    } else {
      const fallbackUser = {
        name: "Rakshan Writer",
        email: "writer@florida24.com",
        role: "writer",
      };
      setUser(fallbackUser);
    }
  }, []);

  // Fetch articles from DB (strictly for current writer)
  const loadArticles = async () => {
    setIsLoading(true);
    const email = user?.email;
    if (!email) {
      setArticles([]);
      setIsLoading(false);
      return;
    }

    try {
      const nameQuery = user?.name ? `&name=${encodeURIComponent(user.name)}` : "";
      const res = await fetch(
        `/api/articles?email=${encodeURIComponent(email)}${nameQuery}&_t=${Date.now()}`,
      );
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.articles)) {
          setArticles(data.articles);
          setIsLoading(false);
          return;
        }
      }
    } catch (err) {
      console.warn("Could not fetch articles from DB:", err);
    }

    // Fallback: check email-specific localStorage only if offline
    try {
      const cached = localStorage.getItem(`writer_articles_${email}`);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          setArticles(parsed);
          setIsLoading(false);
          return;
        }
      }
    } catch (e) {}

    // A writer who has not written articles should see 0 articles, not other writers' data
    setArticles([]);
    setIsLoading(false);
  };

  useEffect(() => {
    if (user) {
      loadArticles();
      loadContributorStatus(user.email);
    }

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "article_updated") {
        loadArticles();
        if (user?.email) loadContributorStatus(user.email);
      }
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [user?.email]);

  // Tab counts
  const publishedArticles = useMemo(
    () => articles.filter((a) => a.status === "published"),
    [articles],
  );
  const draftArticles = useMemo(
    () => articles.filter((a) => a.status === "draft"),
    [articles],
  );
  const pendingArticles = useMemo(
    () => articles.filter((a) => a.status === "pending"),
    [articles],
  );
  const rejectedArticles = useMemo(
    () => articles.filter((a) => a.status === "rejected"),
    [articles],
  );
  const trashArticles = useMemo(
    () => articles.filter((a) => a.status === "trash"),
    [articles],
  );

  // Filtered by current tab and search query
  const displayedArticles = useMemo(() => {
    let list: ArticleData[] = [];
    if (activeTab === "published") list = publishedArticles;
    else if (activeTab === "drafts") list = draftArticles;
    else if (activeTab === "pending") list = pendingArticles;
    else if (activeTab === "rejected") list = rejectedArticles;
    else if (activeTab === "trash") list = trashArticles;

    if (!searchQuery.trim()) return list;

    const q = searchQuery.toLowerCase().trim();
    return list.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        (a.deck && a.deck.toLowerCase().includes(q)) ||
        (a.category && a.category.toLowerCase().includes(q)) ||
        (a.tags && a.tags.some((t) => t.toLowerCase().includes(q))),
    );
  }, [
    activeTab,
    searchQuery,
    publishedArticles,
    draftArticles,
    pendingArticles,
    rejectedArticles,
    trashArticles,
  ]);

  // Sidebar Nav Items (Removed Categories and Write Story as requested!)
  const writerNavItems: NavItem[] = [
    {
      id: "published",
      label: "Published Articles",
      icon: CheckCircle2,
      badge: publishedArticles.length,
    },
    {
      id: "drafts",
      label: "Saved Drafts",
      icon: Clock,
      badge: draftArticles.length,
    },
    {
      id: "pending",
      label: "Pending Review",
      icon: FileText,
      badge: pendingArticles.length,
    },
    {
      id: "rejected",
      label: "Rejected",
      icon: XCircle,
      badge: rejectedArticles.length,
    },
    {
      id: "trash",
      label: "Trash",
      icon: Trash2,
      badge: trashArticles.length,
    },
  ];

  const isAccountHeld = Boolean(contributorStatus?.isBlocked || contributorStatus?.isHeld);
  const isWeeklyCapReached = Boolean(
    contributorStatus?.isContributor &&
      (contributorStatus.quotaCompleted || contributorStatus.submittedThisWeek >= contributorStatus.weeklyQuota)
  );

  // Handler: Start creating new post
  const handleCreateNewPost = () => {
    if (isAccountHeld) {
      alert(
        `You are suspended. If you want to submit or create articles, please contact the admin at ${contributorStatus?.adminEmail || "direct@florida24news.com"}.`
      );
      return;
    }
    if (isWeeklyCapReached) {
      alert(
        "You have completed 5/5 articles for this week! Your weekly counter will automatically reset after Monday 00:00 AM."
      );
      return;
    }
    setEditingArticle(null);
    setIsEditing(true);
  };

  // Handler: Edit existing article (from drafts, pending review, rejected, or published)
  const handleEditArticle = (article: ArticleData) => {
    setEditingArticle(article);
    setIsEditing(true);
  };

  // Handler: Delete article -> Move to Trash
  const handleDeleteArticle = async (article: ArticleData) => {
    const matchesArticle = (a: ArticleData) =>
      (article.id && a.id === article.id) ||
      (!article.id && a.title === article.title);

    // 1. Optimistic UI update: move to trash
    const updated = articles.map((a) =>
      matchesArticle(a) ? { ...a, status: "trash" as const } : a,
    );
    setArticles(updated);
    const emailKey = user?.email ? `writer_articles_${user.email}` : "writer_articles";
    try {
      localStorage.setItem(emailKey, JSON.stringify(updated));
      localStorage.setItem("article_updated", Date.now().toString());
    } catch (e) {}

    // 2. Persist to DB if persisted
    if (article.id) {
      try {
        await fetch(
          `/api/articles?id=${article.id}&action=trash`,
          {
            method: "DELETE",
          },
        );
      } catch (err) {
        console.error("Failed to move article to trash in DB:", err);
      }
    }
  };

  // Handler: Restore article from Trash back to Draft
  const handleRestoreArticle = async (article: ArticleData) => {
    const matchesArticle = (a: ArticleData) =>
      (article.id && a.id === article.id) ||
      (!article.id && a.title === article.title);

    // 1. Optimistic UI update: restore to draft
    const updated = articles.map((a) =>
      matchesArticle(a) ? { ...a, status: "draft" as const } : a,
    );
    setArticles(updated);
    const emailKey = user?.email ? `writer_articles_${user.email}` : "writer_articles";
    try {
      localStorage.setItem(emailKey, JSON.stringify(updated));
      localStorage.setItem("article_updated", Date.now().toString());
    } catch (e) {}

    // 2. Persist to DB
    if (article.id) {
      try {
        await fetch("/api/articles", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: article.id,
            status: "draft",
          }),
        });
      } catch (err) {
        console.error("Failed to restore article in DB:", err);
      }
    }

    // 3. Navigate directly to Saved Drafts tab so the writer sees it immediately
    setActiveTab("drafts");
  };

  // Handler: Delete permanently from Trash
  const handlePermanentDelete = async (article: ArticleData) => {
    if (
      !window.confirm(
        "Are you sure you want to permanently delete this article? This action cannot be undone.",
      )
    ) {
      return;
    }

    const matchesArticle = (a: ArticleData) =>
      (article.id && a.id === article.id) ||
      (!article.id && a.title === article.title);

    // 1. Optimistic UI update: remove from list
    const updated = articles.filter((a) => !matchesArticle(a));
    setArticles(updated);
    const emailKey = user?.email ? `writer_articles_${user.email}` : "writer_articles";
    try {
      localStorage.setItem(emailKey, JSON.stringify(updated));
      localStorage.setItem("article_updated", Date.now().toString());
    } catch (e) {}

    // 2. Persist to DB
    if (article.id) {
      try {
        await fetch(
          `/api/articles?id=${article.id}&action=permanent`,
          {
            method: "DELETE",
          },
        );
      } catch (err) {
        console.error("Failed to permanent delete from DB:", err);
      }
    }
  };

  // Handler: Save success from WriterEditor
  const handleSaveSuccess = (
    savedArticle: ArticleData,
    action: "draft" | "pending" | "trash" | "published" | "rejected",
  ) => {
    setArticles((prev) => {
      const idx = prev.findIndex((a) => a.id === savedArticle.id);
      let updated: ArticleData[];
      if (idx >= 0) {
        updated = [...prev];
        updated[idx] = savedArticle;
      } else {
        updated = [savedArticle, ...prev];
      }
      return updated;
    });

    setIsEditing(false);
    setEditingArticle(null);
    if (user?.email) {
      loadContributorStatus(user.email);
    }
    if (action === "pending") {
      setActiveTab("pending");
    } else if (action === "rejected") {
      setActiveTab("rejected");
    } else if (action === "published") {
      setActiveTab("published");
    } else {
      setActiveTab("drafts");
    }
  };

  const displayName = user?.name || user?.email?.split("@")[0] || "Writer";

  if (pageLoading) {
    return <DashboardSkeleton role="writer" />;
  }

  // If in editor view, render full-canvas WriterEditor
  if (isEditing) {
    return (
      <WriterEditor
        initialArticle={editingArticle}
        onCancel={() => {
          setIsEditing(false);
          setEditingArticle(null);
        }}
        onSaveSuccess={handleSaveSuccess}
        userEmail={user?.email || "writer@florida24.com"}
        userName={displayName}
      />
    );
  }

  const getSectionTitle = () => {
    switch (activeTab) {
      case "published":
        return "Published Articles";
      case "drafts":
        return "Saved Drafts";
      case "pending":
        return "Pending Review";
      case "rejected":
        return "Rejected Articles";
      case "trash":
        return "Trash";
      default:
        return "Writer Dashboard";
    }
  };

  const isContributorUser =
    contributorStatus?.isContributor || user?.role?.toLowerCase() === "contributor";

  return (
    <DashboardShell
      portalTitle={isContributorUser ? "Contributor Workspace" : "Staff Writer Workspace"}
      portalBadge={isContributorUser ? "Contributor" : "Staff Writer"}
      role="writer"
      navItems={writerNavItems}
      activeTab={activeTab}
      onTabChange={(tab) => setActiveTab(tab as TabType)}
    >
      {/* Section Header: Row 1 (Title + Create New Post), Row 2 (Search Bar + Compact Contributor Bar aligned straight across) */}
      <div className="mb-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-950 tracking-tight">
              {getSectionTitle()}
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              Manage and track your articles in this section.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={handleCreateNewPost}
              title={isAccountHeld ? "Your weekly limit is over. Contact admin to submit." : "Create New Post"}
              className={`px-5 py-2.5 rounded-none text-xs font-black uppercase tracking-wider shadow-md transition-all flex items-center gap-2 ${
                isAccountHeld
                  ? "bg-gray-400 hover:bg-gray-500 text-white cursor-pointer"
                  : "bg-[#ce1126] hover:bg-[#b00d1f] text-white hover:shadow-lg"
              }`}
            >
              {isAccountHeld ? <Lock size={15} /> : <PlusCircle size={16} />}
              {isAccountHeld ? "Account On Hold" : "+ Create New Post"}
            </button>
          </div>
        </div>

        {/* Row 2: Search Bar on Left + Compact Contributor Quota/Countdown Bar straight across under Create New Post */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative w-full lg:max-w-sm shrink-0">
            <Search
              size={14}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles..."
              className="w-full bg-white border border-gray-200 rounded-none pl-9 pr-4 py-2 text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-gray-400 shadow-2xs transition"
            />
          </div>

          {contributorStatus?.isContributor && (
            isWeeklyCapReached ? (
              <div className="flex-1 lg:max-w-2xl bg-emerald-50 border border-emerald-200 border-l-4 border-l-emerald-600 px-3.5 py-2 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 shadow-2xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest bg-emerald-600 text-white px-2 py-0.5 shrink-0">
                    <CheckCircle2 size={10} /> Completed ({contributorStatus.submittedThisWeek}/{contributorStatus.weeklyQuota})
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-900 truncate">
                    Weekly 5/5 requirement met — resets Monday 00:00 AM
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0 text-[10px] font-bold tabular-nums">
                  <span className="text-[9px] uppercase tracking-wider text-emerald-700">Resets Mon:</span>
                  <span className="bg-white border border-emerald-200 px-1.5 py-0.5 text-emerald-700 font-din">
                    {String(countdown.days).padStart(2, "0")}d : {String(countdown.hours).padStart(2, "0")}h : {String(countdown.minutes).padStart(2, "0")}m : {String(countdown.seconds).padStart(2, "0")}s
                  </span>
                </div>
              </div>
            ) : (
              <div className={`flex-1 lg:max-w-2xl ${contributorStatus.isSundayReminderWindow ? "bg-amber-950 border-l-[#ce1126]" : "bg-[#111111] border-l-[#c89126]"} text-white border-l-4 px-3.5 py-2 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 shadow-xs`}>
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest bg-[#c89126]/20 text-[#fccc0d] border border-[#c89126]/40 px-2 py-0.5 shrink-0">
                    <Timer size={10} /> Weekly Goal
                  </span>
                  <span className="text-[11px] font-bold font-din whitespace-nowrap">
                    {contributorStatus.submittedThisWeek}/{contributorStatus.weeklyQuota} submitted
                    {contributorStatus.isSundayReminderWindow && contributorStatus.remainingThisWeek > 0
                      ? ` • ${contributorStatus.remainingThisWeek} left today!`
                      : ""}
                  </span>
                  <div className="w-16 h-1.5 bg-white/15 overflow-hidden hidden sm:block shrink-0">
                    <div
                      className="h-full transition-all duration-500 bg-[#fccc0d]"
                      style={{
                        width: `${Math.min(100, Math.round((contributorStatus.submittedThisWeek / contributorStatus.weeklyQuota) * 100))}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 text-[10px] font-bold tabular-nums">
                  <span className="text-[9px] uppercase tracking-wider text-gray-400">Due Mon 00:00:</span>
                  <span className="bg-white/10 border border-white/15 px-1.5 py-0.5 text-[#fccc0d] font-din">
                    {String(countdown.days).padStart(2, "0")}d : {String(countdown.hours).padStart(2, "0")}h : {String(countdown.minutes).padStart(2, "0")}m : {String(countdown.seconds).padStart(2, "0")}s
                  </span>
                </div>
              </div>
            )
          )}
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-8">
        {/* Published */}
        <div
          onClick={() => setActiveTab("published")}
          className="bg-white p-5 rounded-none border border-gray-200 shadow-xs hover:border-[#2563eb] cursor-pointer transition-all"
        >
          <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">
            Published
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-600 mt-2">
            {publishedArticles.length}
          </div>
          <div className="text-[11px] text-gray-400 mt-1">Live on Florida 24</div>
        </div>

        {/* Saved Drafts */}
        <div
          onClick={() => setActiveTab("drafts")}
          className="bg-white p-5 rounded-none border border-gray-200 shadow-xs hover:border-[#2563eb] cursor-pointer transition-all"
        >
          <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">
            Saved Drafts
          </div>
          <div className="text-2xl sm:text-3xl font-black text-gray-900 mt-2">
            {draftArticles.length}
          </div>
          <div className="text-[11px] text-gray-400 mt-1">In progress</div>
        </div>

        {/* Pending Review */}
        <div
          onClick={() => setActiveTab("pending")}
          className="bg-white p-5 rounded-none border border-gray-200 shadow-xs hover:border-[#2563eb] cursor-pointer transition-all"
        >
          <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">
            Pending Review
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-600 mt-2">
            {pendingArticles.length}
          </div>
          <div className="text-[11px] text-gray-400 mt-1">
            Awaiting approval
          </div>
        </div>

        {/* Rejected */}
        <div
          onClick={() => setActiveTab("rejected")}
          className="bg-white p-5 rounded-none border border-gray-200 shadow-xs hover:border-[#2563eb] cursor-pointer transition-all"
        >
          <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">
            Rejected
          </div>
          <div className="text-2xl sm:text-3xl font-black text-rose-600 mt-2">
            {rejectedArticles.length}
          </div>
          <div className="text-[11px] text-gray-400 mt-1">
            Requires revision
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {isLoading ? (
        <div className="py-24 flex flex-col items-center justify-center text-gray-400">
          <Loader2 size={32} className="animate-spin text-[#2563eb] mb-3" />
          <span className="text-xs font-bold uppercase tracking-wider">
            Loading your articles...
          </span>
        </div>
      ) : displayedArticles.length === 0 ? (
        /* Empty State */
        <div className="border border-gray-200 rounded-none bg-white p-12 sm:p-16 flex flex-col items-center justify-center text-center shadow-xs">
          <div className="relative w-40 h-32 mb-6 flex items-center justify-center select-none pointer-events-none">
            <div className="absolute top-2 left-6 w-9 h-9 bg-[#1e293b] rounded-none transform -rotate-12" />
            <div className="absolute bottom-2 left-8 w-14 h-7 bg-[#eab308] rounded-b-full transform -rotate-6" />
            <div className="absolute top-14 right-6 w-5 h-5 bg-[#14b8a6] rounded-full" />
            <div className="absolute top-4 right-8 w-8 h-14 border-t-4 border-r-4 border-pink-300 rounded-tr-full transform rotate-12 opacity-80" />
            <div className="relative z-10 w-14 h-14 bg-[#2563eb] rounded-none flex items-center justify-center text-white shadow-lg transform rotate-3">
              <Plus size={26} strokeWidth={3} />
            </div>
          </div>
          <h3 className="text-lg sm:text-xl font-black text-gray-900 mb-1.5">
            Share what's on your mind
          </h3>
          <p className="text-xs sm:text-sm text-gray-500 max-w-sm mb-6">
            Create or import posts to start publishing in {getSectionTitle()}.
          </p>
          <button
            onClick={handleCreateNewPost}
            className={`inline-flex items-center gap-1.5 text-xs font-bold ${
              isAccountHeld
                ? "text-gray-500 hover:text-gray-700 cursor-pointer"
                : "text-[#2563eb] hover:text-[#1d4ed8] hover:underline"
            }`}
          >
            {isAccountHeld ? <Lock size={14} /> : <Plus size={14} strokeWidth={2.5} />}
            <span>{isAccountHeld ? "Account On Hold" : "+ Create Post"}</span>
          </button>
        </div>
      ) : (
        /* Table Layout */
        <div className="bg-white rounded-none border border-gray-200 overflow-hidden shadow-sm">
          {/* Table Header */}
          <div className="grid grid-cols-12 gap-4 px-6 py-3 border-b border-gray-100 bg-gray-50 text-[10px] font-bold text-gray-500 uppercase tracking-wider">
            <div className="col-span-12 md:col-span-5 lg:col-span-4">
              POST TITLE & SUMMARY
            </div>
            <div className="hidden lg:block col-span-2">CATEGORY</div>
            <div className="hidden md:block col-span-2">DATE</div>
            <div className="hidden md:block col-span-2">STATUS</div>
            <div className="col-span-12 md:col-span-3 lg:col-span-2 text-right">ACTIONS</div>
          </div>
          {/* Table Body */}
          <div className="divide-y divide-gray-100">
            {displayedArticles.map((article) => (
              <WriterPostCard
                key={article.id}
                article={article}
                onEdit={handleEditArticle}
                onDelete={handleDeleteArticle}
                onRestore={
                  activeTab === "trash" ? handleRestoreArticle : undefined
                }
                onPermanentDelete={
                  activeTab === "trash" ? handlePermanentDelete : undefined
                }
              />
            ))}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
