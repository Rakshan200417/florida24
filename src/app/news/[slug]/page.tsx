import React from "react";
import type { Metadata } from "next";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import BackButton from "@/components/common/BackButton";
import AdvertisementSlot from "@/components/common/AdvertisementSlot";
import { getArticleBySlug, getLatestPublishedArticles, getAuthorProfile, getAuthorProfileByName } from "@/lib/articleService";
import CommentsSection from "@/components/news/CommentsSection";
import { slugify } from "@/data/newsArticles";
import ArticleAudioPlayer from "@/components/article/ArticleAudioPlayer";
import ArticleSaveButton from "@/components/article/ArticleSaveButton";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const article = await getArticleBySlug(params.slug, false);
  if (!article) {
    const mockTitle = params.slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    return {
      title: `${mockTitle} - Florida 24`,
      description: "Mock article for demonstration"
    };
  }
  
  return {
    title: `${article.title} - Florida 24`,
    description: article.deck,
    openGraph: {
      title: `${article.title} - Florida 24`,
      description: article.deck,
      images: [article.image],
    },
  };
}

export default async function NewsArticlePage({ params }: { params: { slug: string } }) {
  // Simulate network delay to ensure the loading skeleton is visible
  await new Promise((resolve) => setTimeout(resolve, 800));
  
  let article = await getArticleBySlug(params.slug);
  if (!article) {
    // Determine a fallback category from the slug if it starts with "mock-"
    let mockCategory = "Leadership Strategies";
    const normalizedSlug = params.slug.replace(/\s+/g, '-');
    if (normalizedSlug.startsWith("mock-")) {
      const parts = normalizedSlug.split('-');
      if (parts.length >= 3) {
        const categoryParts = parts.slice(1, parts.length - 1);
        mockCategory = categoryParts.map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(' ');
      }
    }

    // Temporarily use a mock article for demo links instead of a 404
    article = {
      id: 9999,
      writer_email: "writer@example.com",
      writer_name: "Writer",
      title: params.slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      deck: "This is a temporary mock article page. The real content will be fetched from the admin dashboard once connected.",
      content: "<p>This is a temporary mock article page designed to showcase the layout, typography, and functionality of the news pages.</p><p>Once the admin control panel is fully integrated, the actual content written by writers and approved by editors will appear here dynamically.</p><p>For now, you can navigate around and experience the user interface seamlessly.</p>",
      category: mockCategory,
      image: "https://ui-avatars.com/api/?name=Writer&background=111111&color=fff&size=800",
      image_caption: "Writer Avatar",
      created_at: new Date().toISOString(),
      tags: "Demo, Mock Article",
      slug: params.slug
    } as any;
  }
  
  // Cast to ensure TypeScript knows it's not null from here on
  const articleData = article!;

  let authorProfile = await getAuthorProfile(articleData.writer_email);
  if (!authorProfile || (!authorProfile.avatar_url && !authorProfile.linkedin_profile)) {
    const profileByName = await getAuthorProfileByName(articleData.writer_name);
    if (profileByName) {
      authorProfile = { ...(authorProfile || {}), ...profileByName };
    }
  }
  const authorAvatarUrl = authorProfile?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(articleData.writer_name)}&background=111111&color=fff`;

  // Format exact LinkedIn URL saved in DB (ensuring https:// prefix so it opens in new tab properly)
  let authorLinkedInUrl = authorProfile?.linkedin_profile?.trim() || "";
  if (authorLinkedInUrl) {
    if (!authorLinkedInUrl.startsWith("http://") && !authorLinkedInUrl.startsWith("https://")) {
      authorLinkedInUrl = "https://" + authorLinkedInUrl;
    }
  } else {
    authorLinkedInUrl = `https://www.linkedin.com/search/results/all/?keywords=${encodeURIComponent(articleData.writer_name)}`;
  }

  // Fetch dynamic latest stories for related/more news with guaranteed mock fallbacks
  const allLatest = await getLatestPublishedArticles(10);
  let relatedCandidates = allLatest.filter(a => a.id !== articleData.id);
  
  const mockRelatedFallback = [
    {
      id: 9801,
      slug: "senate-advances-bipartisan-legislation",
      title: "Senate Committee Approves High-Stakes Regulatory Overhaul After Marathon Hearing",
      deck: "Key lawmakers on both sides of the aisle reached an accord setting new guidelines for cross-border investments.",
      writer_name: "FLORIDA 24 STAFF",
      image: "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: 9802,
      slug: "tech-leaders-testify-before-subcommittee",
      title: "Silicon Valley Executives Testify on Global Tech Competition and Infrastructure",
      deck: "Industry leaders warn that federal supply chain rules could impact research and development timelines.",
      writer_name: "SARAH FERRIS",
      image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: 9803,
      slug: "economic-growth-exceeds-projections",
      title: "Quarterly Growth Outpaces Federal Forecasts as Labor Markets Remain Resilient",
      deck: "Surging consumer spending and corporate earnings bolster confidence across major economic sectors.",
      writer_name: "VICTORIA GUIDA",
      image: "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: 9804,
      slug: "white-house-signals-new-trade-strategy",
      title: "White House Trade Officials Signal New Bilateral Tariffs in Strategic Shift",
      deck: "Negotiators emphasize reciprocal concessions as global supply chains face tightening security reviews.",
      writer_name: "ALEX BURNS",
      image: "https://images.unsplash.com/photo-1493246507139-91e8fad9978e?auto=format&fit=crop&w=800&q=80"
    }
  ];

  const mockMoreNewsFallback = [
    {
      id: 9805,
      slug: "governors-convene-for-national-policy-forum",
      title: "State Governors Convene to Tackle Infrastructure and Energy Grid Modernization",
      deck: "Governors across twenty states draft coordinated plans to speed up renewable power permitting.",
      writer_name: "JONATHAN MARTIN",
      image: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: 9806,
      slug: "central-banks-evaluate-interest-rate-trajectories",
      title: "Central Banks Weigh Next Monetary Steps as Inflation Indicators Cool Worldwide",
      deck: "Policymakers caution against premature easing while international markets price in rate stability.",
      writer_name: "ZACK COLMAN",
      image: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: 9807,
      slug: "diplomatic-talks-advance-in-geneva",
      title: "Diplomatic Envoys Conclude Landmark Security Dialogue in Geneva",
      deck: "Officials announce joint protocols covering cybersecurity safeguards and maritime trade corridors.",
      writer_name: "NAHAL TOOSI",
      image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=800&q=80"
    }
  ];

  // Fill related stories up to 4
  const relatedStories = [...relatedCandidates];
  let relIdx = 0;
  while (relatedStories.length < 4 && relIdx < mockRelatedFallback.length) {
    relatedStories.push(mockRelatedFallback[relIdx] as any);
    relIdx++;
  }

  // Fill more news up to 3
  const moreCandidates = allLatest.filter(a => a.id !== articleData.id && !relatedStories.some(r => r.id === a.id));
  const moreNews = [...moreCandidates];
  let moreIdx = 0;
  while (moreNews.length < 3 && moreIdx < mockMoreNewsFallback.length) {
    moreNews.push(mockMoreNewsFallback[moreIdx] as any);
    moreIdx++;
  }

  const tagsArray = articleData.tags ? articleData.tags.split(',').map(t => t.trim()) : [];
  
  const rawDate = articleData.updated_at || articleData.created_at;
  const publishObj = rawDate ? new Date(rawDate) : new Date();
  const formattedDate = !isNaN(publishObj.getTime())
    ? publishObj.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      })
    : "OCTOBER 19, 2026 10:00 AM";

  const categorySlug = slugify(articleData.category);

  return (
    <div className="min-h-screen bg-white font-sans text-[#111] flex flex-col overflow-x-clip w-full max-w-full">
      <Header />

      {/* ── Top Banner Advertisement (In the Beige Gap) ── */}
      <div className="w-full bg-[#f3eadd] py-6 border-b border-gray-200">
        <div className="w-full max-w-[970px] mx-auto hidden lg:block">
          <AdvertisementSlot variant="banner" dimensions="970 x 250" className="!my-0" />
        </div>
      </div>

      <main className="mx-auto w-full max-w-[1080px] px-4 pb-16 font-sans sm:px-6 min-w-0">

        {/* Back to Newsfeed */}
        <div className="pt-6 pb-4 border-b border-[#e3e3e3] mb-8">
          <BackButton text="BACK TO NEWSFEED" />
        </div>

        {/* Headline Header */}
        <header className="pb-8 min-w-0 overflow-hidden">
          {/* Category Tag */}
          <div className="mb-4">
            <a
              href={`/category/${categorySlug}`}
              className="text-[12px] font-black uppercase tracking-[0.1em] text-[#1a202c] hover:underline"
            >
              {articleData.category}
            </a>
          </div>

          <h1 className="text-[36px] sm:text-[46px] lg:text-[54px] font-bold font-din leading-[1.1] tracking-[-0.02em] text-[#111] break-words [overflow-wrap:anywhere] [word-break:break-word]">
            {articleData.title}
          </h1>

          <p className="mt-4 mb-4 max-w-[840px] font-georgia-regular text-[18px] sm:text-[20px] leading-[1.5] text-[#2c2c2c] break-words [overflow-wrap:anywhere] [word-break:break-word]">
            {articleData.deck}
          </p>



          {/* New Author Template (with top/bottom borders) */}
          <div className="border-t border-b border-[#e3e3e3] py-3.5 mb-2 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <a href={`/author/${slugify(articleData.writer_name)}`} className="group flex-shrink-0">
                <img src={authorAvatarUrl} className="w-10 h-10 rounded-full object-cover shadow-sm group-hover:opacity-90 transition-opacity" alt="Author" />
              </a>
              <div className="flex flex-col gap-0.5">
                <div className="flex items-center gap-2">
                  <a href={`/author/${slugify(articleData.writer_name)}`} className="text-[13px] font-black uppercase text-[#111] hover:text-[#d71920] transition-colors leading-tight">
                    BY {articleData.writer_name}
                  </a>
                  <a
                    href={authorLinkedInUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center w-[16px] h-[16px] rounded-[2px] bg-[#0077b5] hover:bg-[#005582] text-white font-bold text-[9px] leading-none transition-transform hover:scale-110 shadow-sm"
                    title={`${articleData.writer_name}'s LinkedIn Profile`}
                  >
                    in
                  </a>
                </div>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide font-sans">
                  Published {formattedDate.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Voice reading tool & Reader Save Story button */}
            <div className="flex items-center gap-2.5">
              <ArticleAudioPlayer title={articleData.title} deck={articleData.deck} content={articleData.content} />
              <ArticleSaveButton
                title={articleData.title}
                slug={articleData.slug}
                deck={articleData.deck}
                image={articleData.image}
                category={articleData.category}
                byline={articleData.writer_name}
                readTime="4 min read"
              />
            </div>
          </div>
        </header>

        {/* Main Article 2-Column Content Grid */}
        <section className="grid gap-8 pt-2 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
          {/* Main Editorial Column */}
          <article className="min-w-0">
            {/* Hero Image is rendered as part of articleData.content */}

            {/* Article Body Paragraphs */}
            <div 
              className="pt-0 font-sans text-[17px] sm:text-[18px] leading-[1.65] text-[#292929] article-content overflow-x-hidden"
              dangerouslySetInnerHTML={{ __html: articleData.content }}
            />

            {/* Tags Row */}
            <div className="mt-8 mb-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mr-2">
                  FILED UNDER:
                </span>
                {tagsArray.map((tag) => (
                  <span
                    key={tag}
                    className="text-[11px] font-bold bg-gray-100 hover:bg-gray-200 text-gray-800 px-3 py-1 rounded-full transition-colors cursor-pointer"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Comments Section */}
            <CommentsSection 
              articleSlug={articleData.slug} 
              category={articleData.category}
              articleAuthor={articleData.writer_name}
            />

            {/* Bottom Section: More News Rows directly under comments */}
            <section className="mt-8 border-t border-[#e1e1e1] pt-6">
              <div className="mb-6 flex items-center gap-2 border-b border-[#d9d9d9] pb-2">
                <span className="h-2 w-2 rounded-full border border-[#d71920]" />
                <h2 className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#222]">
                  MORE FLORIDA 24 STORIES
                </h2>
              </div>

              <div className="max-w-[760px] space-y-6">
                {moreNews.map((story) => (
                  <article key={story.title} className="border-b border-[#e1e1e1] pb-6 last:border-b-0">
                    <a
                      href={`/news/${story.slug}`}
                      className="grid grid-cols-[140px_minmax(0,1fr)] sm:grid-cols-[200px_minmax(0,1fr)] gap-5 group"
                    >
                      <div className="aspect-[4/3] overflow-hidden bg-[#f2f2f2] rounded-sm">
                        <img
                          src={story.image || `https://picsum.photos/seed/${story.id}/800/600`}
                          alt=""
                          className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                        />
                      </div>
                      <div>
                        <h3 className="text-[18px] sm:text-[21px] font-bold leading-[1.1] tracking-[-0.02em] text-[#111] group-hover:text-[#d71920] transition-colors">
                          {story.title}
                        </h3>
                        <p className="mt-2 font-sans text-[14px] sm:text-[16px] leading-[1.25] text-[#666]">
                          {story.deck}
                        </p>
                        <p className="mt-2 text-[9px] font-bold uppercase tracking-[0.14em] text-[#666]">
                          BY {story.writer_name}
                        </p>
                      </div>
                    </a>
                  </article>
                ))}
              </div>
            </section>
          </article>

          {/* Sidebar Column identical to Category Pages */}
          <aside className="border-l border-[#e1e1e1] pl-0 lg:pl-6 h-full relative">
            <div className="w-full h-full">
              {/* Small Square Ad block - Ad 06 */}
              <div className="w-full flex justify-center mb-8">
                <AdvertisementSlot variant="square" dimensions="300 x 250" label="Ad 06" className="!my-0" />
              </div>

              {/* Related Stories Section: Fully sticky until page scroll finishes */}
              <div className="sticky top-[80px] self-start z-10 bg-white space-y-4 pt-1">
                <div className="flex items-center gap-2 pb-2 mb-3 border-b border-[#d9d9d9]">
                  <span className="w-2 h-2 rounded-full bg-[#d71920]" />
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#222]">
                    RELATED STORIES
                  </h3>
                </div>

                {/* All Related Stories */}
                {relatedStories.slice(0, 3).map((story, idx) => (
                  <article key={`${story.title}-${idx}`} className="border-b border-[#e1e1e1] pb-4 last:border-b-0">
                    <a href={`/news/${story.slug}`} className="group block">
                      <div className="aspect-[16/10] overflow-hidden bg-gray-100 rounded-none mb-2">
                        <img
                          src={story.image || `https://picsum.photos/seed/${story.id}/800/600`}
                          alt=""
                          className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-300 rounded-none"
                        />
                      </div>
                      <h4 className="text-[15px] font-bold leading-tight text-[#111] group-hover:text-[#d71920] transition-colors">
                        {story.title}
                      </h4>
                      <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.14em] text-[#666]">
                        BY {story.writer_name}
                      </p>
                    </a>
                  </article>
                ))}
              </div>
            </div>
          </aside>
        </section>
      </main>

      <Footer />
    </div>
  );
}
