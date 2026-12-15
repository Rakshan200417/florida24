"use client";

import React, { useState, useRef, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { slugify } from "@/data/newsArticles";

export default function MagazineCarousel({ articles }: { articles?: any[] }) {
  const displayedArticles = (articles || []).slice(0, 12);
  const [startIndex, setStartIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(4);
  const [cardWidth, setCardWidth] = useState(260);
  const containerRef = useRef<HTMLDivElement>(null);
  const wheelCooldownRef = useRef(0);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const gap = 16;

  // Get responsive visible count based on screen width
  const getResponsiveVisibleCount = () => {
    if (typeof window === "undefined") return 4;
    const width = window.innerWidth;
    if (width < 640) return 1;    // Mobile
    if (width < 1024) return 2;   // Tablet
    return 4;                     // Laptop and desktop
  };

  const getResponsiveCardWidth = () => {
    const width = containerRef.current?.clientWidth || (typeof window !== "undefined" ? Math.min(window.innerWidth - 64, 1180) : 1180);
    const count = getResponsiveVisibleCount();
    return count >= 4 ? Math.floor((width - gap * (count - 1)) / count) : count === 2 ? Math.floor((width - gap) / 2) : width;
  };

  // Handle window resize and container measurement
  useEffect(() => {
    const updateDimensions = () => {
      const newVisibleCount = getResponsiveVisibleCount();
      setVisibleCount(newVisibleCount);
      setCardWidth(getResponsiveCardWidth());
    };

    updateDimensions();

    const resizeObserver = new ResizeObserver(() => {
      updateDimensions();
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    window.addEventListener("resize", updateDimensions, { passive: true });
    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateDimensions);
    };
  }, []);

  // Total cards = articleCount (strictly 12)
  const totalCards = displayedArticles.length;
  // maxIndex calculation: allow scrolling until the last card is in view
  const maxIndex = Math.max(0, totalCards - visibleCount);
  
  // Clamp startIndex to prevent over-scrolling
  const clampedStartIndex = Math.min(Math.max(0, startIndex), maxIndex);
  
  // Calculate the actual visible scroll width for the viewport
  // Use clamped index for offset to prevent over-scrolling
  const offset = clampedStartIndex * (cardWidth + gap);
  const pageStep = visibleCount >= 4 ? 4 : visibleCount;
  const pageStarts = Array.from(
    new Set([
      ...Array.from({ length: Math.ceil(totalCards / pageStep) }, (_, index) => index * pageStep),
      maxIndex,
    ])
  ).filter((index) => index <= maxIndex);
  const currentPage = Math.max(0, pageStarts.findIndex((index) => index === clampedStartIndex));
  
  // Since we want exactly 3 pages for 12 items on desktop (12/4 = 3)
  const totalPages = pageStarts.length;
  const progressWidth = `${100 / totalPages}%`;

  if (displayedArticles.length === 0) {
    return (
      <section className="w-full my-6 font-sans">
        <div className="w-full flex items-center justify-center mb-5 pb-2 border-b border-gray-200">
          <h2 className="text-[15px] sm:text-[17px] font-black tracking-[0.16em] text-[#111111] uppercase font-din text-center">
            SPOTLIGHT
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((slotIdx) => (
            <div
              key={slotIdx}
              className="border border-dashed border-gray-200 bg-gray-50/40 p-3 flex flex-col justify-between min-h-[260px]"
            >
              <div className="aspect-[16/10] w-full bg-gray-100/80 mb-3 flex items-center justify-center">
                <span className="text-[10px] font-bold uppercase tracking-widest text-gray-300 font-din">
                  Spotlight Slot {slotIdx + 1}
                </span>
              </div>
              <div className="space-y-2">
                <div className="h-3 w-3/4 bg-gray-100 rounded-xs" />
                <div className="h-2.5 w-1/2 bg-gray-100 rounded-xs" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="w-full my-6 font-sans">
      <div className="w-full flex items-center justify-center mb-5 pb-2 border-b border-gray-200">
        <h2 className="text-[15px] sm:text-[17px] font-black tracking-[0.16em] text-[#111111] uppercase font-din text-center">
          SPOTLIGHT
        </h2>
      </div>
      <div
        ref={containerRef}
        className="overflow-hidden w-full"
        style={{ 
          touchAction: "pan-y",
          width: "100%",
          maxWidth: "100%"
        }}
        onTouchStart={(e) => {
          if (e.touches.length > 0) {
            touchStartXRef.current = e.touches[0].clientX;
            touchStartYRef.current = e.touches[0].clientY;
          }
        }}
        onTouchMove={(e) => {
          if (!touchStartXRef.current || !touchStartYRef.current || e.touches.length === 0) return;
        }}
        onTouchEnd={(e) => {
          if (touchStartXRef.current === null || e.changedTouches.length === 0) return;
          const endX = e.changedTouches[0].clientX;
          const endY = e.changedTouches[0].clientY;
          const diffX = endX - touchStartXRef.current;
          const diffY = touchStartYRef.current !== null ? endY - touchStartYRef.current : 0;

          touchStartXRef.current = null;
          touchStartYRef.current = null;

          // Threshold for swipe: 40px, and horizontal dominant
          if (Math.abs(diffX) > 40 && Math.abs(diffX) > Math.abs(diffY)) {
            let scrollAmount = 1; // 1 card at a time on mobile/tablet swipe
            if (visibleCount >= 4) scrollAmount = 2;

            if (diffX < 0) {
              // Swiped left -> scroll next
              setStartIndex((prev) => Math.min(prev + scrollAmount, maxIndex));
            } else {
              // Swiped right -> scroll prev
              setStartIndex((prev) => Math.max(prev - scrollAmount, 0));
            }
          }
        }}
        onWheel={(e) => {
          const now = Date.now();
          if (now < wheelCooldownRef.current) return;
          const ev = e as React.WheelEvent;
          const deltaX = ev.deltaX;
          const deltaY = ev.deltaY;
          const threshold = 30;
          if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > threshold) {
            // Mobile: scroll 1, Tablet: scroll 2, Laptop/desktop: scroll 4
            let scrollAmount = 4;
            if (visibleCount === 1) scrollAmount = 1;      // Mobile
            else if (visibleCount === 2) scrollAmount = 2; // Tablet
            
            const newIndex = deltaX > 0 
              ? Math.min(clampedStartIndex + scrollAmount, maxIndex)
              : Math.max(clampedStartIndex - scrollAmount, 0);
            setStartIndex(newIndex);
            wheelCooldownRef.current = now + 300;
            ev.preventDefault();
            ev.stopPropagation();
          }
        }}
      >
          <div 
          className="flex gap-4 transition-transform duration-300 ease-out" 
          style={{ 
            transform: `translateX(-${offset}px)`,
            willChange: "transform"
          }}
        >
          {displayedArticles.map((article: any) => (
            <a
              key={article.id}
              href={`/news/${slugify(article.title)}`}
              className="flex-shrink-0 bg-[#f7f7f7] p-4 flex flex-col group cursor-pointer hover:shadow-md transition-shadow border border-transparent block text-left"
              style={{ width: `${cardWidth}px` }}
            >
              <div>
                <div className="aspect-[16/10] bg-gray-200 overflow-hidden mb-3">
                  <img
                    src={article.image}
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <span className="text-[11px] font-black uppercase text-[#ce1126] tracking-wider block mb-1.5">
                  {article.category || article.tag || "MAGAZINE"}
                </span>
                <h3 className="font-din text-[17px] sm:text-[18px] font-bold leading-[1.2] text-gray-900 group-hover:text-[#ce1126] transition-colors mb-1.5 line-clamp-3 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                  {article.title}
                </h3>
                <p className="text-xs text-gray-600 font-georgia-regular leading-relaxed mb-1.5 line-clamp-2 overflow-hidden text-ellipsis break-words">
                  {article.deck}
                </p>
              </div>
              <p className="text-[9.5px] uppercase tracking-[0.12em] text-gray-500 font-author mt-0.5">
                <span className="font-normal font-author">By </span>
                <span className="font-bold font-author">{(article.writer_name || article.author || "Florida 24").replace(/^BY\s+/i, "")}</span>
              </p>
            </a>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-4 mt-6 pt-2">
        <button
          onClick={() => setStartIndex(pageStarts[Math.max(currentPage - 1, 0)])}
          disabled={clampedStartIndex === 0}
          className="flex h-14 w-14 flex-shrink-0 items-center justify-center border border-[#e2e2e2] bg-white text-[#111111] transition-colors duration-200 hover:border-[#ce1126] hover:bg-[#ce1126] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Previous slide"
        >
          <ChevronLeft size={22} strokeWidth={1.5} />
        </button>

        <div
          className="relative h-[2px] flex-1 bg-[#dedede]"
          style={{
            backgroundImage: `repeating-linear-gradient(to right, transparent 0, transparent calc(${100 / totalPages}% - 1px), #cfcfcf calc(${100 / totalPages}% - 1px), #cfcfcf ${100 / totalPages}%)`,
          }}
          aria-label={`${totalPages} magazine pages`}
        >
          <div
            className="absolute left-0 top-0 h-[3px] bg-[#ce1126] transition-all duration-300"
            style={{ 
              width: progressWidth,
              transform: `translateX(${currentPage * 100}%)`,
            }}
          />
        </div>

        <button
          onClick={() => setStartIndex(pageStarts[Math.min(currentPage + 1, pageStarts.length - 1)])}
          disabled={clampedStartIndex >= maxIndex}
          className="flex h-14 w-14 flex-shrink-0 items-center justify-center border border-[#e2e2e2] bg-white text-[#111111] transition-colors duration-200 hover:border-[#ce1126] hover:bg-[#ce1126] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Next slide"
        >
          <ChevronRight size={22} strokeWidth={1.5} />
        </button>
      </div>
    </section>
  );
}

