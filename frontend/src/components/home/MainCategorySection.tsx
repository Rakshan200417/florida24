import { getPublishedArticlesByCategory } from "@/lib/articleService";

export default async function MainCategorySection({ category, count = 7 }: { category: string, count?: number }) {
  const { articles: dbArticles } = await getPublishedArticlesByCategory(category, count, true, 1, true);
  const articles = [...(dbArticles || [])];

  const isWorld = category.toLowerCase() === "world";
  const mainArticle = (articles[0] || null) as any;
  const sideSlotCount = 6;
  const sideArticlesRaw = isWorld ? articles : articles.slice(1, count);
  const sideSlots = Array.from({ length: sideSlotCount }, (_, i) => sideArticlesRaw[i] || null);

  const mainStoryDescription =
    mainArticle?.excerpt ||
    mainArticle?.deck ||
    mainArticle?.description ||
    (mainArticle?.content ? mainArticle.content.replace(/<[^>]*>/g, "").substring(0, 160) + "..." : "") ||
    "";

  return (
    <div className="w-full">
      {/* Header spanning 100% of column width from vertical border to vertical border */}
      <div className="w-full flex items-center gap-2 px-4 lg:px-5 py-2.5 border-b border-gray-200">
        <h2 className="text-[12px] sm:text-[13px] font-black tracking-[0.14em] text-[#111111] uppercase font-din">
          {category}
        </h2>
      </div>

      {!isWorld && (
        <div className="w-full border-b border-gray-200">
          <div className="px-4 lg:px-5 pt-3.5 pb-4">
            {mainArticle ? (
              <a href={`/news/${mainArticle.slug}`} className="group cursor-pointer block">
                {mainArticle.image && (
                  <div className="w-full aspect-[16/9] bg-gray-200 mb-2.5 overflow-hidden">
                    <img src={mainArticle.image} alt={mainArticle.title} className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300" />
                  </div>
                )}
                <h3 className="text-[20px] sm:text-[22px] font-bold leading-[1.15] tracking-[-0.015em] text-[#111111] group-hover:text-[#ce1126] transition-colors mb-1 font-din line-clamp-3 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                  {mainArticle.title}
                </h3>
                {mainStoryDescription && (
                  <p className="text-[13.5px] sm:text-[14px] leading-[1.4] text-[#2c2c2c] font-georgia-regular font-normal my-2 line-clamp-3">
                    {mainStoryDescription}
                  </p>
                )}
                <p className="text-[9px] uppercase tracking-[0.12em] text-gray-500 mt-1.5 font-author">
                  <span className="font-normal font-author">By </span>
                  <span className="font-bold font-author">{mainArticle.writer_name}</span>
                </p>
              </a>
            ) : (
              <div className="border border-dashed border-gray-200 bg-gray-50/40 p-3">
                <div className="w-full aspect-[16/9] bg-gray-100/80 mb-2.5 flex items-center justify-center">
                  <span className="text-[9.5px] font-bold uppercase tracking-widest text-gray-300 font-din">
                    {category} Lead Slot
                  </span>
                </div>
                <div className="h-4 w-4/5 bg-gray-100/80 rounded-xs mb-1.5" />
                <div className="h-3 w-full bg-gray-100/60 rounded-xs" />
              </div>
            )}
          </div>
        </div>
      )}

      <div className="w-full divide-y divide-gray-200">
        {sideSlots.map((article, idx) =>
          article ? (
            <div key={article.id || idx} className="w-full px-3.5 lg:px-4 py-3">
              <a href={`/news/${article.slug}`} className="group cursor-pointer flex gap-3">
                {article.image && (
                  <div className="w-[95px] sm:w-[105px] aspect-[4/3] bg-gray-200 shrink-0 overflow-hidden">
                    <img src={article.image} alt={article.title} className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <h3 className="text-[13px] sm:text-[13.5px] font-bold leading-[1.2] text-[#111111] group-hover:text-[#ce1126] transition-colors font-din mb-1 line-clamp-3 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                    {article.title}
                  </h3>
                  <p className="text-[9px] uppercase tracking-[0.12em] text-gray-500 mt-1 font-author">
                    <span className="font-normal font-author">By </span>
                    <span className="font-bold font-author">{article.writer_name}</span>
                  </p>
                </div>
              </a>
            </div>
          ) : (
            <div key={`empty-main-${category}-${idx}`} className="w-full px-3.5 lg:px-4 py-3">
              <div className="flex gap-3 items-center">
                <div className="w-[95px] sm:w-[105px] aspect-[4/3] bg-gray-50 border border-dashed border-gray-200 shrink-0 flex items-center justify-center">
                  <span className="text-[8.5px] font-bold uppercase text-gray-300 font-din">
                    #{isWorld ? idx + 1 : idx + 2}
                  </span>
                </div>
                <div className="flex-1 space-y-1.5">
                  <div className="h-3.5 w-11/12 bg-gray-100/80 rounded-xs" />
                  <div className="h-2.5 w-1/3 bg-gray-100/60 rounded-xs" />
                </div>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}

