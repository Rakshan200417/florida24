import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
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
    return {
      title: "Article Not Found - Florida 24",
      description: "The requested article could not be found.",
    };
  }
  
  return {
    title: `${article.title} - Florida 24`,
    description: article.deck,
    openGraph: {
      title: `${article.title} - Florida 24`,
      description: article.deck,
      images: article.image ? [article.image] : [],
    },
  };
}

export default async function NewsArticlePage({ params }: { params: { slug: string } }) {
  const article = await getArticleBySlug(params.slug);
  if (!article) {
    notFound();
  }

  const articleData = article;

  let authorProfile = await getAuthorProfile(articleData.writer_email);
  if (!authorProfile || !authorProfile.avatar_url) {
    const profileByName = await getAuthorProfileByName(articleData.writer_name);
    if (profileByName) {
      authorProfile = { ...(authorProfile || {}), ...profileByName };
    }
  }
  const authorAvatarUrl = authorProfile?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(articleData.writer_name)}&background=111111&color=fff`;

  // Fetch live latest stories from DB only (no mock fallbacks)
  const allLatest = await getLatestPublishedArticles(10);
  const relatedStories = allLatest.filter(a => a.id !== articleData.id).slice(0, 4);
  const moreNews = allLatest
    .filter(a => a.id !== articleData.id && !relatedStories.some(r => r.id === a.id))
    .slice(0, 3);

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
              className="text-[12px] font-black uppercase tracking-[0.1em] text-[#1a202c] hover:underline font-din"
            >
              {articleData.category}
            </a>
          </div>

          <h1 className="text-[28px] sm:text-[38px] lg:text-[46px] font-bold font-din leading-[1.12] tracking-[-0.02em] text-[#111] break-words [overflow-wrap:anywhere] [word-break:break-word]">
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
                  <a href={`/author/${slugify(articleData.writer_name)}`} className="text-[13px] font-black uppercase text-[#111] hover:text-[#ce1126] transition-colors leading-tight">
                    BY {articleData.writer_name}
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
            {/* Hero Image */}
            {articleData.image && !articleData.content?.includes("<img") && (
              <figure className="mb-6 w-full overflow-hidden bg-gray-100">
                <img
                  src={articleData.image}
                  alt={articleData.title}
                  className="w-full aspect-[16/10] sm:aspect-[16/9] object-cover"
                />
                {articleData.image_caption && (
                  <figcaption className="mt-2 text-[12.5px] text-gray-500 font-sans italic leading-relaxed">
                    {articleData.image_caption}
                  </figcaption>
                )}
              </figure>
            )}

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
                <h2 className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#222] font-din">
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
                      {story.image && (
                        <div className="aspect-[4/3] overflow-hidden bg-[#f2f2f2] rounded-sm">
                          <img
                            src={story.image}
                            alt={story.title}
                            className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                          />
                        </div>
                      )}
                      <div>
                        <h3 className="text-[18px] sm:text-[21px] font-bold font-din leading-[1.1] tracking-[-0.02em] text-[#111] group-hover:text-[#ce1126] transition-colors">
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
                  <h3 className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#222] font-din">
                    RELATED STORIES
                  </h3>
                </div>

                {/* All Related Stories */}
                {relatedStories.slice(0, 3).map((story, idx) => (
                  <article key={`${story.title}-${idx}`} className="border-b border-[#e1e1e1] pb-4 last:border-b-0">
                    <a href={`/news/${story.slug}`} className="group block">
                      {story.image && (
                        <div className="aspect-[16/10] overflow-hidden bg-gray-100 rounded-none mb-2">
                          <img
                            src={story.image}
                            alt={story.title}
                            className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-300 rounded-none"
                          />
                        </div>
                      )}
                      <h4 className="text-[15px] font-bold font-din leading-tight text-[#111] group-hover:text-[#ce1126] transition-colors">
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
