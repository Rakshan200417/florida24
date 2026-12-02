import { getPublishedArticlesByCategory } from "@/lib/articleService";

export default async function LeftCategorySection({ category, count = 3 }: { category: string; count?: number }) {
  let { articles } = await getPublishedArticlesByCategory(category, count, true, 1, true);

  if (!articles || articles.length === 0) {
    const mockList = [
      { id: 901, slug: 'mock-1', title: `${category} initiatives spark debate in Congress`, writer_name: 'FLORIDA 24 STAFF', image: `https://picsum.photos/seed/${category}left1/800/600` },
      { id: 902, slug: 'mock-2', title: `New bill introduced regarding ${category}`, writer_name: 'JOHN DOE', image: `https://picsum.photos/seed/${category}left2/800/600` },
      { id: 903, slug: 'mock-3', title: `State-level ${category} reforms take shape`, writer_name: 'JANE SMITH', image: `https://picsum.photos/seed/${category}left3/800/600` }
    ];
    articles = mockList.slice(0, count) as any;
  } else if (articles.length > count) {
    articles = articles.slice(0, count);
  }

  return (
    <div className="w-full">
      {/* Header spanning 100% of column width from vertical border to vertical border */}
      <div className="w-full flex items-center gap-2 px-3 lg:px-4 py-2.5 border-b border-gray-200">
        <h2 className="text-[12px] sm:text-[13px] font-black tracking-[0.14em] text-[#111111] uppercase font-din">
          {category}
        </h2>
      </div>
      <div className="w-full divide-y divide-gray-200">
        {articles.map((article: any, index: number) => {
          const desc = article.excerpt || article.deck || article.description || (article.content ? article.content.replace(/<[^>]*>/g, "").substring(0, 140) + "..." : "") || "Key regulatory developments and policy decisions reshape operational horizons across the industry.";
          return (
            <div key={article.id} className="w-full px-3 lg:px-4 py-3.5">
              <a href={`/news/${article.slug}`} className="group cursor-pointer block">
                <div className="w-full aspect-[4/3] bg-gray-200 mb-2 overflow-hidden">
                  <img src={article.image || `https://picsum.photos/seed/${article.id}/800/600`} alt="News" className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300" />
                </div>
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

