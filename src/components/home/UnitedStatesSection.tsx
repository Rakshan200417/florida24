import React from "react";
import { slugify } from "@/data/newsArticles";
import { getPublishedArticlesByCategory } from "@/lib/articleService";

export default async function UnitedStatesSection({ title = "UNITED STATES" }: { title?: string }) {
  let dbResult = await getPublishedArticlesByCategory("United States", 5, true, 1, false);
  let dbArticles = dbResult?.articles || [];

  const fallbackArticles = [
    {
      id: 791,
      title: "JD Vance played a central role in Jensen Huang's return to Nvidia, White House allies say",
      deck: "Senior administration officials describe behind-the-scenes negotiations aligning semiconductor leadership with national industrial initiatives.",
      writer_name: "Rakshan",
      read_time: "5 MINS READ",
      image: "https://images.unsplash.com/photo-1572949645841-094f3a9c4c94?auto=format&fit=crop&w=1200&q=80",
      category: "United States"
    },
    {
      id: 792,
      title: "How Trump officials and Big Oil outwitted Brussels to delay an EU climate law",
      deck: "Diplomatic lobbying efforts slowed regulatory phase-ins for cross-border energy tariffs.",
      writer_name: "Sarah Jenkins",
      read_time: "10 MINS READ",
      image: "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=800&q=80",
      category: "United States"
    },
    {
      id: 793,
      title: "Trump says he spoke directly with Nvidia board over Huang return",
      deck: "The discussion centered on expanding domestic AI foundry capacity and supply chain resilience.",
      writer_name: "Michael Chang",
      read_time: "6 MINS READ",
      image: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=800&q=80",
      category: "United States"
    },
    {
      id: 794,
      title: "Senate advances bipartisan infrastructure bill targeting southeastern grid resilience",
      deck: "Federal lawmakers finalize multi-year funding allocations for coastal energy and transit upgrades.",
      writer_name: "Elena Rostova",
      read_time: "4 MINS READ",
      image: "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=800&q=80",
      category: "United States"
    },
    {
      id: 795,
      title: "Federal aviation regulators unveil next-generation coastal airspace modernization plan",
      deck: "Upgraded satellite routing aims to cut peak flight delays across Florida and East Coast hubs.",
      writer_name: "David Chen",
      read_time: "5 MINS READ",
      image: "https://images.unsplash.com/photo-1521790797524-b2497295b8a0?auto=format&fit=crop&w=800&q=80",
      category: "United States"
    }
  ] as any[];

  let articles = [...(dbArticles || [])];
  let fallbackIndex = 0;
  while (articles.length < 5 && fallbackIndex < fallbackArticles.length) {
    articles.push(fallbackArticles[fallbackIndex]);
    fallbackIndex++;
  }

  const mainStory = articles[0];
  const sideStories = articles.slice(1, 5);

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
        {mainStory && (
          <article className="lg:col-span-6 group cursor-pointer flex flex-col h-full">
            <a href={`/news/${mainStory.slug || slugify(mainStory.title)}`} className="block flex-1 flex flex-col">
              <div className="aspect-[16/10] bg-gray-100 overflow-hidden mb-3.5">
                <img
                  src={mainStory.image || "https://images.unsplash.com/photo-1572949645841-094f3a9c4c94?auto=format&fit=crop&w=1200&q=80"}
                  alt={mainStory.title}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                />
              </div>
              <h3 className="text-[20px] sm:text-[23px] font-bold leading-[1.18] text-[#111111] group-hover:text-[#ce1126] transition-colors font-din line-clamp-3 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                {mainStory.title}
              </h3>
              {mainStory.deck && (
                <p className="mt-2 text-[13.5px] sm:text-[14.5px] leading-[1.45] text-gray-600 font-georgia-regular font-normal line-clamp-3 overflow-hidden text-ellipsis break-words">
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
        )}

        {/* Right 4 Larger Stacked Horizontal Cards */}
        <div className="lg:col-span-6 grid grid-rows-4 gap-4 h-full">
          {sideStories.map((story, idx) => (
            <article key={story.id || idx} className="group cursor-pointer flex flex-col justify-center h-full">
              <a href={`/news/${story.slug || slugify(story.title)}`} className="flex gap-3.5 sm:gap-4 items-center w-full h-full">
                <div className="w-[155px] sm:w-[180px] lg:w-[195px] aspect-[16/10] bg-gray-100 flex-shrink-0 overflow-hidden">
                  <img
                    src={story.image || `https://picsum.photos/seed/${story.id}/600/450`}
                    alt={story.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-[15px] sm:text-[16px] lg:text-[17px] font-bold leading-[1.2] text-[#111111] group-hover:text-[#ce1126] transition-colors font-din line-clamp-2 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                    {story.title}
                  </h4>
                  {story.deck && (
                    <p className="mt-1 text-[12px] sm:text-[12.5px] leading-[1.35] text-gray-600 font-georgia-regular font-normal line-clamp-2 overflow-hidden text-ellipsis break-words">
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
          ))}
        </div>
      </div>
    </section>
  );
}
