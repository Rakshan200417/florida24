import React from "react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import CategoryPage from "@/components/category/CategoryPage";
import { getPublishedArticlesByCategory } from "@/lib/articleService";
import type { CategoryPageData, CategoryStory } from "@/components/category/categoryData";
import { formatPublishDate } from "@/utils/dateFormatter";
import { slugify } from "@/data/newsArticles";

const WORLD_REGIONS = [
  "Asia",
  "China",
  "United States",
  "Europe",
  "Britain",
  "Middle East",
  "Africa",
  "Americas",
  "Oceania",
  "Russia",
  "United Kingdom",
  "Global",
];

const WP_EXCLUSIONS = ["congress", "white house", "election", "united nations", "world politics"];

export function extractWorldTag(article: any): string {
  // 1. If article category is a specific region
  if (
    article.category &&
    WORLD_REGIONS.some((r) => r.toLowerCase() === article.category.toLowerCase()) &&
    !WP_EXCLUSIONS.includes(article.category.toLowerCase())
  ) {
    const match = WORLD_REGIONS.find(
      (r) => r.toLowerCase() === article.category.toLowerCase()
    );
    if (match) return match;
  }

  // 2. Parse subcategories if available
  let subs: string[] = [];
  try {
    if (Array.isArray(article.subcategories)) {
      subs = article.subcategories;
    } else if (typeof article.subcategories === "string") {
      subs = article.subcategories.startsWith("[")
        ? JSON.parse(article.subcategories)
        : article.subcategories.split(",").map((s: string) => s.trim());
    }
  } catch {}

  subs = subs.filter((s) => !WP_EXCLUSIONS.includes(s.toLowerCase()));

  for (const sub of subs) {
    const match = WORLD_REGIONS.find(
      (r) => r.toLowerCase() === sub.toLowerCase()
    );
    if (match) return match;
  }

  // 3. Check tags
  let tagList: string[] = [];
  try {
    if (Array.isArray(article.tags)) {
      tagList = article.tags;
    } else if (typeof article.tags === "string") {
      tagList = article.tags.startsWith("[")
        ? JSON.parse(article.tags)
        : article.tags.split(",").map((s: string) => s.trim());
    }
  } catch {}

  tagList = tagList.filter((s) => !WP_EXCLUSIONS.includes(s.toLowerCase()));

  for (const tag of tagList) {
    const match = WORLD_REGIONS.find(
      (r) => r.toLowerCase() === tag.toLowerCase()
    );
    if (match) return match;
  }

  return "Asia";
}

export default async function WorldCategoryPage({
  searchParams,
}: {
  searchParams?: { page?: string };
}) {
  const currentPageParam = Math.max(1, Number(searchParams?.page) || 1);
  const MORE_PAGE_SIZE = 10;

  // 1. Fetch top 3 featured articles (Lead + 2 side stories) - always fixed on every page
  const { articles: topArticles } = await getPublishedArticlesByCategory(
    "World",
    3,
    false,
    1,
    false,
    0
  );

  let initialArticles = topArticles || [];

  // If fewer than 3 articles in DB, supplement with realistic mock stories with world region tags
  const sampleRegions = ["Asia", "Europe", "United States", "China", "Middle East", "Britain", "Africa"];
  if (initialArticles.length < 3) {
    const missingCount = 3 - initialArticles.length;
    const mockArticles = Array.from({ length: missingCount }).map((_, i) => {
      const region = sampleRegions[i % sampleRegions.length];
      return {
        id: 8800 + initialArticles.length + i,
        slug: `world-${region.toLowerCase().replace(/\s+/g, "-")}-update-${i + 1}`,
        title: `${region} Summit: Landmark Diplomatic & Economic Accord Finalized in Major Policy Shift`,
        deck: `Key leaders and trade officials from ${region} reach consensus on pivotal international trade, security cooperation, and technology standards.`,
        writer_name: "FLORIDA 24 STAFF",
        category: region,
        subcategories: [region],
        image: `https://picsum.photos/seed/world-${region.toLowerCase()}-${i}/800/600`,
        updated_at: new Date(Date.now() - (i + 1) * 3600000).toISOString(),
      } as any;
    });
    initialArticles = [...initialArticles, ...mockArticles];
  }

  // 2. Fetch the paginated "More News" stories (10 per page, offset by top 3)
  const moreOffset = 3 + (currentPageParam - 1) * MORE_PAGE_SIZE;
  const { articles: moreArticlesRaw, totalArticles = 0 } = await getPublishedArticlesByCategory(
    "World",
    MORE_PAGE_SIZE,
    false,
    currentPageParam,
    false,
    moreOffset
  );

  let moreArticlesList = moreArticlesRaw || [];
  if (moreArticlesList.length === 0) {
    const mockWorldMore = [
      { r: "Europe", t: "European leaders gather in Brussels to negotiate strategic defense pact" },
      { r: "Middle East", t: "Ceasefire diplomatic negotiations advance with international mediator assistance" },
      { r: "Asia", t: "Pacific trade alliance establishes cross-border green energy investment framework" },
      { r: "China", t: "Beijing outlines comprehensive industrial and technological manufacturing goals" },
      { r: "Britain", t: "UK Parliament introduces new parliamentary measures on international data flow" },
      { r: "Africa", t: "African Union launches continent-wide digital infrastructure and fintech roadmap" }
    ];

    moreArticlesList = mockWorldMore.map((item, idx) => ({
      id: 9300 + idx,
      slug: `world-${item.r.toLowerCase()}-more-${idx + 1}`,
      title: item.t,
      deck: `Comprehensive coverage on critical international policy developments across ${item.r}.`,
      writer_name: "FLORIDA 24 STAFF",
      category: item.r,
      subcategories: [item.r],
      image: `https://picsum.photos/seed/world-${item.r.toLowerCase()}-${idx}/800/600`,
      updated_at: new Date(Date.now() - (idx + 1) * 3600000 * 2).toISOString(),
    })) as any;
  }

  const totalMoreNewsCount = Math.max(moreArticlesList.length, totalArticles - 3);
  const totalMorePages = Math.max(1, Math.ceil(totalMoreNewsCount / MORE_PAGE_SIZE));

  const mapToStory = (article: any, index: number): CategoryStory => {
    const storySlug = article.slug || slugify(article.title);
    return {
      title: article.title,
      deck: article.deck,
      byline: article.writer_name || "FLORIDA 24 STAFF",
      image: article.image || `https://picsum.photos/seed/world-${article.id || index}/800/600`,
      slug: storySlug,
      date: formatPublishDate(article.updated_at || article.created_at),
      categoryTag: extractWorldTag(article),
      category: "World",
    };
  };

  const leadArticle = mapToStory(initialArticles[0], 0);
  const sideStories = initialArticles.slice(1, 3).map((a, i) => mapToStory(a, i + 1));
  const moreStories = moreArticlesList.map((a, i) => mapToStory(a, i + 3));

  const categoryData: CategoryPageData = {
    slug: "world",
    name: "World",
    description: "Latest international news, analysis, and geopolitical updates from around the globe.",
    lead: leadArticle,
    sideStories: sideStories,
    moreStories: moreStories,
    totalPages: totalMorePages,
    currentPage: currentPageParam,
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <CategoryPage category={categoryData} />
      <Footer />
    </div>
  );
}
