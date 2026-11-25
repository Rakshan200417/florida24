"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Bookmark, Check } from "lucide-react";
import { slugify } from "@/data/newsArticles";

interface ArticleSaveButtonProps {
  title?: string;
  slug?: string;
  deck?: string;
  image?: string;
  category?: string;
  byline?: string;
  readTime?: string;
}

export default function ArticleSaveButton({
  title = "",
  slug,
  deck,
  image,
  category,
  byline,
  readTime = "4 min read",
}: ArticleSaveButtonProps) {
  const [user, setUser] = useState<{ id?: number | string; name?: string; email: string; role: string } | null>(null);
  const [mounted, setMounted] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const articleSlug = slug || slugify(title || "article");

  // Determine user login and role. ONLY readers have access to saving articles.
  const verifyReaderUser = useCallback(async () => {
    // 1. Check local storage
    try {
      const stored = localStorage.getItem("user");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && parsed.role === "reader") {
          setUser(parsed);
          return parsed;
        } else if (parsed) {
          // Logged in as writer, admin, etc. -> DO NOT SHOW
          setUser(null);
          return null;
        }
      }
    } catch {}

    // 2. Fallback check active server cookie session
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        if (data && data.authenticated && data.user && data.user.role === "reader") {
          setUser(data.user);
          try {
            localStorage.setItem("user", JSON.stringify(data.user));
          } catch {}
          return data.user;
        }
      }
    } catch {}

    setUser(null);
    return null;
  }, []);

  // Check saved status in cache & DB
  const checkSavedStatus = useCallback((activeReader: any) => {
    if (!activeReader || !activeReader.email || !articleSlug) {
      setIsSaved(false);
      return;
    }

    const cacheKey = `florida24_saved_${activeReader.email}`;
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const list = JSON.parse(cached);
        if (Array.isArray(list) && list.some((item: any) => item.slug === articleSlug)) {
          setIsSaved(true);
        }
      }
    } catch {}

    // Sync from database
    fetch(`/api/saved-articles?email=${encodeURIComponent(activeReader.email)}`)
      .then((r) => r.json())
      .then((data) => {
        if (data && Array.isArray(data.articles)) {
          const found = data.articles.some((a: any) => a.slug === articleSlug);
          setIsSaved(found);
          try {
            localStorage.setItem(cacheKey, JSON.stringify(data.articles));
          } catch {}
        }
      })
      .catch(() => {});
  }, [articleSlug]);

  useEffect(() => {
    setMounted(true);
    verifyReaderUser().then((active) => {
      if (active) {
        checkSavedStatus(active);
      }
    });

    const handleUserUpdate = () => {
      verifyReaderUser().then((active) => {
        if (active) checkSavedStatus(active);
      });
    };

    const handleArticlesUpdate = (e: any) => {
      if (e?.detail && e.detail.slug === articleSlug && typeof e.detail.isSaved === "boolean") {
        setIsSaved(e.detail.isSaved);
      } else {
        const stored = localStorage.getItem("user");
        if (stored) {
          try {
            const u = JSON.parse(stored);
            if (u?.role === "reader") checkSavedStatus(u);
          } catch {}
        }
      }
    };

    window.addEventListener("userProfileUpdated", handleUserUpdate);
    window.addEventListener("storage", handleUserUpdate);
    window.addEventListener("savedArticlesUpdated", handleArticlesUpdate);

    return () => {
      window.removeEventListener("userProfileUpdated", handleUserUpdate);
      window.removeEventListener("storage", handleUserUpdate);
      window.removeEventListener("savedArticlesUpdated", handleArticlesUpdate);
    };
  }, [verifyReaderUser, checkSavedStatus, articleSlug]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2200);
  };

  // ONLY reader role gets to see the save/bookmark button.
  // Writers, admins, and logged-out users will see nothing!
  if (!mounted || !user || user.role !== "reader") {
    return null;
  }

  const handleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user || !user.email) return;

    const nextSaved = !isSaved;
    setIsSaved(nextSaved);

    const cacheKey = `florida24_saved_${user.email}`;

    if (nextSaved) {
      showToast("Saved to Reading List");
      try {
        await fetch("/api/saved-articles", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            user_email: user.email,
            slug: articleSlug,
            title: title || articleSlug.replace(/-/g, " "),
            deck: deck || "",
            image: image || "",
            category: category || "News",
            byline: byline || "Florida 24",
            read_time: readTime,
          }),
        });

        const existing = JSON.parse(localStorage.getItem(cacheKey) || "[]");
        const filtered = existing.filter((item: any) => item.slug !== articleSlug);
        filtered.unshift({
          slug: articleSlug,
          title: title || articleSlug.replace(/-/g, " "),
          deck: deck || "",
          image: image || "",
          category: category || "News",
          byline: byline || "Florida 24",
          read_time: readTime,
          created_at: new Date().toISOString(),
        });
        localStorage.setItem(cacheKey, JSON.stringify(filtered));
      } catch (err) {
        console.warn("Could not sync save to server:", err);
      }
    } else {
      showToast("Removed from Saved");
      try {
        await fetch(
          `/api/saved-articles?email=${encodeURIComponent(user.email)}&slug=${encodeURIComponent(articleSlug)}`,
          { method: "DELETE" }
        );

        const existing = JSON.parse(localStorage.getItem(cacheKey) || "[]");
        const filtered = existing.filter((item: any) => item.slug !== articleSlug);
        localStorage.setItem(cacheKey, JSON.stringify(filtered));
      } catch (err) {
        console.warn("Could not sync delete to server:", err);
      }
    }

    // Broadcast to update Reader Dashboard immediately
    window.dispatchEvent(
      new CustomEvent("savedArticlesUpdated", {
        detail: { slug: articleSlug, isSaved: nextSaved },
      })
    );
  };

  return (
    <div className="relative inline-flex items-center">
      <button
        type="button"
        onClick={handleSave}
        title={isSaved ? "Remove from your reading list" : "Save article to your reading list"}
        aria-label="Save story"
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[12px] font-bold transition-all shadow-sm cursor-pointer select-none ${
          isSaved
            ? "border-[#ce1126] bg-red-50 text-[#ce1126]"
            : "border-gray-300 hover:border-gray-400 bg-white hover:bg-gray-50 text-gray-800"
        }`}
      >
        <Bookmark
          className={`w-3.5 h-3.5 transition-transform duration-150 ${
            isSaved ? "fill-[#ce1126] text-[#ce1126] scale-110" : "text-gray-600 scale-100"
          }`}
        />
        <span>{isSaved ? "Saved" : "Save Story"}</span>
      </button>

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="absolute -bottom-9 right-0 z-50 whitespace-nowrap rounded-md bg-[#111111] px-2.5 py-1 text-[11px] font-sans font-semibold text-white shadow-lg flex items-center gap-1.5 animate-in fade-in slide-in-from-top-1 duration-150">
          <Check size={12} className="text-emerald-400 flex-shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
