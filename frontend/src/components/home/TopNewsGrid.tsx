import React from "react";
import { slugify } from "@/data/newsArticles";
import SaveShareButtons from "@/components/common/SaveShareButtons";
import { getArticlesByPlacement } from "@/lib/articleService";

export default async function TopNewsGrid() {
  const dbArticles = await getArticlesByPlacement("Home - A+ Section", 4);
  const articles = [...(dbArticles || [])];

  const mainStory = articles[0] as any;
  const smallSlots = [articles[1] || null, articles[2] || null, articles[3] || null];
  const mainStoryDescription =
    mainStory?.excerpt ||
    mainStory?.deck ||
    mainStory?.description ||
    (mainStory?.content ? mainStory.content.replace(/<[^>]*>/g, "").substring(0, 160) + "..." : "") ||
    "";

  return (
    <div className="w-full font-sans">
      {/* Header spanning 100% of column width from vertical border to vertical border */}
      <div className="w-full flex items-center gap-2 px-4 lg:px-5 py-2.5 border-b border-gray-200">
        <h2 className="text-[12px] sm:text-[13px] font-black tracking-[0.14em] text-[#111111] uppercase font-din">
          TOP NEWS
        </h2>
      </div>

      <div className="w-full flex flex-col">
        {/* Main Article Slot */}
        {mainStory ? (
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
                  image={mainStory.image || ""}
                  category={mainStory.category || "News"}
                  byline={mainStory.writer_name}
                  size="sm"
                />
              </div>

              {mainStory.image && (
                <div className="relative w-full aspect-[16/10] overflow-hidden bg-gray-100 mb-2">
                  <img
                    src={mainStory.image}
                    alt={mainStory.title}
                    className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                </div>
              )}
            </a>
          </article>
        ) : (
          <div className="px-4 lg:px-5 pt-4 pb-4">
            <div className="border border-dashed border-gray-200 bg-gray-50/40 p-5">
              <div className="aspect-[16/10] w-full bg-gray-100/80 flex items-center justify-center mb-3">
                <span className="text-[10px] font-bold uppercase tracking-widest text-gray-300 font-din">
                  Top News Lead Slot
                </span>
              </div>
              <p className="text-xs text-gray-400 text-center">
                Awaiting published lead article for Home - A+ Section.
              </p>
            </div>
          </div>
        )}

        {/* Three smaller story slots side-by-side (always 3 slots) */}
        <div className="w-full border-t border-gray-200">
          <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-gray-200">
            {smallSlots.map((story, idx) =>
              story ? (
                <article key={story.id || idx} className="group cursor-pointer px-3.5 lg:px-4 py-3">
                  <a href={`/news/${story.slug || slugify(story.title)}`} className="block space-y-1.5">
                    {story.image && (
                      <div className="aspect-[16/10] overflow-hidden bg-gray-100">
                        <img
                          src={story.image}
                          alt={story.title}
                          className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      </div>
                    )}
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
              ) : (
                <div key={`empty-top-${idx}`} className="px-3.5 lg:px-4 py-3">
                  <div className="aspect-[16/10] bg-gray-50 border border-dashed border-gray-200 flex items-center justify-center mb-2">
                    <span className="text-[9px] font-bold uppercase tracking-widest text-gray-300 font-din">
                      Slot {idx + 2}
                    </span>
                  </div>
                  <div className="h-3 w-4/5 bg-gray-100/80 rounded-xs" />
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

