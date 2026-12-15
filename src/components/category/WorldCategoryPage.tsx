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

  const initialArticles = topArticles || [];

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

  const moreArticlesList = moreArticlesRaw || [];
  const totalMoreNewsCount = Math.max(0, totalArticles - 3);
  const totalMorePages = Math.max(1, Math.ceil(totalMoreNewsCount / MORE_PAGE_SIZE));

  const mapToStory = (article: any): CategoryStory => {
    const storySlug = article.slug || slugify(article.title);
    return {
      title: article.title,
      deck: article.deck,
      byline: article.writer_name || "FLORIDA 24 STAFF",
      image: article.image || "",
      slug: storySlug,
      date: formatPublishDate(article.updated_at || article.created_at),
      categoryTag: extractWorldTag(article),
      category: "World",
    };
  };

  const leadArticle = initialArticles[0] ? mapToStory(initialArticles[0]) : undefined;
  const sideStories = initialArticles.slice(1, 3).map((a) => mapToStory(a));
  const moreStories = moreArticlesList.map((a) => mapToStory(a));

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
