import React from "react";
import { slugify } from "@/data/newsArticles";
import SaveShareButtons from "@/components/common/SaveShareButtons";
import { getArticlesByPlacement } from "@/lib/articleService";

export default async function MoreTopHeadlines() {
  const dbArticles = await getArticlesByPlacement("Home - More Top Headlines", 5);
  const articles = [...(dbArticles || [])];

  const topSlots = [articles[0] || null, articles[1] || null];
  const secondarySlots = [articles[2] || null, articles[3] || null, articles[4] || null];

  return (
    <div className="w-full h-full flex flex-col font-sans">
      {/* Header spanning 100% of column width */}
      <div className="w-full flex items-center gap-2 px-4 lg:px-5 py-2.5 border-b border-gray-200">
        <h2 className="text-[12px] sm:text-[13px] font-black tracking-[0.14em] text-[#111111] uppercase font-din">
          MORE TOP HEADLINES
        </h2>
      </div>

      <div className="w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-gray-200">
          {topSlots.map((topItem, idx) =>
            topItem ? (
              <article key={topItem.id || idx} className="group cursor-pointer px-4 lg:px-5 py-4">
                <a href={`/news/${topItem.slug || slugify(topItem.title)}`} className="block space-y-2">
                  {topItem.image && (
                    <div className="aspect-[16/10] bg-gray-100 overflow-hidden">
                      <img
                        src={topItem.image}
                        alt={topItem.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  )}
                  <h3 className="text-[15px] lg:text-[16.5px] font-bold leading-[1.15] text-[#222222] group-hover:text-[#ce1126] transition-colors tracking-tight font-din line-clamp-3 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                    {topItem.title}
                  </h3>
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] text-gray-500 uppercase tracking-[0.14em] font-author">
                      <span className="font-normal font-author">By </span>
                      <span className="font-bold font-author">{topItem.writer_name}</span>
                    </p>
                    <SaveShareButtons
                      title={topItem.title}
                      slug={topItem.slug || slugify(topItem.title)}
                      image={topItem.image || ""}
                      category={topItem.category || "News"}
                      byline={topItem.writer_name}
                      size="sm"
                    />
                  </div>
                </a>
              </article>
            ) : (
              <div key={`empty-mth-top-${idx}`} className="px-4 lg:px-5 py-4">
                <div className="aspect-[16/10] bg-gray-50 border border-dashed border-gray-200 flex items-center justify-center mb-2">
                  <span className="text-[9.5px] font-bold uppercase tracking-widest text-gray-300 font-din">
                    Headline Slot {idx + 1}
                  </span>
                </div>
                <div className="h-3.5 w-4/5 bg-gray-100/80 rounded-xs" />
              </div>
            )
          )}
        </div>
      </div>

      {/* Secondary stories (always 3 slots, stretching full height so vertical dividers touch bottom border) */}
      <div className="w-full border-t border-gray-200 flex-1 flex flex-col">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-gray-200 flex-1">
          {secondarySlots.map((story, index) =>
            story ? (
              <article key={story.id || index} className="group cursor-pointer px-4 lg:px-5 py-5">
                <a href={`/news/${story.slug || slugify(story.title)}`} className="block space-y-2">
                  {story.image && (
                    <div className="aspect-[16/10] bg-gray-100 overflow-hidden mb-2">
                      <img
                        src={story.image}
                        alt={story.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  )}
                  <h3 className="text-[14px] lg:text-[15px] font-bold leading-snug text-gray-900 group-hover:text-[#ce1126] transition-colors tracking-tight font-din line-clamp-3 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                    {story.title}
                  </h3>
                  <p className="text-[9.5px] text-gray-500 uppercase tracking-[0.12em] font-author">
                    <span className="font-normal font-author">By </span>
                    <span className="font-bold font-author">{story.writer_name}</span>
                  </p>
                </a>
              </article>
            ) : (
              <div key={`empty-mth-sec-${index}`} className="px-4 lg:px-5 py-5">
                <div className="aspect-[16/10] bg-gray-50 border border-dashed border-gray-200 flex items-center justify-center mb-2">
                  <span className="text-[9px] font-bold uppercase tracking-widest text-gray-300 font-din">
                    Headline Slot {index + 3}
                  </span>
                </div>
                <div className="h-3 w-3/4 bg-gray-100/80 rounded-xs" />
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}
