import React from "react";
import { slugify } from "@/data/newsArticles";

import { getArticlesByPlacement, getLatestPublishedArticles } from "@/lib/articleService";
import { formatPublishDate } from "@/utils/dateFormatter";

export default async function LatestNewsList() {
  let articles = await getArticlesByPlacement("Home - Latest News", 10);

  if (!articles || articles.length === 0) {
    articles = await getLatestPublishedArticles(10, true);
  }

  // Compute real relative time elapsed since article was published/updated: "Just now", "1 min", "10 mins", "1 hour", "1 day", "1 month", "1 year"
  const fallbackTimes = [
    "10 mins",
    "1 hour",
    "2 hours",
    "3 hours",
    "4 hours",
    "5 hours",
    "6 hours",
    "8 hours",
    "1 day",
    "2 days",
  ];

  const getDisplayTime = (item: any, index: number) => {
    const rawDate = item.updated_at || item.created_at;
    if (!rawDate) {
      return fallbackTimes[index] || `${index + 1} hours`;
    }
    const publishedMs = new Date(rawDate).getTime();
    if (isNaN(publishedMs)) {
      return fallbackTimes[index] || `${index + 1} hours`;
    }
    const diffMs = Math.max(0, Date.now() - publishedMs);
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return diffMins === 1 ? "1 min" : `${diffMins} mins`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return diffHours === 1 ? "1 hour" : `${diffHours} hours`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 30) return diffDays === 1 ? "1 day" : `${diffDays} days`;
    const diffMonths = Math.floor(diffDays / 30);
    if (diffMonths < 12) return diffMonths === 1 ? "1 month" : `${diffMonths} months`;
    const diffYears = Math.floor(diffMonths / 12);
    return diffYears === 1 ? "1 year" : `${diffYears} years`;
  };

  // Pad to 10 articles if needed
  const mockTitles = [
    "Senate Committee Approves New Cybersecurity Legislation",
    "Global Markets React to Unprecedented Tech Merger",
    "Climate Accord Reaches Critical Milestone at Geneva Summit",
    "A proven kidney treatment exists. It's time to expand US access",
    "Supreme Court Issues Ruling on Contentious State Boundary Dispute",
    "New Breakthrough in Quantum Computing Announced by Researchers",
    "Major Retailer Announces Closure of 500 Stores Nationwide",
    "Diplomatic Talks Resume Between Rival Nations After Decade Gap",
    "FDA Approves Innovative New Alzheimer's Treatment Protocol",
    "Voter Turnout Reaches Historic Highs in Early Voting Returns"
  ];

  let displayArticles = [...(articles || [])];
  let mockIndex = 0;
  while (displayArticles.length < 10 && mockIndex < mockTitles.length) {
    displayArticles.push({
      id: `mock-${mockIndex}`,
      title: mockTitles[mockIndex],
      slug: slugify(mockTitles[mockIndex]),
      is_sponsored: mockIndex === 3,
      tags: '[]',
      writer_name: mockIndex === 3 ? "Fresenius Medical Care" : "Florida 24 Staff"
    } as any);
    mockIndex++;
  }

  return (
    <aside className="w-full font-sans">
      {/* Section Header spanning 100% of column width */}
      <div className="w-full flex items-center gap-2 px-3 lg:px-4 py-2.5 border-b border-gray-200">
        <h2 className="text-[12px] sm:text-[13px] font-black tracking-[0.14em] text-[#111111] uppercase font-din">
          LATEST NEWS
        </h2>
      </div>

      {/* News List spanning 100% full width with dividing lines touching vertical borders */}
      <div className="w-full divide-y divide-gray-200">
        {displayArticles.map((item, index) => {
          const isSponsored = item.is_sponsored || (item as any).isSponsored || (item.tags && typeof item.tags === 'string' ? item.tags.includes("sponsored") : Array.isArray(item.tags) && item.tags.includes("sponsored"));
          return (
            <article key={item.id} className="group cursor-pointer w-full px-3 lg:px-4 py-2.5">
              <div className="block relative">
                <a href={`/news/${item.slug || slugify(item.title)}`} className="flex items-start gap-2.5">
                  <span
                    className={`text-[10px] font-extrabold shrink-0 whitespace-nowrap min-w-[52px] pt-0.5 ${index === 0 ? "text-[#ce1126]" : "text-gray-500"}`}
                  >
                    {getDisplayTime(item, index)}
                  </span>
                  <div>
                    <h3 className="text-[13.5px] sm:text-[14px] font-bold leading-[1.22] text-[#222222] font-din group-hover:text-[#ce1126] transition-colors line-clamp-3 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                      {item.title}
                    </h3>

                    {/* Author Byline */}
                    <p className={`text-[9px] uppercase tracking-[0.12em] text-gray-500 mt-1 font-author ${isSponsored ? 'group-hover:hidden' : ''}`}>
                      <span className="font-normal font-author">By </span>
                      <span className="font-bold font-author">{item.writer_name || "FLORIDA 24"}</span>
                    </p>

                    {/* Hover expanded state for sponsored */}
                    {isSponsored && (
                      <div className="hidden group-hover:block mt-2.5 bg-gray-50 p-2.5 rounded border border-gray-100 transition-all">
                        <div className="text-[9.5px] font-extrabold text-[#00609d] uppercase tracking-[0.15em] mb-1 font-sans">
                          SPONSORED CONTENT
                        </div>
                        <div className="text-[9.5px] text-[#767676] font-semibold font-author">
                          Sponsored by {item.writer_name || "Partner"}
                        </div>
                      </div>
                    )}
                  </div>
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </aside>
  );
}

