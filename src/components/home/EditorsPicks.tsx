import React from "react";
import { slugify } from "@/data/newsArticles";
import { getArticlesByPlacement } from "@/lib/articleService";

export default async function EditorsPicks() {
  let dbArticles = await getArticlesByPlacement("Home - Editors Picks", 6);

  const fallbackArticles = [
    {
      id: 881,
      title: "Snowden on steroids: AI agents in phones trigger surveillance fears",
      writer_name: "Sarah Jenkins",
      read_time: "4 MINS READ",
      image: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=800&q=80",
      category: "Technology"
    },
    {
      id: 882,
      title: "The good, the bad and the French: EU countries get fiscal report cards",
      writer_name: "Michael Chang",
      read_time: "4 MINS READ",
      image: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=800&q=80",
      category: "World Politics"
    },
    {
      id: 883,
      title: "Dispute over bird nests threatens to derail centrist peace talks in EU Parliament",
      writer_name: "Elena Rostova",
      read_time: "4 MINS READ",
      image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80",
      category: "World"
    },
    {
      id: 884,
      title: "Federal Reserve evaluates sovereign capital flows amid global trade realignment",
      writer_name: "David Chen",
      read_time: "3 MINS READ",
      image: "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=800&q=80",
      category: "Markets"
    },
    {
      id: 885,
      title: "Semiconductor supply alliances establish regional assembly corridor",
      writer_name: "James O'Connor",
      read_time: "5 MINS READ",
      image: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80",
      category: "Industries"
    },
    {
      id: 886,
      title: "Clean energy storage pilot achieves commercial grid-scale benchmark",
      writer_name: "Rakshan",
      read_time: "4 MINS READ",
      image: "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=800&q=80",
      category: "Economy"
    }
  ] as any[];

  let articles = [...(dbArticles || [])];
  let fallbackIndex = 0;
  while (articles.length < 6 && fallbackIndex < fallbackArticles.length) {
    articles.push(fallbackArticles[fallbackIndex]);
    fallbackIndex++;
  }

  const primaryArticles = articles.slice(0, 3);
  const stackedArticles = articles.slice(3, 6);

  return (
    <section className="w-full bg-white border border-gray-200 mt-6 font-sans">
      {/* Section Header with DIN 2014 font (No red circle) */}
      <div className="w-full flex items-center justify-between px-4 lg:px-5 py-3 border-b border-gray-200">
        <h2 className="text-[11px] font-black tracking-[0.14em] text-[#111111] uppercase font-din">
          EDITORS&apos; PICKS
        </h2>
      </div>

      {/* 4-Column Layout: 3 Featured Cards + 1 Column with 3 Stacked Cards (Matching Image 5) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-0 divide-y md:divide-y-0 md:divide-x divide-gray-200">
        {/* Featured Card 1, 2, 3 */}
        {primaryArticles.map((article, idx) => (
          <article key={article.id || idx} className="group cursor-pointer p-4 lg:p-5 flex flex-col justify-between">
            <a href={`/news/${article.slug || slugify(article.title)}`} className="block">
              <div className="aspect-[16/10] bg-gray-100 overflow-hidden mb-3">
                <img
                  src={article.image || `https://picsum.photos/seed/${article.id}/800/500`}
                  alt={article.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <h3 className="text-[15.5px] lg:text-[17px] font-bold leading-[1.2] text-[#111111] group-hover:text-[#ce1126] transition-colors font-din mb-2 line-clamp-3 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                {article.title}
              </h3>
            </a>
            <div className="mt-2 text-[10px] text-gray-500 font-bold uppercase tracking-wider font-author">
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
        ))}

        {/* 4th Column: 3 Stacked Horizontal Cards (Hand-drawn in Green on Image 5) */}
        <div className="flex flex-col divide-y divide-gray-200 h-full">
          {stackedArticles.map((article, idx) => (
            <article key={article.id || idx} className="group cursor-pointer p-4 flex-1 flex flex-col justify-center">
              <a href={`/news/${article.slug || slugify(article.title)}`} className="flex gap-3 items-start">
                <div className="w-[84px] h-[64px] flex-shrink-0 bg-gray-100 overflow-hidden">
                  <img
                    src={article.image || `https://picsum.photos/seed/${article.id}/400/300`}
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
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
          ))}
        </div>
      </div>
    </section>
  );
}
