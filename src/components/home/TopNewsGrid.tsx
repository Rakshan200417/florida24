import React from "react";
import { slugify } from "@/data/newsArticles";
import SaveShareButtons from "@/components/common/SaveShareButtons";
import { getArticlesByPlacement } from "@/lib/articleService";

export default async function TopNewsGrid() {
  let dbArticles = await getArticlesByPlacement("Home - A+ Section", 4);

  const fallbackArticles = [
      {
        id: 991,
        title: "‘Don’t take this one for granted’: New Hampshire Democrats brace for a tough Senate race",
        slug: "dont-take-this-one-for-granted",
        writer_name: "LISA KASHINSKY",
        category: "Congress",
        image: "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=1400&q=80",
        deck: "Sweeping rules would prohibit algorithmic profiling of teenage consumers and impose mandatory third-party audit standards across national digital platforms."
      },
      { id: 992, title: "Susan Collins says the White House has ‘underestimated’ impact of Canada tariffs", slug: "susan-collins-tariffs", writer_name: "WRITER", category: "Congress", image: "https://images.unsplash.com/photo-1572949645841-094f3a9c4c94?auto=format&fit=crop&w=1200&q=80" },
      { id: 993, title: "Trump hits back at Canada with import bans, more tariff hikes", slug: "trump-canada-bans", writer_name: "WRITER", category: "Economy", image: "https://images.unsplash.com/photo-1493246507139-91e8fad9978e?auto=format&fit=crop&w=1200&q=80" },
      { id: 994, title: "‘Very Hard to See How This Ends’", slug: "hard-to-see-how-this-ends", writer_name: "WRITER", category: "World", image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80" }
  ] as any[];

  let articles = [...(dbArticles || [])];
  
  let fallbackIndex = 0;
  while (articles.length < 4 && fallbackIndex < fallbackArticles.length) {
    articles.push(fallbackArticles[fallbackIndex]);
    fallbackIndex++;
  }

  const mainStory = articles[0] as any;
  const smallStories = articles.slice(1, 4) as any[];
  const mainStoryDescription =
    mainStory?.excerpt ||
    mainStory?.deck ||
    mainStory?.description ||
    (mainStory?.content ? mainStory.content.replace(/<[^>]*>/g, "").substring(0, 160) + "..." : "") ||
    "Sweeping rules would prohibit algorithmic profiling of teenage consumers and impose mandatory third-party audit standards across national digital platforms.";

  return (
    <div className="w-full font-sans">
      {/* Header spanning 100% of column width from vertical border to vertical border */}
      <div className="w-full flex items-center gap-2 px-4 lg:px-5 py-2.5 border-b border-gray-200">
        <h2 className="text-[12px] sm:text-[13px] font-black tracking-[0.14em] text-[#111111] uppercase font-din">
          TOP NEWS
        </h2>
      </div>

      <div className="w-full flex flex-col">
        {/* Main Article with inner padding */}
        {mainStory && (
          <article className="group cursor-pointer px-4 lg:px-5 pt-3 pb-2">
            <a href={`/news/${mainStory.slug || slugify(mainStory.title)}`} className="block">
              <h1 className="text-[24px] sm:text-[30px] lg:text-[36px] font-bold leading-[1.1] tracking-[-0.025em] text-[#111111] group-hover:text-[#ce1126] transition-colors duration-150 mb-2 font-din line-clamp-3 overflow-hidden text-ellipsis break-words [word-break:break-word] pb-1.5">
                {mainStory.title}
              </h1>

              {/* Description comes under the Title in Georgia Regular */}
              {mainStoryDescription && (
                <p className="text-[14px] sm:text-[15px] lg:text-[15.5px] leading-[1.4] text-[#2c2c2c] font-georgia-regular font-normal mb-1 line-clamp-3">
                  {mainStoryDescription}
                </p>
              )}

              {/* Author name comes under the description in Encercle Sans Cir */}
              <div className="flex items-center justify-between mb-3">
                <p className="text-[10px] text-gray-500 uppercase tracking-[0.14em] font-author">
                  <span className="font-normal font-author">By </span>
                  <span className="font-bold font-author">{mainStory.writer_name}</span>
                </p>
                <SaveShareButtons
                  title={mainStory.title}
                  slug={mainStory.slug || slugify(mainStory.title)}
                  image={mainStory.image || `https://picsum.photos/seed/${mainStory.id}/1400/800`}
                  category={mainStory.category || "News"}
                  byline={mainStory.writer_name}
                  size="sm"
                />
              </div>

              <div className="relative w-full aspect-[16/10] overflow-hidden bg-gray-100 mb-2">
                <img
                  src={mainStory.image || `https://picsum.photos/seed/${mainStory.id}/1400/800`}
                  alt="Main story"
                  className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                />
              </div>
            </a>
          </article>
        )}

        {/* Three smaller stories side-by-side with border-t touching both vertical borders */}
        {smallStories.length > 0 && (
          <div className="w-full border-t border-gray-200">
            <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-gray-200">
              {smallStories.map((story) => (
                <article key={story.id} className="group cursor-pointer px-3.5 lg:px-4 py-3">
                  <a href={`/news/${story.slug || slugify(story.title)}`} className="block space-y-1.5">
                    <div className="aspect-[16/10] overflow-hidden bg-gray-100">
                      <img
                        src={story.image || `https://picsum.photos/seed/${story.id}/800/600`}
                        alt={story.title}
                        className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    </div>
                    <h3 className="text-[13px] lg:text-[13.5px] font-bold leading-[1.18] tracking-[-0.01em] text-[#111111] group-hover:text-[#ce1126] transition-colors font-din line-clamp-3 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                      {story.title}
                    </h3>
                    {story.writer_name && (
                      <p className="text-[9px] text-gray-400 uppercase tracking-[0.12em] font-author">
                        <span className="font-normal font-author">By </span>
                        <span className="font-bold font-author">{story.writer_name}</span>
                      </p>
                    )}
                  </a>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

