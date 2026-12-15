import React from "react";
import { slugify } from "@/data/newsArticles";
import { getPublishedArticlesByCategory } from "@/lib/articleService";

export default async function UnitedStatesSection({ title = "UNITED STATES" }: { title?: string }) {
  const dbResult = await getPublishedArticlesByCategory("United States", 5, true, 1, false);
  const articles = [...(dbResult?.articles || [])];

  const mainStory = articles[0] || null;
  const sideSlots = [articles[1] || null, articles[2] || null, articles[3] || null, articles[4] || null];

  return (
    <section className="w-full bg-white mt-6 mb-6 font-sans">
      {/* Section Header */}
      <div className="w-full flex items-center mb-4">
        <h2 className="text-[12px] sm:text-[13px] font-black tracking-[0.14em] text-[#111111] uppercase font-din">
          {title}
        </h2>
      </div>

      {/* 2-Column Split: Left Featured Card (50%) + Right 4 Larger Stacked Horizontal Cards (50%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-stretch">
        {/* Left Featured Card */}
        {mainStory ? (
          <article className="lg:col-span-6 group cursor-pointer flex flex-col h-full">
            <a href={`/news/${mainStory.slug || slugify(mainStory.title)}`} className="block flex-1 flex flex-col">
              {mainStory.image && (
                <div className="aspect-[16/10] bg-gray-100 overflow-hidden mb-3.5">
                  <img
                    src={mainStory.image}
                    alt={mainStory.title}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                </div>
              )}
              <h3 className="text-[20px] sm:text-[23px] font-bold leading-[1.18] text-[#111111] group-hover:text-[#ce1126] transition-colors font-din line-clamp-3 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                {mainStory.title}
              </h3>
              {mainStory.deck && (
                <p className="mt-1.5 text-[12px] sm:text-[13px] leading-[1.4] text-gray-600 font-georgia-regular font-normal line-clamp-3 overflow-hidden text-ellipsis break-words">
                  {mainStory.deck}
                </p>
              )}
              <div className="mt-2 text-[10px] text-gray-500 font-bold uppercase tracking-wider font-author flex items-center gap-1.5">
                <span>{mainStory.read_time || "5 MINS READ"}</span>
                {mainStory.writer_name && (
                  <>
                    <span className="text-gray-300">•</span>
                    <span>
                      <span className="font-normal">By </span>
                      <span className="font-bold">{mainStory.writer_name.replace(/^BY\s+/i, "")}</span>
                    </span>
                  </>
                )}
              </div>
            </a>
          </article>
        ) : (
          <div className="lg:col-span-6 flex flex-col h-full border border-dashed border-gray-200 bg-gray-50/40 p-4">
            <div className="aspect-[16/10] bg-gray-100/80 mb-3.5 flex items-center justify-center">
              <span className="text-[10px] font-bold uppercase tracking-widest text-gray-300 font-din">
                {title} Lead Slot
              </span>
            </div>
            <div className="h-5 w-4/5 bg-gray-100/80 rounded-xs mb-2" />
            <div className="h-3.5 w-full bg-gray-100/60 rounded-xs" />
          </div>
        )}

        {/* Right 4 Larger Stacked Horizontal Cards */}
        <div className="lg:col-span-6 grid grid-rows-4 gap-4 h-full">
          {sideSlots.map((story, idx) =>
            story ? (
              <article key={story.id || idx} className="group cursor-pointer flex flex-col justify-center h-full">
                <a href={`/news/${story.slug || slugify(story.title)}`} className="flex gap-3.5 sm:gap-4 items-center w-full h-full">
                  {story.image && (
                    <div className="w-[155px] sm:w-[180px] lg:w-[195px] aspect-[16/10] bg-gray-100 flex-shrink-0 overflow-hidden">
                      <img
                        src={story.image}
                        alt={story.title}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h4 className="text-[15px] sm:text-[16px] lg:text-[17px] font-bold leading-[1.2] text-[#111111] group-hover:text-[#ce1126] transition-colors font-din line-clamp-2 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                      {story.title}
                    </h4>
                    {story.deck && (
                      <p className="mt-1 text-[11px] sm:text-[11.5px] leading-[1.35] text-gray-600 font-georgia-regular font-normal line-clamp-2 overflow-hidden text-ellipsis break-words">
                        {story.deck}
                      </p>
                    )}
                    <div className="mt-1.5 text-[9.5px] sm:text-[10px] text-gray-500 font-bold uppercase tracking-wide font-author flex items-center gap-1 whitespace-nowrap overflow-hidden">
                      <span className="shrink-0">{story.read_time || "6 MINS READ"}</span>
                      {story.writer_name && (
                        <>
                          <span className="text-gray-300 shrink-0">•</span>
                          <span className="truncate">
                            <span className="font-normal">By </span>
                            <span className="font-bold">{story.writer_name.replace(/^BY\s+/i, "")}</span>
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </a>
              </article>
            ) : (
              <div key={`empty-us-${idx}`} className="flex gap-3.5 sm:gap-4 items-center border border-dashed border-gray-200 bg-gray-50/40 p-2.5">
                <div className="w-[155px] sm:w-[180px] lg:w-[195px] aspect-[16/10] bg-gray-100/80 flex-shrink-0 flex items-center justify-center">
                  <span className="text-[9px] font-bold uppercase tracking-widest text-gray-300 font-din">
                    Slot {idx + 2}
                  </span>
                </div>
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 w-11/12 bg-gray-100/80 rounded-xs" />
                  <div className="h-2.5 w-2/3 bg-gray-100/60 rounded-xs" />
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </section>
  );
}
