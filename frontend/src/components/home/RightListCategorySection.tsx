import { getPublishedArticlesByCategory, getLatestPublishedArticles, getArticlesByPlacement } from "@/lib/articleService";
import { slugify } from "@/data/newsArticles";

export default async function RightListCategorySection({ category, isMostRead = false }: { category: string, isMostRead?: boolean }) {
  let articles: any[] = [];
  
  if (isMostRead) {
    articles = await getArticlesByPlacement('Home - Most Read', 4);
    if (!articles || articles.length === 0) {
      articles = await getArticlesByPlacement('Home - More Read', 4);
    }
    if (!articles || articles.length === 0) {
      articles = await getLatestPublishedArticles(4, true);
    }
  } else {
    const result = await getPublishedArticlesByCategory(category, 4, true, 1, true);
    articles = result.articles;
  }

  const slots = [articles?.[0] || null, articles?.[1] || null, articles?.[2] || null, articles?.[3] || null];
  const sectionLabel = isMostRead ? "MOST READ" : category;

  return (
    <div className="w-full">
      {/* Header spanning 100% of column width from vertical border to vertical border */}
      <div className="w-full flex items-center gap-2 px-3 lg:px-4 py-2.5 border-b border-gray-200">
        <h2 className="text-[12px] sm:text-[13px] font-black tracking-[0.14em] text-[#111111] uppercase font-din">
          {sectionLabel}
        </h2>
      </div>
      
      <div className="w-full divide-y divide-gray-200">
        {isMostRead && (
          slots[0] ? (
            <div className="w-full px-3 lg:px-4 py-3">
              <a href={`/news/${slots[0].slug || slugify(slots[0].title)}`} className="group cursor-pointer block">
                {slots[0].image && (
                  <div className="w-full aspect-video bg-gray-200 mb-2 overflow-hidden">
                    <img src={slots[0].image} alt={slots[0].title} className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300" />
                  </div>
                )}
                <h3 className="text-[14.5px] font-bold leading-[1.2] text-[#111111] group-hover:text-[#ce1126] transition-colors font-din mb-1 line-clamp-3 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                  {slots[0].title}
                </h3>
                {(slots[0].deck || slots[0].excerpt || slots[0].description) && (
                  <p className="text-[13px] leading-[1.38] text-[#2c2c2c] font-georgia-regular font-normal my-1.5 line-clamp-3">
                    {slots[0].deck || slots[0].excerpt || slots[0].description}
                  </p>
                )}
                <p className="text-[9px] uppercase tracking-[0.12em] text-gray-500 mt-1 font-author">
                  <span className="font-normal font-author">By </span>
                  <span className="font-bold font-author">{slots[0].writer_name || "FLORIDA 24"}</span>
                </p>
              </a>
            </div>
          ) : (
            <div className="w-full px-3 lg:px-4 py-3">
              <div className="w-full aspect-video bg-gray-50 border border-dashed border-gray-200 mb-2 flex items-center justify-center">
                <span className="text-[9px] font-bold uppercase tracking-widest text-gray-300 font-din">
                  Most Read Slot 1
                </span>
              </div>
              <div className="h-3.5 w-4/5 bg-gray-100/80 rounded-xs" />
            </div>
          )
        )}

        {slots.map((article: any, index: number) => {
          if (isMostRead && index === 0) return null;

          if (!article) {
            return (
              <div key={`empty-right-${sectionLabel}-${index}`} className="w-full px-3 lg:px-4 py-3">
                <div className="flex gap-3 items-center">
                  {isMostRead ? (
                    <span className="text-gray-300 font-bold text-[14px] font-din">{index}</span>
                  ) : (
                    <div className="w-[80px] h-[55px] bg-gray-50 border border-dashed border-gray-200 shrink-0 flex items-center justify-center">
                      <span className="text-[8.5px] font-bold text-gray-300 font-din">#{index + 1}</span>
                    </div>
                  )}
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3 w-11/12 bg-gray-100/80 rounded-xs" />
                    <div className="h-2.5 w-1/3 bg-gray-100/60 rounded-xs" />
                  </div>
                </div>
              </div>
            );
          }

          return (
            <div key={article.id} className="w-full px-3 lg:px-4 py-3">
              <div className="flex gap-4 group cursor-pointer items-start">
                {isMostRead ? (
                  <span className="text-[#d32f2f] font-bold text-[14px] mt-0.5 font-din">{index}</span>
                ) : article.image ? (
                  <div className="w-[80px] h-[55px] bg-gray-200 shrink-0 overflow-hidden relative">
                     <img src={article.image} alt={article.title} className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300" />
                  </div>
                ) : null}
                <div>
                  <h3 className="text-[14px] font-bold leading-[1.2] text-[#111111] group-hover:text-[#ce1126] transition-colors font-din mt-0.5 line-clamp-3 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                    <a href={`/news/${article.slug || slugify(article.title)}`} className="block">
                      {article.title}
                    </a>
                  </h3>
                  <p className="text-[9px] uppercase tracking-[0.12em] text-gray-500 mt-1 font-author">
                    <span className="font-normal font-author">By </span>
                    <span className="font-bold font-author">{article.writer_name || "FLORIDA 24"}</span>
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
