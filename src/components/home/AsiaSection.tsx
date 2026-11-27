import React from "react";
import { slugify } from "@/data/newsArticles";
import { getPublishedArticlesByCategory } from "@/lib/articleService";

export default async function AsiaSection() {
  let dbResult = await getPublishedArticlesByCategory("Asia", 4, false, 1, false);
  let dbArticles = dbResult?.articles || [];

  const fallbackArticles = [
    {
      id: 771,
      title: "Romania to EU: Give US arms firms access to next defense budget",
      deck: "Eastern European leaders urge Brussels to integrate trans-Atlantic defense industrial supply chains.",
      writer_name: "Sarah Jenkins",
      read_time: "5 MINS READ",
      image: "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=800&q=80",
      category: "Asia"
    },
    {
      id: 772,
      title: "Ukraine takes the war against Russia far from its borders",
      deck: "Special operations teams expand maritime disruption tactics along critical energy shipping lanes.",
      writer_name: "Michael Chang",
      read_time: "5 MINS READ",
      image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80",
      category: "Asia"
    },
    {
      id: 773,
      title: "Congo warns that EU countries' Rwanda deportation deal could fund armed militia",
      deck: "Regional diplomats voice grave concerns over third-country migration pacts affecting border stability.",
      writer_name: "Elena Rostova",
      read_time: "5 MINS READ",
      image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80",
      category: "Asia"
    },
    {
      id: 774,
      title: "Climate deal crumbles amid fossil fuel rows at regional economic summit",
      deck: "Developing industrial nations push back against mandatory hydrocarbon transition penalties.",
      writer_name: "David Chen",
      read_time: "5 MINS READ",
      image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=800&q=80",
      category: "Asia"
    }
  ] as any[];

  let articles = [...(dbArticles || [])];
  let fallbackIndex = 0;
  while (articles.length < 4 && fallbackIndex < fallbackArticles.length) {
    articles.push(fallbackArticles[fallbackIndex]);
    fallbackIndex++;
  }

  return (
    <section className="w-full bg-white border border-gray-200 mt-6 font-sans">
      {/* Header spanning full table width */}
      <div className="w-full flex items-center px-4 lg:px-5 py-2.5 border-b border-gray-200">
        <h2 className="text-[10px] font-black tracking-[0.14em] text-[#111111] uppercase font-din">
          ASIA
        </h2>
      </div>

      {/* 4-Column Layout matching Image 3 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-0 divide-y sm:divide-y-0 sm:divide-x divide-gray-200">
        {articles.map((article, idx) => (
          <article key={article.id || idx} className="p-4 lg:p-5 group cursor-pointer flex flex-col justify-between">
            <a href={`/news/${article.slug || slugify(article.title)}`} className="block">
              <div className="aspect-[16/10] bg-gray-100 overflow-hidden mb-3">
                <img
                  src={article.image || `https://picsum.photos/seed/${article.id}/800/500`}
                  alt={article.title}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
              <h3 className="text-[15px] sm:text-[16.5px] font-bold leading-[1.2] text-[#111111] group-hover:text-[#ce1126] transition-colors font-din mb-2 line-clamp-3 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                {article.title}
              </h3>
              {article.deck && (
                <p className="text-[12.5px] leading-[1.38] text-[#444444] font-georgia-regular font-normal mb-2 line-clamp-2">
                  {article.deck}
                </p>
              )}
            </a>
            <div className="mt-2 text-[10px] text-gray-500 font-bold uppercase tracking-wider font-author">
              <span>{article.read_time || "5 MINS READ"}</span>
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
      </div>
    </section>
  );
}
