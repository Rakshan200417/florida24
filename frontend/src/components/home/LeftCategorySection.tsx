import { getPublishedArticlesByCategory } from "@/lib/articleService";

export default async function LeftCategorySection({
  category,
  count = 3,
  offset = 0,
  showHeader = true,
}: {
  category: string;
  count?: number;
  offset?: number;
  showHeader?: boolean;
}) {
  const { articles: dbArticles } = await getPublishedArticlesByCategory(category, offset + count, true, 1, true);
  const slots = Array.from({ length: count }, (_, i) => dbArticles?.[offset + i] || null);

  return (
    <div className="w-full">
      {/* Header spanning 100% of column width from vertical border to vertical border */}
      {showHeader && (
        <div className="w-full flex items-center gap-2 px-3 lg:px-4 py-2.5 border-b border-gray-200">
          <h2 className="text-[12px] sm:text-[13px] font-black tracking-[0.14em] text-[#111111] uppercase font-din">
            {category}
          </h2>
        </div>
      )}
      <div className="w-full divide-y divide-gray-200">
        {slots.map((article: any, index: number) => {
          const slotNumber = offset + index + 1;
          if (!article) {
            return (
              <div key={`empty-left-${category}-${slotNumber}`} className="w-full px-3 lg:px-4 py-3.5">
                <div className="w-full aspect-[4/3] bg-gray-50 border border-dashed border-gray-200 mb-2 flex items-center justify-center">
                  <span className="text-[9px] font-bold uppercase tracking-widest text-gray-300 font-din">
                    {category} Slot {slotNumber}
                  </span>
                </div>
                <div className="h-3.5 w-5/6 bg-gray-100/80 rounded-xs mb-1.5" />
                <div className="h-2.5 w-1/3 bg-gray-100/60 rounded-xs" />
              </div>
            );
          }
          const desc = article.excerpt || article.deck || article.description || (article.content ? article.content.replace(/<[^>]*>/g, "").substring(0, 140) + "..." : "") || "";
          return (
            <div key={article.id} className="w-full px-3 lg:px-4 py-3.5">
              <a href={`/news/${article.slug}`} className="group cursor-pointer block">
                {article.image && (
                  <div className="w-full aspect-[4/3] bg-gray-200 mb-2 overflow-hidden">
                    <img src={article.image} alt={article.title} className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300" />
                  </div>
                )}
                <h3 className="text-[14px] sm:text-[14.5px] font-bold leading-[1.2] text-[#111111] group-hover:text-[#ce1126] transition-colors font-din mb-1 line-clamp-3 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                  {article.title}
                </h3>
                {index === 0 && desc && (
                  <p className="text-[13px] leading-[1.38] text-[#2c2c2c] font-georgia-regular font-normal my-1.5 line-clamp-3">
                    {desc}
                  </p>
                )}
                <p className="text-[9px] uppercase tracking-[0.12em] text-gray-500 mt-1 font-author">
                  <span className="font-normal font-author">By </span>
                  <span className="font-bold font-author">{article.writer_name}</span>
                </p>
              </a>
            </div>
          );
        })}
      </div>
    </div>
  );
}

