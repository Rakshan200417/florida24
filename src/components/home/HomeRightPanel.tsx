import React from "react";
import { slugify } from "@/data/newsArticles";
import { getArticlesByPlacement } from "@/lib/articleService";
import AdvertisementSlot from "@/components/common/AdvertisementSlot";

export default async function HomeRightPanel() {
  let dbArticles = await getArticlesByPlacement("Home - Right Panel", 4);

  const fallbackArticles = [
      { id: 997, title: "Trump threatens to impose 'serious tariffs' on Europe if Canada joins EU as associate member", slug: "trump-threatens-tariffs", writer_name: "JALEN BECKFORD", image: "https://picsum.photos/seed/6/800/600" },
      { id: 998, title: "House passes Russia sanctions bill, handing Trump more leverage against Moscow", slug: "house-passes-russia-sanctions", writer_name: "WRITER" },
      { id: 999, title: "House passes Russia sanctions bill, handing Trump more leverage against Moscow 2", slug: "house-passes-russia-sanctions-2", writer_name: "GISELLE RUBIYYIH EWING", deck: "The vote ends a nearly two-year pause in Ukraine assistance from Congress." },
      { id: 1000, title: "House overwhelmingly passes bill to shield ratepayers from data centers", slug: "house-overwhelmingly-passes-bill", writer_name: "MICO PORTUONDO AND AMELIA DAVIDSON" }
  ] as any[];

  let articles = [...(dbArticles || [])];
  
  let fallbackIndex = 0;
  while (articles.length < 4 && fallbackIndex < fallbackArticles.length) {
    articles.push(fallbackArticles[fallbackIndex]);
    fallbackIndex++;
  }

  const mainStory = articles[0];
  const story2 = articles[1];
  const story3 = articles[2];
  const story4 = articles[3];

  return (
    <div className="w-full xl:sticky xl:top-[80px] xl:self-start font-sans">
      <div className="w-full divide-y divide-gray-200">
        {/* Article 1 */}
        {mainStory && (
          <div className="w-full px-4 lg:px-5 py-3.5">
            <a href={`/news/${mainStory.slug || slugify(mainStory.title)}`} className="group cursor-pointer block">
              <div className="w-full aspect-video bg-gray-200 mb-2.5 overflow-hidden">
                <img src={mainStory.image || `https://picsum.photos/seed/${mainStory.id}/800/600`} alt={mainStory.title} className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300" />
              </div>
              <h3 className="text-[15px] sm:text-[16px] font-bold leading-[1.18] tracking-[-0.015em] text-[#111111] group-hover:text-[#d32f2f] transition-colors mb-1.5 font-din line-clamp-3 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                {mainStory.title}
              </h3>
              <div className="text-[10px] text-gray-500 uppercase tracking-[0.12em] font-author">
                <span className="font-normal font-author">By </span>
                <span className="font-bold font-author">{mainStory.writer_name}</span>
              </div>
            </a>
          </div>
        )}

        {/* Article 2 */}
        {story2 && (
          <div className="w-full px-4 lg:px-5 py-3.5">
            <a href={`/news/${story2.slug || slugify(story2.title)}`} className="group cursor-pointer block">
              <h3 className="text-[15px] sm:text-[16px] font-bold leading-[1.2] text-[#111111] group-hover:text-[#d32f2f] transition-colors font-din line-clamp-3 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                {story2.title}
              </h3>
              {story2.writer_name && (
                <div className="text-[9.5px] text-gray-400 uppercase tracking-[0.12em] font-author mt-1">
                  <span className="font-normal font-author">By </span>
                  <span className="font-bold font-author">{story2.writer_name}</span>
                </div>
              )}
            </a>
          </div>
        )}
        
        {/* Last 2 Articles + Ad 01 */}
        <div className="w-full lg:max-xl:sticky lg:max-xl:top-[80px] lg:max-xl:self-start lg:max-xl:z-10 bg-white divide-y divide-gray-200">
          {story3 && (
            <div className="w-full px-4 lg:px-5 py-3.5">
              <a href={`/news/${story3.slug || slugify(story3.title)}`} className="group cursor-pointer block">
                <h3 className="text-[15px] sm:text-[16px] font-bold leading-[1.2] text-[#111111] group-hover:text-[#d32f2f] transition-colors mb-1.5 font-din line-clamp-3 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                  {story3.title}
                </h3>
                <div className="text-[10px] text-gray-500 uppercase tracking-[0.12em] font-author">
                  <span className="font-normal font-author">By </span>
                  <span className="font-bold font-author">{story3.writer_name}</span>
                </div>
              </a>
            </div>
          )}

          {story4 && (
            <div className="w-full px-4 lg:px-5 py-3.5">
              <a href={`/news/${story4.slug || slugify(story4.title)}`} className="group cursor-pointer block">
                <h3 className="text-[15px] sm:text-[16px] font-bold leading-[1.2] text-[#111111] group-hover:text-[#d32f2f] transition-colors mb-1.5 font-din line-clamp-3 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                  {story4.title}
                </h3>
                <div className="text-[10px] text-gray-500 uppercase tracking-[0.12em] font-author">
                  <span className="font-normal font-author">By </span>
                  <span className="font-bold font-author">{story4.writer_name}</span>
                </div>
              </a>
            </div>
          )}

          {/* Ad 01 pinned right below the last 2 articles */}
          <div className="w-full px-4 lg:px-5 py-3.5 flex justify-center">
            <AdvertisementSlot variant="square" dimensions="300 x 250" label="Ad 01" className="!my-0" />
          </div>
        </div>
      </div>
    </div>
  );
}
