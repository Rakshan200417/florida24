import React from "react";
import { slugify } from "@/data/newsArticles";
import { getArticlesByPlacement } from "@/lib/articleService";
import AdvertisementSlot from "@/components/common/AdvertisementSlot";

export default async function HomeRightPanel() {
  const dbArticles = await getArticlesByPlacement("Home - Right Panel", 4);
  const articles = [...(dbArticles || [])];

  const mainStory = articles[0];
  const story2 = articles[1];
  const story3 = articles[2];
  const story4 = articles[3];

  return (
    <div className="w-full xl:sticky xl:top-[80px] xl:self-start font-sans">
      <div className="w-full divide-y divide-gray-200">
        {/* Article 1 */}
        {mainStory ? (
          <div className="w-full px-4 lg:px-5 py-3.5">
            <a href={`/news/${mainStory.slug || slugify(mainStory.title)}`} className="group cursor-pointer block">
              {mainStory.image && (
                <div className="w-full aspect-video bg-gray-200 mb-2.5 overflow-hidden">
                  <img src={mainStory.image} alt={mainStory.title} className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300" />
                </div>
              )}
              <h3 className="text-[15px] sm:text-[16px] font-bold leading-[1.18] tracking-[-0.015em] text-[#111111] group-hover:text-[#ce1126] transition-colors mb-1.5 font-din line-clamp-3 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                {mainStory.title}
              </h3>
              <div className="text-[10px] text-gray-500 uppercase tracking-[0.12em] font-author">
                <span className="font-normal font-author">By </span>
                <span className="font-bold font-author">{mainStory.writer_name}</span>
              </div>
            </a>
          </div>
        ) : (
          <div className="w-full px-4 lg:px-5 py-3.5">
            <div className="w-full aspect-video bg-gray-50 border border-dashed border-gray-200 mb-2.5 flex items-center justify-center">
              <span className="text-[9px] font-bold uppercase tracking-widest text-gray-300 font-din">Right Panel Slot 1</span>
            </div>
            <div className="h-3.5 w-5/6 bg-gray-100/80 rounded-xs" />
          </div>
        )}

        {/* Article 2 */}
        {story2 ? (
          <div className="w-full px-4 lg:px-5 py-3.5">
            <a href={`/news/${story2.slug || slugify(story2.title)}`} className="group cursor-pointer block">
              <h3 className="text-[15px] sm:text-[16px] font-bold leading-[1.2] text-[#111111] group-hover:text-[#ce1126] transition-colors font-din line-clamp-3 overflow-hidden text-ellipsis break-words [word-break:break-word]">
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
        ) : (
          <div className="w-full px-4 lg:px-5 py-4">
            <div className="h-3.5 w-11/12 bg-gray-100/80 rounded-xs mb-1.5" />
            <div className="h-2.5 w-1/3 bg-gray-100/60 rounded-xs" />
          </div>
        )}
        
        {/* Last 2 Articles + Ad 01 */}
        <div className="w-full lg:max-xl:sticky lg:max-xl:top-[80px] lg:max-xl:self-start lg:max-xl:z-10 bg-white divide-y divide-gray-200">
          {story3 ? (
            <div className="w-full px-4 lg:px-5 py-3.5">
              <a href={`/news/${story3.slug || slugify(story3.title)}`} className="group cursor-pointer block">
                <h3 className="text-[15px] sm:text-[16px] font-bold leading-[1.2] text-[#111111] group-hover:text-[#ce1126] transition-colors mb-1.5 font-din line-clamp-3 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                  {story3.title}
                </h3>
                <div className="text-[10px] text-gray-500 uppercase tracking-[0.12em] font-author">
                  <span className="font-normal font-author">By </span>
                  <span className="font-bold font-author">{story3.writer_name}</span>
                </div>
              </a>
            </div>
          ) : (
            <div className="w-full px-4 lg:px-5 py-4">
              <div className="h-3.5 w-10/12 bg-gray-100/80 rounded-xs mb-1.5" />
              <div className="h-2.5 w-1/3 bg-gray-100/60 rounded-xs" />
            </div>
          )}

          {story4 ? (
            <div className="w-full px-4 lg:px-5 py-3.5">
              <a href={`/news/${story4.slug || slugify(story4.title)}`} className="group cursor-pointer block">
                <h3 className="text-[15px] sm:text-[16px] font-bold leading-[1.2] text-[#111111] group-hover:text-[#ce1126] transition-colors mb-1.5 font-din line-clamp-3 overflow-hidden text-ellipsis break-words [word-break:break-word]">
                  {story4.title}
                </h3>
                <div className="text-[10px] text-gray-500 uppercase tracking-[0.12em] font-author">
                  <span className="font-normal font-author">By </span>
                  <span className="font-bold font-author">{story4.writer_name}</span>
                </div>
              </a>
            </div>
          ) : (
            <div className="w-full px-4 lg:px-5 py-4">
              <div className="h-3.5 w-11/12 bg-gray-100/80 rounded-xs mb-1.5" />
              <div className="h-2.5 w-1/3 bg-gray-100/60 rounded-xs" />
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
