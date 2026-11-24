import React from "react";
import { slugify } from "@/data/newsArticles";

import { getArticlesByPlacement, getLatestPublishedArticles } from "@/lib/articleService";
import { formatPublishDate } from "@/utils/dateFormatter";

export default async function LatestNewsList() {
  let articles = await getArticlesByPlacement("Home - Latest News", 10);
  
  if (!articles || articles.length === 0) {
    articles = await getLatestPublishedArticles(10, true);
  }

  // Generate some times for display purposes
  const getDisplayTime = (index: number) => {
    if (index === 0) return "15m";
    if (index === 1) return "1h";
    if (index === 2) return "2h";
    return "";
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
      {/* Section Header with Red Circle Indicator spanning 100% of column width */}
      <div className="w-full flex items-center gap-2 px-3 lg:px-4 py-2.5 border-b border-gray-200">
        <span className="w-2.5 h-2.5 rounded-full border-2 border-[#d32f2f] bg-transparent inline-block"></span>
        <h2 className="text-[9.5px] font-black tracking-[0.14em] text-[#222222] uppercase font-sans">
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
                <a href={`/news/${item.slug || slugify(item.title)}`} className="flex items-start gap-3">
                  <span
                    className={`text-[10.5px] font-extrabold shrink-0 min-w-[22px] pt-0.5 ${index === 0 ? "text-[#d32f2f]" : "text-gray-500"}`}
                  >
                    {getDisplayTime(index)}
                  </span>
                  <div>
                    <h3 className="text-[13.5px] sm:text-[14px] font-bold leading-[1.22] text-[#222222] font-sans group-hover:text-[#d32f2f] transition-colors line-clamp-2 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                      {item.title}
                    </h3>
                    
                    {/* Author Byline (only author name, date/time removed) */}
                    <p className={`text-[9px] font-bold uppercase tracking-[0.12em] text-gray-500 mt-1 font-author ${isSponsored ? 'group-hover:hidden' : ''}`}>
                      BY {item.writer_name || "FLORIDA 24"}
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

