import React from "react";
import { slugify } from "@/data/newsArticles";
import { getPublishedArticlesByCategory } from "@/lib/articleService";

export default async function AsiaSection({ title = "ASIA" }: { title?: string }) {
  const dbResult = await getPublishedArticlesByCategory("Asia", 4, true, 1, false);
  const articles = [...(dbResult?.articles || [])];
  const slots = [articles[0] || null, articles[1] || null, articles[2] || null, articles[3] || null];

  return (
    <section className="w-full bg-white border-t border-gray-200 pt-6 mt-6 mb-6 font-sans">
      {/* Section Header */}
      <div className="w-full flex items-center mb-4">
        <h2 className="text-[12px] sm:text-[13px] font-black tracking-[0.14em] text-[#111111] uppercase font-din">
          {title}
        </h2>
      </div>

      {/* 4-Column Layout (Always 4 exact slots) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {slots.map((article, idx) =>
          article ? (
            <article key={article.id || idx} className="group cursor-pointer flex flex-col">
              <a href={`/news/${article.slug || slugify(article.title)}`} className="block">
                {article.image && (
                  <div className="aspect-[16/10] bg-gray-100 overflow-hidden mb-3">
                    <img
                      src={article.image}
                      alt={article.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                )}
                <h3 className="text-[15px] sm:text-[16px] font-bold leading-[1.25] text-[#111111] group-hover:text-[#ce1126] transition-colors font-din mb-1 line-clamp-3 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                  {article.title}
                </h3>
              </a>
              <div className="mt-0.5 text-[10px] sm:text-[11px] text-gray-500 font-bold uppercase tracking-wider font-author">
                <span>{article.read_time || "5 MINS READ"}</span>
              </div>
            </article>
          ) : (
            <div key={`empty-asia-${idx}`} className="border border-dashed border-gray-200 bg-gray-50/40 p-3 flex flex-col">
              <div className="aspect-[16/10] bg-gray-100/80 mb-3 flex items-center justify-center">
                <span className="text-[9px] font-bold uppercase tracking-widest text-gray-300 font-din">
                  {title} Slot {idx + 1}
                </span>
              </div>
              <div className="h-3.5 w-5/6 bg-gray-100/80 rounded-xs mb-1.5" />
              <div className="h-2.5 w-1/3 bg-gray-100/60 rounded-xs" />
            </div>
          )
        )}
      </div>
    </section>
  );
}
