import { getPublishedArticlesByCategory } from "@/lib/articleService";

export default async function MainCategorySection({ category, count = 7 }: { category: string, count?: number }) {
  let { articles } = await getPublishedArticlesByCategory(category, count, true, 1, true);

  if (!articles || articles.length === 0) {
    articles = [];
  }
  
  if (articles.length < count) {
    const fallbackArticles = Array.from({ length: count }).map((_, i) => ({
      id: 900 + i + 1,
      slug: `mock-${category.toLowerCase().replace(/\s+/g, '-')}-${i + 1}`,
      title: `New developments in ${category} shake the industry ${i + 1}`,
      writer_name: 'Writer',
      image: `https://picsum.photos/seed/${category}${i + 1}/800/600`,
      deck: `Key policy shifts and emerging market dynamics in ${category} continue to shape national outlook and stakeholder decisions.`
    })) as any[];
    
    let fallbackIndex = 0;
    while (articles.length < count && fallbackIndex < fallbackArticles.length) {
      articles.push(fallbackArticles[fallbackIndex]);
      fallbackIndex++;
    }
  }

  const isWorld = category.toLowerCase() === "world";
  const mainArticle = articles[0] as any;
  const sideArticles = (isWorld ? articles : articles.slice(1, count)).slice(0, 6);

  const mainStoryDescription =
    mainArticle?.excerpt ||
    mainArticle?.deck ||
    mainArticle?.description ||
    (mainArticle?.content ? mainArticle.content.replace(/<[^>]*>/g, "").substring(0, 160) + "..." : "") ||
    `Key policy shifts and emerging market dynamics in ${category} continue to shape national outlook and stakeholder decisions.`;

  return (
    <div className="w-full">
      {/* Header spanning 100% of column width from vertical border to vertical border */}
      <div className="w-full flex items-center gap-2 px-4 lg:px-5 py-2.5 border-b border-gray-200">
        <h2 className="text-[12px] sm:text-[13px] font-black tracking-[0.14em] text-[#111111] uppercase font-din">
          {category}
        </h2>
      </div>

      {!isWorld && mainArticle && (
        <div className="w-full border-b border-gray-200">
          <div className="px-4 lg:px-5 pt-3.5 pb-4">
            <a href={`/news/${mainArticle.slug}`} className="group cursor-pointer block">
              <div className="w-full aspect-[16/9] bg-gray-200 mb-2.5 overflow-hidden">
                <img src={mainArticle.image || `https://picsum.photos/seed/${mainArticle.id}/800/600`} alt={category} className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300" />
              </div>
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
          </div>
        </div>
      )}

      {sideArticles.length > 0 && (
        <div className="w-full divide-y divide-gray-200">
          {sideArticles.map(article => (
            <div key={article.id} className="w-full px-3.5 lg:px-4 py-3">
              <a href={`/news/${article.slug}`} className="group cursor-pointer flex gap-3">
                <div className="w-[95px] sm:w-[105px] aspect-[4/3] bg-gray-200 shrink-0 overflow-hidden">
                  <img src={article.image || `https://picsum.photos/seed/${article.id}/800/600`} alt="News" className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300" />
                </div>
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
          ))}
        </div>
      )}
    </div>
  );
}

