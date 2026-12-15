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

  const startSkeleton = (targetPath: string, autoClearMs?: number) => {
    if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
    if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current);

    setPendingPath(targetPath);

    if (autoClearMs) {
      clearTimerRef.current = setTimeout(() => {
        setPendingPath(null);
      }, autoClearMs);
    }

    // Hard safety cap so skeleton overlay can never get stuck
    safetyTimerRef.current = setTimeout(() => {
      setPendingPath(null);
    }, 8000);
  };

  // Clear skeleton cleanly once Next.js finishes switching to the new pathname or query params
  useEffect(() => {
    if (fullKey !== lastFullKeyRef.current) {
      lastFullKeyRef.current = fullKey;
      if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
      clearTimerRef.current = setTimeout(() => {
        setPendingPath(null);
      }, 120);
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
      const nextPath = window.location.pathname || "/";
      // Show upcoming page skeleton immediately; auto-clear briefly if served instantly from cache
      startSkeleton(nextPath, 260);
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
