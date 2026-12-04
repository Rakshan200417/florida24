export const dynamic = 'force-dynamic';
import { slugify } from "@/data/newsArticles";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import LatestNewsList from "@/components/home/LatestNewsList";
import TopNewsGrid from "@/components/home/TopNewsGrid";
import MoreTopHeadlines from "@/components/home/MoreTopHeadlines";
import MagazineCarousel from "@/components/home/MagazineCarousel";
import AdvertisementSlot from "@/components/common/AdvertisementSlot";
import MainCategorySection from "@/components/home/MainCategorySection";
import LeftCategorySection from "@/components/home/LeftCategorySection";
import RightListCategorySection from "@/components/home/RightListCategorySection";
import HomeBottomPanel from "@/components/home/HomeBottomPanel";
import HomeRightPanel from "@/components/home/HomeRightPanel";
import HomeVideoSection from "@/components/home/HomeVideoSection";
import EditorsPicks from "@/components/home/EditorsPicks";
import UnitedStatesSection from "@/components/home/UnitedStatesSection";
import EuropeSection from "@/components/home/EuropeSection";
import AsiaSection from "@/components/home/AsiaSection";

import { getArticlesByPlacement } from "@/lib/articleService";

export default async function Home() {
  // Simulate network delay to ensure the loading skeleton is visible
  await new Promise((resolve) => setTimeout(resolve, 800));
  const spotlightArticles = await getArticlesByPlacement("Home - Spotlight", 12);
  
  return (
    <div className="min-h-screen flex flex-col font-sans">
      <Header />

      <div
        className="w-full flex-1 relative flex flex-col items-center bg-[#f3eadd] pb-10 lg:pb-16"
      >
        {/* ── Top Banner Advertisement (In the Grey Gap) ── */}
        <div className="w-full max-w-[970px] mx-auto mt-6 hidden lg:block">
          <AdvertisementSlot variant="banner" dimensions="970 x 250" className="!my-0" />
        </div>

        <main id="newsfeed" className="flex-1 max-w-[1300px] w-[94%] xl:w-[90%] 2xl:max-w-[1300px] mx-auto mt-6 lg:mt-8 mb-10 lg:mb-12 px-4 sm:px-6 lg:px-8 pt-5 lg:pt-7 pb-14 lg:pb-16 space-y-6 bg-white shadow-xl">
          {/* ── TOP FOLD (Spans all the way down until the Carousel) ── */}
          <div className="grid grid-cols-1 lg:grid-cols-[270px_minmax(0,1fr)_285px] gap-0 lg:divide-x divide-gray-200 border border-gray-200">
            {/* Left Column: Latest News Sidebar (Sticky down across both rows until Carousel) */}
            <div className="order-2 lg:order-1 pt-0 lg:sticky lg:top-[120px] lg:self-start lg:h-fit border-t border-gray-200 lg:border-t-0">
              <LatestNewsList />
            </div>

            {/* Right 2 Columns: Upper Row + Lower Row */}
            <div className="order-1 lg:order-2 lg:col-span-2 divide-y divide-gray-200">
              {/* Upper Section: Top News (Center) & Top Stories + Sticky Ad 01 (Right) */}
              <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_285px] gap-0 divide-y lg:divide-y-0 lg:divide-x divide-gray-200">
                {/* Center: Top News & Bottom Panel */}
                <div className="pt-0">
                  <TopNewsGrid />
                  <HomeBottomPanel />
                </div>

                {/* Right: Home Right Panel with last 2 articles & Ad 01 sticky until Newsletter */}
                <div className="pt-0 h-full relative">
                  <HomeRightPanel />
                </div>
              </div>

              {/* Lower Section: Exactly Aligned - More Top Headlines (Center) & Newsletters (Right) */}
              <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_285px] gap-0 divide-y lg:divide-y-0 lg:divide-x divide-gray-200">
                {/* Center: More Top Headlines */}
                <div className="pt-0">
                  <MoreTopHeadlines />
                </div>

                {/* Right: NEWSLETTERS section (aligned and matching table borders) */}
                <div className="pt-0 flex flex-col h-full">
                  {/* Header spanning 100% of column width */}
                  <div className="w-full flex items-center gap-2 px-4 lg:px-5 py-2.5 border-b border-gray-200">
                    <h2 className="text-[12px] sm:text-[13px] font-black tracking-[0.14em] text-[#111111] uppercase font-din">
                      NEWSLETTERS
                    </h2>
                  </div>

                  <div className="px-4 lg:px-5 pt-3 pb-6 flex flex-col h-full">
                    <h3 className="text-[20px] font-bold leading-[1.1] text-[#111111] mb-2 font-din">
                      Playbook
                    </h3>
                    <p className="text-[13px] leading-[1.3] text-[#333333] font-sans mb-5">
                      The essential guide to Florida news, politics, and business, every morning and weekday afternoons.
                    </p>
                    
                    <form className="space-y-4">
                      <div>
                        <label className="block text-[9px] font-bold uppercase tracking-widest text-[#111111] mb-1 font-sans">EMAIL</label>
                        <input type="email" placeholder="Your Email" className="w-full border-b border-gray-300 pb-2 text-[14px] text-[#111111] placeholder-gray-500 focus:outline-none focus:border-[#d32f2f]" />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold uppercase tracking-widest text-[#111111] mb-1 font-sans">EMPLOYER</label>
                        <input type="text" placeholder="Employer" className="w-full border-b border-gray-300 pb-2 text-[14px] text-[#111111] placeholder-gray-500 focus:outline-none focus:border-[#d32f2f]" />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold uppercase tracking-widest text-[#111111] mb-1 font-sans">JOB TITLE</label>
                        <input type="text" placeholder="Job Title" className="w-full border-b border-gray-300 pb-2 text-[14px] text-[#111111] placeholder-gray-500 focus:outline-none focus:border-[#d32f2f]" />
                      </div>
                      <button type="submit" className="bg-[#555555] hover:bg-[#333333] text-white text-[11px] font-bold uppercase tracking-widest py-3 px-6 rounded-full transition-colors mt-2">
                        SIGN UP
                      </button>
                    </form>
                    <p className="text-[11px] text-gray-600 mt-4 font-sans leading-relaxed">
                      By signing up, you acknowledge and agree to our <a href="/privacy" className="underline hover:text-black">Privacy Policy</a> and <a href="/terms" className="underline hover:text-black">Terms of Service</a>. You may unsubscribe at any time by following the directions at the bottom of the email or by contacting us here. This site is protected by reCAPTCHA and the Google <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="underline hover:text-black">Privacy Policy</a> and <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer" className="underline hover:text-black">Terms of Service</a> apply.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── UNITED STATES SECTION: Covers whole table left to right (same layout/size as Europe) ── */}
          <UnitedStatesSection />

          {/* ── FLORIDA 24 MAGAZINE Carousel (No border line in gap - Image 5) ── */}
          <div className="w-full py-4">
            <MagazineCarousel articles={spotlightArticles} />
          </div>

          {/* ── EDITORS' PICKS: 6 Articles Full Width Section ── */}
          <EditorsPicks />

          {/* ── EUROPE SECTION (Image 2) ── */}
          <EuropeSection />

          {/* ── ASIA SECTION (Image 3) ── */}
          <AsiaSection />

          {/* ── MIDDLE FOLD: Below Carousel ── */}
          <div className="grid grid-cols-1 lg:grid-cols-[275px_minmax(0,1fr)_275px] gap-0 divide-y lg:divide-y-0 lg:divide-x divide-gray-200 mt-6 h-full border border-gray-200">
            {/* Left Column: COMPANIES + Ads */}
            <div className="flex flex-col h-full divide-y divide-gray-200">
              <LeftCategorySection category="Companies" />
              
              {/* Sticky Block for Left Column */}
              <div className="flex-1 w-full tall-sticky self-start divide-y divide-gray-200 flex flex-col">
                <div className="group cursor-pointer px-3 lg:px-4 py-4">
                  <a href={`/news/${slugify("Poll: Trump's MAGA voters would stick by a candidate through the most serious of scandals")}`} className="block">
                    <div className="w-full aspect-[4/3] bg-gray-200 mb-2 overflow-hidden">
                      <img src="https://picsum.photos/seed/53/800/600" alt="News" className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300" />
                    </div>
                    <h3 className="text-[15px] font-bold leading-[1.2] text-[#111111] group-hover:text-[#ce1126] transition-colors font-din mb-1 line-clamp-3">
                      Poll: Trump&apos;s MAGA voters would stick by a candidate through the most serious of scandals
                    </h3>
                    <p className="text-[9px] uppercase tracking-[0.12em] text-gray-500 mt-1.5 font-author">
                      <span className="font-normal font-author">By </span>
                      <span className="font-bold font-author">ERIN DOHERTY</span>
                    </p>
                  </a>
                </div>
              
                <div className="flex-1 w-full">
                  <div className="space-y-6 lg:sticky lg:top-[calc(100vh-600px)] tall-static flex flex-col items-center px-3 lg:px-4 py-6 pb-8">
                    {[2, 3].map((i) => (
                      <div key={i} className="w-full flex justify-center">
                        <AdvertisementSlot variant="square" dimensions="300 x 250" label={`Ad 0${i}`} className="!my-0" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Center Column: DYNAMIC CATEGORIES */}
            <div className="flex flex-col h-full divide-y divide-gray-200 pb-10 space-y-6">
              <MainCategorySection category="Technology" />
              <MainCategorySection category="Leadership Strategies" />
              <MainCategorySection category="Economy" />
              <MainCategorySection category="Markets" />
              <MainCategorySection category="Industries" />
              <MainCategorySection category="Finance" />
              <MainCategorySection category="World" count={12} />
            </div>

            {/* Right Column: LEADERS, MOST READ, ECONOMY, VIDEO */}
            <div className="flex flex-col h-full divide-y divide-gray-200">
              {/* LEADERS */}
              <div className="w-full">
                <LeftCategorySection category="Leaders" count={1} />
              </div>

              {/* MOST READ */}
              <RightListCategorySection category="" isMostRead={true} />
              {/* STARTUPS */}
              <RightListCategorySection category="Startups" />
              {/* ECONOMY */}
              <RightListCategorySection category="Economy" />
              
              {/* Sticky Block Right: On tall desktop (1080p+), SEGMENTS + 2 Ads stick together aligned with left ads; on laptop, only the 2 Ads stick */}
              <div className="flex-1 w-full tall-sticky-right self-start divide-y divide-gray-200 flex flex-col">
                <div className="w-full">
                  <HomeVideoSection />
                </div>

                <div className="flex-1 w-full">
                  <div className="space-y-6 lg:sticky lg:top-[calc(100vh-600px)] tall-static flex flex-col items-center px-3 lg:px-4 py-6 pb-8">
                    {[4, 5].map((i) => (
                      <div key={i} className="w-full flex justify-center">
                        <AdvertisementSlot variant="square" dimensions="300 x 250" label={`Ad 0${i}`} className="!my-0" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

        </main>
      </div>

      <Footer />
    </div>
  );
}
