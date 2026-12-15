"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { UpcomingPageSkeleton } from "@/components/common/PageSkeletons";

/**
 * GlobalArticleLinkHandlerInner
 * - Intercepts internal anchor clicks (Forward), browser Back/Forward (popstate),
 *   and page Reload/Refresh (beforeunload).
 * - Immediately renders the exact skeleton loader for the upcoming page until
 *   navigation settles cleanly.
 */
function GlobalArticleLinkHandlerInner() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchKey = searchParams?.toString() || "";
  const fullKey = `${pathname || "/"}?${searchKey}`;
  const [pendingPath, setPendingPath] = useState<string | null>(null);
  const clearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const safetyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastFullKeyRef = useRef<string>(fullKey);

  const startSkeleton = (targetPath: string) => {
    if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
    if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current);

    setPendingPath(targetPath);

    // High safety cap only for completely failed/aborted network requests;
    // normal 200 OK navigation clears immediately when the upcoming route commits below.
    safetyTimerRef.current = setTimeout(() => {
      setPendingPath(null);
    }, 30000);
  };

  // Clear skeleton ONLY after Next.js finishes loading the upcoming route (200 OK committed)
  useEffect(() => {
    if (fullKey !== lastFullKeyRef.current) {
      lastFullKeyRef.current = fullKey;
      if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
      if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current);
      // Wait one animation frame so the new page DOM is painted before dismissing the skeleton
      const raf = window.requestAnimationFrame(() => {
        setPendingPath(null);
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, [fullKey]);

  useEffect(() => {
    // 1. Intercept internal link clicks (Forward navigation)
    const handleDocumentClick = (e: MouseEvent) => {
      // Ignore modified clicks (new tab / window / right-click)
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }

      const target = e.target as HTMLElement | null;
      if (!target) return;
      const anchor = target.closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (
        !href ||
        !href.startsWith("/") ||
        href.startsWith("//") ||
        anchor.hasAttribute("download") ||
        anchor.getAttribute("target") === "_blank"
      ) {
        return;
      }

      // Skip hash-only jumps on the same page
      const currentFull = window.location.pathname + window.location.search;
      const normalizedHref = href.split("#")[0] || "/";
      if (normalizedHref === currentFull) {
        return;
      }

      e.preventDefault();
      startSkeleton(normalizedHref);
      router.push(href);
    };

    // 2. Intercept browser Back / Forward history navigation
    const handlePopState = () => {
      const nextFull = (window.location.pathname || "/") + (window.location.search || "");
      if (nextFull === lastFullKeyRef.current) return;
      // Keep skeleton visible until the upcoming route actually commits
      startSkeleton(window.location.pathname || "/");
    };

    // 3. Intercept browser Refresh / Reload
    const handleBeforeUnload = () => {
      const currentPath = window.location.pathname || "/";
      setPendingPath(currentPath);
    };

    document.addEventListener("click", handleDocumentClick, true);
    window.addEventListener("popstate", handlePopState);
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      document.removeEventListener("click", handleDocumentClick, true);
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("beforeunload", handleBeforeUnload);
      if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
      if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current);
    };
  }, [router]);

  // Lock page scrolling while loading skeleton is visible so no right-side scrollbar appears
  useEffect(() => {
    if (!pendingPath) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [pendingPath]);

  if (!pendingPath) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] bg-white overflow-hidden"
      aria-busy="true"
      aria-label="Loading upcoming page"
    >
      {/* Top Crimson Loading Bar */}
      <div className="fixed top-0 left-0 right-0 h-[3px] bg-gray-100 z-[10000] overflow-hidden">
        <div className="h-full w-2/3 bg-[#ce1126] animate-pulse" />
      </div>
      <UpcomingPageSkeleton pathname={pendingPath} />
    </div>
  );
}

export default function GlobalArticleLinkHandler() {
  return (
    <Suspense fallback={null}>
      <GlobalArticleLinkHandlerInner />
    </Suspense>
  );
}
