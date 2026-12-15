import React from 'react';
import { slugify } from '@/data/newsArticles';
import { getArticlesByPlacement } from "@/lib/articleService";

export default async function HomeBottomPanel() {
  const dbArticles = await getArticlesByPlacement("Home - Bottom Panel", 2);
  const slots = [dbArticles?.[0] || null, dbArticles?.[1] || null];

  return (
    <div className="w-full border-t border-gray-200">
      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-gray-200">
        {slots.map((article, idx) =>
          article ? (
            <article key={article.id || idx} className="group cursor-pointer px-4 lg:px-5 py-3.5">
              <a href={`/news/${article.slug || slugify(article.title)}`} className="block space-y-1.5">
                {article.image && (
                  <div className="aspect-[16/10] overflow-hidden bg-gray-100 mb-2.5">
                    <img
                      src={article.image}
                      alt={article.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                )}
                <h3 className="text-[15px] lg:text-[16.5px] font-bold leading-[1.18] tracking-[-0.01em] text-[#111111] group-hover:text-[#ce1126] transition-colors font-din line-clamp-3 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                  {article.title}
                </h3>
                <p className="text-[10px] uppercase tracking-[0.14em] text-gray-500 mt-1.5 font-author">
                  <span className="font-normal font-author">By </span>
                  <span className="font-bold font-author">{article.writer_name}</span>
                </p>
              </a>
            </article>
          ) : (
            <div key={`empty-bottom-${idx}`} className="px-4 lg:px-5 py-3.5">
              <div className="aspect-[16/10] bg-gray-50 border border-dashed border-gray-200 flex items-center justify-center mb-2.5">
                <span className="text-[9.5px] font-bold uppercase tracking-widest text-gray-300 font-din">
                  Bottom Panel Slot {idx + 1}
                </span>
              </div>
              <div className="h-3.5 w-3/4 bg-gray-100/80 rounded-xs" />
            </div>
          )
        )}
      </div>
    </div>
  );
}
