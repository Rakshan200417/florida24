import React from "react";
import { slugify } from "@/data/newsArticles";
import { getPublishedArticlesByCategory } from "@/lib/articleService";

export default async function EuropeSection({ title = "EUROPE" }: { title?: string }) {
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
    <section className="w-full bg-white mt-6 mb-6 font-sans">
      {/* Section Header */}
      <div className="w-full flex items-center mb-4">
        <h2 className="text-[12px] sm:text-[13px] font-black tracking-[0.14em] text-[#111111] uppercase font-din">
          {title}
        </h2>
      </div>

      {/* 2-Column Split: Left Featured Card (approx 58%) + Right 2 Equal Half-Length Cards (approx 42%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* Left Featured Card */}
        {mainStory && (
          <article className="lg:col-span-7 group cursor-pointer flex flex-col h-full">
            <a href={`/news/${mainStory.slug || slugify(mainStory.title)}`} className="block flex-1 flex flex-col">
              <div className="aspect-[16/10] bg-gray-100 overflow-hidden mb-3">
                <img
                  src={mainStory.image || "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80"}
                  alt={mainStory.title}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                />
              </div>
              <h3 className="text-[22px] sm:text-[25px] font-bold leading-[1.15] text-[#111111] group-hover:text-[#ce1126] transition-colors font-din line-clamp-3 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                {mainStory.title}
              </h3>
            </a>
          </article>
        )}

        {/* Right Stacked Horizontal Cards - Each equally takes half length of the left article */}
        <div className="lg:col-span-5 grid grid-rows-2 gap-4 lg:gap-6 h-full">
          {sideStories.map((story, idx) => (
            <article key={story.id || idx} className="group cursor-pointer flex flex-col justify-center h-full">
              <a href={`/news/${story.slug || slugify(story.title)}`} className="flex gap-4 sm:gap-5 items-center">
                <div className="w-[160px] sm:w-[190px] lg:w-[215px] aspect-[16/10] bg-gray-100 flex-shrink-0 overflow-hidden">
                  <img
                    src={story.image || `https://picsum.photos/seed/${story.id}/600/450`}
                    alt={story.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-[16px] sm:text-[17.5px] lg:text-[18.5px] font-bold leading-[1.22] text-[#111111] group-hover:text-[#ce1126] transition-colors font-din line-clamp-3 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                    {story.title}
                  </h4>
                  <div className="mt-2 text-[10px] text-gray-500 font-bold uppercase tracking-wider font-author">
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
