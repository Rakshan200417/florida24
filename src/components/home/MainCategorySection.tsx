import { getPublishedArticlesByCategory } from "@/lib/articleService";

export default async function MainCategorySection({ category, count = 4 }: { category: string, count?: number }) {
  let { articles } = await getPublishedArticlesByCategory(category, count, true, 1, true);

  if (!articles || articles.length === 0) {
    articles = [];
  }
  
  if (articles.length < count) {
    const fallbackArticles = Array.from({ length: count }).map((_, i) => ({
      id: 900 + i + 1,
      slug: `mock-${i + 1}`,
      title: `New developments in ${category} shake the industry ${i + 1}`,
      writer_name: 'Writer',
      image: `https://picsum.photos/seed/${category}${i + 1}/800/600`
    })) as any[];
    
    let fallbackIndex = 0;
    while (articles.length < count && fallbackIndex < fallbackArticles.length) {
      articles.push(fallbackArticles[fallbackIndex]);
      fallbackIndex++;
    }
  }

  const isWorld = category.toLowerCase() === "world";
  const mainArticle = articles[0];
  const sideArticles = isWorld ? articles : articles.slice(1, count);

  return (
    <div className="w-full">
      {/* Header spanning 100% of column width from vertical border to vertical border */}
      <div className="w-full flex items-center gap-2 px-4 lg:px-5 py-2.5 border-b border-gray-200">
        <span className="w-2.5 h-2.5 rounded-full border-2 border-[#d32f2f] bg-transparent inline-block"></span>
        <h2 className="text-[9.5px] font-black tracking-[0.14em] text-[#222222] uppercase font-sans">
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
              <h3 className="text-[20px] sm:text-[22px] font-bold leading-[1.15] tracking-[-0.015em] text-[#111111] group-hover:text-[#d32f2f] transition-colors mb-1 font-sans line-clamp-2 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                {mainArticle.title}
              </h3>
              <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-gray-500 mt-1 font-author">
                BY {mainArticle.writer_name}
              </p>
            </a>
          </div>
        </div>
      )}

      {sideArticles.length > 0 && (
        <div className="w-full divide-y divide-gray-200">
          {sideArticles.map(article => (
            <div key={article.id} className="w-full px-4 lg:px-5 py-3">
              <a href={`/news/${article.slug}`} className="group cursor-pointer flex gap-3">
                <div className="w-[120px] aspect-video bg-gray-200 shrink-0 overflow-hidden">
                  <img src={article.image || `https://picsum.photos/seed/${article.id}/800/600`} alt="News" className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300" />
                </div>
                <div>
                  <h3 className="text-[14px] sm:text-[14.5px] font-bold leading-[1.2] text-[#111111] group-hover:text-[#d32f2f] transition-colors font-sans mb-1 line-clamp-2 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                    {article.title}
                  </h3>
                  <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-gray-500 mt-1 font-author">
                    BY {article.writer_name}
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

