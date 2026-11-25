import React from "react";
import { slugify } from "@/data/newsArticles";
import { getPublishedArticlesByCategory } from "@/lib/articleService";

export default async function UnitedStatesSection() {
  let dbResult = await getPublishedArticlesByCategory("United States", 3, false, 1, false);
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
          UNITED STATES
        </h2>
      </div>

      {/* 2-Column Split: 1 Large Left Card (approx 58%) + 2 Stacked Horizontal Cards Right (approx 42%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 divide-y lg:divide-y-0 lg:divide-x divide-gray-200">
        {/* Left Featured Card */}
        {mainStory && (
          <article className="lg:col-span-7 p-4 lg:p-6 group cursor-pointer flex flex-col justify-between">
            <a href={`/news/${mainStory.slug || slugify(mainStory.title)}`} className="block">
              <div className="aspect-[16/10] bg-gray-100 overflow-hidden mb-3">
                <img
                  src={mainStory.image || "https://images.unsplash.com/photo-1572949645841-094f3a9c4c94?auto=format&fit=crop&w=1200&q=80"}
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
              <span>{mainStory.read_time || "5 MINS READ"}</span>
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
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-[15px] sm:text-[16px] font-bold leading-[1.2] text-[#111111] group-hover:text-[#d32f2f] transition-colors font-din mb-2 line-clamp-3 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                    {story.title}
                  </h4>
                  {story.deck && (
                    <p className="text-[12px] leading-[1.35] text-gray-600 font-georgia-regular font-normal mb-2 line-clamp-2">
                      {story.deck}
                    </p>
                  )}
                  <div className="text-[9px] text-gray-400 font-bold uppercase tracking-wider font-author">
                    <span>{story.read_time || "6 MINS READ"}</span>
                    {story.writer_name && (
                      <>
                        <span className="mx-1.5">•</span>
                        <span className="font-normal">By </span>
                        <span className="font-bold">{story.writer_name}</span>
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
