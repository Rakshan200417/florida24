import React from "react";
import { slugify } from "@/data/newsArticles";
import { getPublishedArticlesByCategory } from "@/lib/articleService";

export default async function EuropeSection() {
  let dbResult = await getPublishedArticlesByCategory("Europe", 3, false, 1, false);
  let dbArticles = dbResult?.articles || [];

  const fallbackArticles = [
    {
      id: 781,
      title: "Macron moves to 'trap' successors with new budget rule",
      deck: "The French president introduces strict multi-year spending ceilings aimed at binding future coalition governments.",
      writer_name: "Sarah Jenkins",
      read_time: "3 MINS READ",
      image: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80",
      category: "Europe"
    },
    {
      id: 782,
      title: "Global left rallies in Paris to make 'not so radical' case for taxing billionaires",
      deck: "Economists and parliamentary delegates propose unified cross-border wealth levies ahead of the G20 fiscal summit.",
      writer_name: "Michael Chang",
      read_time: "7 MINS READ",
      image: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=800&q=80",
      category: "Europe"
    },
    {
      id: 783,
      title: "French billionaire hunter takes fight global after California tax defeat",
      deck: "Advocacy organizations pivot toward multilateral European tax harmonization protocols.",
      writer_name: "Elena Rostova",
      read_time: "6 MINS READ",
      image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80",
      category: "Europe"
    }
  ] as any[];

  let articles = [...(dbArticles || [])];
  let fallbackIndex = 0;
  while (articles.length < 3 && fallbackIndex < fallbackArticles.length) {
    articles.push(fallbackArticles[fallbackIndex]);
    fallbackIndex++;
  }

  const mainStory = articles[0];
  const sideStories = articles.slice(1, 3);

  return (
    <section className="w-full bg-white border border-gray-200 mt-6 font-sans">
      {/* Header spanning full table width */}
      <div className="w-full flex items-center px-4 lg:px-5 py-2.5 border-b border-gray-200">
        <h2 className="text-[10px] font-black tracking-[0.14em] text-[#111111] uppercase font-din">
          EUROPE
        </h2>
      </div>

      {/* 2-Column Split matching Image 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 divide-y lg:divide-y-0 lg:divide-x divide-gray-200">
        {/* Left Featured Card */}
        {mainStory && (
          <article className="lg:col-span-7 p-4 lg:p-6 group cursor-pointer flex flex-col justify-between">
            <a href={`/news/${mainStory.slug || slugify(mainStory.title)}`} className="block">
              <div className="aspect-[16/10] bg-gray-100 overflow-hidden mb-3">
                <img
                  src={mainStory.image || "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80"}
                  alt={mainStory.title}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                />
              </div>
              <h3 className="text-[20px] sm:text-[23px] font-bold leading-[1.14] text-[#111111] group-hover:text-[#d32f2f] transition-colors font-din mb-2 line-clamp-3 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                {mainStory.title}
              </h3>
              {mainStory.deck && (
                <p className="text-[13.5px] sm:text-[14px] leading-[1.4] text-[#2c2c2c] font-georgia-regular font-normal mb-2.5 line-clamp-3">
                  {mainStory.deck}
                </p>
              )}
            </a>
            <div className="mt-2 text-[10px] text-gray-500 font-bold uppercase tracking-wider font-author">
              <span>{mainStory.read_time || "3 MINS READ"}</span>
              {mainStory.writer_name && (
                <>
                  <span className="mx-1.5">•</span>
                  <span className="font-normal">By </span>
                  <span className="font-bold">{mainStory.writer_name}</span>
                </>
              )}
            </div>
          </article>
        )}

        {/* Right Stacked Horizontal Cards */}
        <div className="lg:col-span-5 flex flex-col divide-y divide-gray-200">
          {sideStories.map((story, idx) => (
            <article key={story.id || idx} className="p-4 lg:p-5 flex-1 flex flex-col justify-center group cursor-pointer">
              <a href={`/news/${story.slug || slugify(story.title)}`} className="flex gap-4 items-start">
                <div className="w-[120px] sm:w-[140px] aspect-[4/3] bg-gray-100 flex-shrink-0 overflow-hidden">
                  <img
                    src={story.image || `https://picsum.photos/seed/${story.id}/600/450`}
                    alt={story.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-[14.5px] sm:text-[15.5px] font-bold leading-[1.2] text-[#111111] group-hover:text-[#d32f2f] transition-colors font-din line-clamp-3 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                    {story.title}
                  </h4>
                  {story.deck && (
                    <p className="text-[12.5px] leading-[1.35] text-[#444444] font-georgia-regular font-normal mt-1 line-clamp-2 hidden sm:block">
                      {story.deck}
                    </p>
                  )}
                  <div className="mt-2 text-[9.5px] text-gray-500 font-bold uppercase tracking-wider font-author">
                    <span>{story.read_time || "6 MINS READ"}</span>
                  </div>
                </div>
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
