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

  if (!articles || articles.length === 0) {
    articles = [];
  }
  
  if (articles.length < 4) {
    const fallbackArticles = [
      { id: 801, title: `Mock article 1 for ${category}`, slug: 'mock-1', image: `https://picsum.photos/seed/${category}1/800/600` },
      { id: 802, title: `Mock article 2 for ${category}`, slug: 'mock-2', image: `https://picsum.photos/seed/${category}2/800/600` },
      { id: 803, title: `Mock article 3 for ${category}`, slug: 'mock-3', image: `https://picsum.photos/seed/${category}3/800/600` },
      { id: 804, title: `Mock article 4 for ${category}`, slug: 'mock-4', image: `https://picsum.photos/seed/${category}4/800/600` },
    ] as any;
    
    let fallbackIndex = 0;
    while (articles.length < 4 && fallbackIndex < fallbackArticles.length) {
      articles.push(fallbackArticles[fallbackIndex]);
      fallbackIndex++;
    }
  }

  return (
    <div className="w-full">
      {/* Header spanning 100% of column width from vertical border to vertical border */}
      <div className="w-full flex items-center gap-2 px-3 lg:px-4 py-2.5 border-b border-gray-200">
        <h2 className="text-[12px] sm:text-[13px] font-black tracking-[0.14em] text-[#111111] uppercase font-din">
          {isMostRead ? "MOST READ" : category}
        </h2>
      </div>
      
      <div className="w-full divide-y divide-gray-200">
        {isMostRead && articles.length > 0 && (
          <div className="w-full px-3 lg:px-4 py-3">
            <a href={`/news/${articles[0].slug || slugify(articles[0].title)}`} className="group cursor-pointer block">
              <div className="w-full aspect-video bg-gray-200 mb-2 overflow-hidden">
                <img src={articles[0].image || `https://picsum.photos/seed/${articles[0].id}/800/600`} alt={articles[0].title} className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300" />
              </div>
              <h3 className="text-[14.5px] font-bold leading-[1.2] text-[#111111] group-hover:text-[#ce1126] transition-colors font-din mb-1 line-clamp-3 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                {articles[0].title}
              </h3>
              {(articles[0].deck || articles[0].excerpt || articles[0].description) && (
                <p className="text-[13px] leading-[1.38] text-[#2c2c2c] font-georgia-regular font-normal my-1.5 line-clamp-3">
                  {articles[0].deck || articles[0].excerpt || articles[0].description}
                </p>
              )}
              <p className="text-[9px] uppercase tracking-[0.12em] text-gray-500 mt-1 font-author">
                <span className="font-normal font-author">By </span>
                <span className="font-bold font-author">{articles[0].writer_name || "FLORIDA 24"}</span>
              </p>
            </a>
          </div>
        )}

        {articles.map((article: any, index: number) => {
          if (isMostRead && index === 0) return null; // Skip first item for most read as it is featured above

          return (
            <div key={article.id} className="w-full px-3 lg:px-4 py-3">
              <div className="flex gap-4 group cursor-pointer items-start">
                {isMostRead ? (
                  <span className="text-[#d32f2f] font-bold text-[14px] mt-0.5">{index}</span>
                ) : (
                  <div className="w-[80px] h-[55px] bg-gray-200 shrink-0 overflow-hidden relative">
                     <img src={article.image || `https://picsum.photos/seed/${article.id}/800/600`} alt={article.title} className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300" />
                  </div>
                )}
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
