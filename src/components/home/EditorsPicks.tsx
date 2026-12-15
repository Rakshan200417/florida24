import React from "react";
import { slugify } from "@/data/newsArticles";
import { getArticlesByPlacement } from "@/lib/articleService";

export default async function EditorsPicks() {
  const dbArticles = await getArticlesByPlacement("Home - Editors Picks", 6);
  const articles = [...(dbArticles || [])];

  const primarySlots = [articles[0] || null, articles[1] || null, articles[2] || null];
  const stackedSlots = [articles[3] || null, articles[4] || null, articles[5] || null];

  return (
    <section className="w-full bg-white border border-gray-200 mt-6 font-sans">
      {/* Section Header with DIN 2014 font */}
      <div className="w-full flex items-center justify-between px-4 lg:px-5 py-3 border-b border-gray-200">
        <h2 className="text-[12px] sm:text-[13px] font-black tracking-[0.14em] text-[#111111] uppercase font-din">
          EDITORS&apos; PICKS
        </h2>
      </div>

      {/* 4-Column Layout: 3 Featured Cards + 1 Column with 3 Stacked Cards (Always 6 exact slots) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-0 divide-y md:divide-y-0 md:divide-x divide-gray-200">
        {/* Featured Card 1, 2, 3 */}
        {primarySlots.map((article, idx) =>
          article ? (
            <article key={article.id || idx} className="group cursor-pointer p-4 lg:p-5 flex flex-col">
              <a href={`/news/${article.slug || slugify(article.title)}`} className="block">
                {article.image && (
                  <div className="aspect-[16/10] bg-gray-100 overflow-hidden mb-3">
                    <img
                      src={article.image}
                      alt={article.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                )}
                <h3 className="text-[15.5px] lg:text-[17px] font-bold leading-[1.2] text-[#111111] group-hover:text-[#ce1126] transition-colors font-din mb-1 line-clamp-3 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                  {article.title}
                </h3>
              </a>
              <div className="mt-1 text-[10px] text-gray-500 font-bold uppercase tracking-wider font-author">
                <span>{article.read_time || "4 MINS READ"}</span>
                {article.writer_name && (
                  <>
                    <span className="mx-1.5">•</span>
                    <span className="font-normal">By </span>
                    <span className="font-bold">{article.writer_name}</span>
                  </>
                )}
              </div>
            </article>
          ) : (
            <div key={`empty-ep-prim-${idx}`} className="p-4 lg:p-5 flex flex-col">
              <div className="aspect-[16/10] bg-gray-50 border border-dashed border-gray-200 flex items-center justify-center mb-3">
                <span className="text-[9px] font-bold uppercase tracking-widest text-gray-300 font-din">
                  Pick Slot {idx + 1}
                </span>
              </div>
              <div className="h-3.5 w-4/5 bg-gray-100/80 rounded-xs mb-1.5" />
              <div className="h-2.5 w-1/3 bg-gray-100/60 rounded-xs" />
            </div>
          )
        )}

        {/* 4th Column: 3 Stacked Horizontal Cards */}
        <div className="flex flex-col divide-y divide-gray-200 h-full">
          {stackedSlots.map((article, idx) =>
            article ? (
              <article key={article.id || idx} className="group cursor-pointer p-4 flex-1 flex flex-col justify-center">
                <a href={`/news/${article.slug || slugify(article.title)}`} className="flex gap-3 items-start">
                  {article.image && (
                    <div className="w-[84px] h-[64px] flex-shrink-0 bg-gray-100 overflow-hidden">
                      <img
                        src={article.image}
                        alt={article.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h4 className="text-[13.5px] font-bold leading-[1.2] text-[#111111] group-hover:text-[#ce1126] transition-colors font-din line-clamp-3 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                      {article.title}
                    </h4>
                    <div className="mt-1 text-[9px] text-gray-500 font-bold uppercase tracking-wider font-author">
                      <span>{article.read_time || "3 MINS READ"}</span>
                    </div>
                  </div>
                </a>
              </article>
            ) : (
              <div key={`empty-ep-stack-${idx}`} className="p-4 flex-1 flex items-center gap-3">
                <div className="w-[84px] h-[64px] flex-shrink-0 bg-gray-50 border border-dashed border-gray-200 flex items-center justify-center">
                  <span className="text-[8.5px] font-bold uppercase text-gray-300 font-din">
                    #{idx + 4}
                  </span>
                </div>
                <div className="flex-1 space-y-1.5">
                  <div className="h-3 w-11/12 bg-gray-100/80 rounded-xs" />
                  <div className="h-2.5 w-1/2 bg-gray-100/60 rounded-xs" />
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </section>
  );
}
