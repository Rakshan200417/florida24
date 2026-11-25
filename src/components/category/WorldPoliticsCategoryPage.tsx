import React from "react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import CategoryPage from "@/components/category/CategoryPage";
import { getPublishedArticlesByCategory } from "@/lib/articleService";
import type { CategoryPageData, CategoryStory } from "@/components/category/categoryData";
import { formatPublishDate } from "@/utils/dateFormatter";
import { slugify } from "@/data/newsArticles";

const WP_SUBCATEGORIES = [
  "Congress",
  "White House",
  "Election",
  "United Nations",
];

export function extractWorldPoliticsTag(article: any): string {
  // 1. If article category is a specific subcategory
  if (
    article.category &&
    WP_SUBCATEGORIES.some((s) => s.toLowerCase() === article.category.toLowerCase())
  ) {
    const match = WP_SUBCATEGORIES.find(
      (s) => s.toLowerCase() === article.category.toLowerCase()
    );
    return match || article.category;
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

  for (const sub of subs) {
    const match = WP_SUBCATEGORIES.find(
      (s) => s.toLowerCase() === sub.toLowerCase()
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

  for (const tag of tagList) {
    const match = WP_SUBCATEGORIES.find(
      (s) => s.toLowerCase() === tag.toLowerCase()
    );
    if (match) return match;
  }

  return "Congress";
}

export default async function WorldPoliticsCategoryPage({
  searchParams,
}: {
  searchParams?: { page?: string };
}) {
  const currentPageParam = Math.max(1, Number(searchParams?.page) || 1);
  const MORE_PAGE_SIZE = 10;

  // 1. Fetch top 3 featured articles (Lead + 2 side stories)
  const { articles: topArticles } = await getPublishedArticlesByCategory(
    "World Politics",
    3,
    false,
    1,
    false,
    0
  );

  let initialArticles: any[] = topArticles || [];

  // Realistic mock stories for World Politics if fewer than 3 in DB
  const sampleSubs = ["Congress", "White House", "Election", "United Nations"];
  if (initialArticles.length < 3) {
    const missingCount = 3 - initialArticles.length;
    const mockArticles = [
      {
        id: 9101,
        slug: "congressional-leaders-negotiate-bipartisan-accord-ahead-of-fiscal-deadline",
        title: "Congressional Leaders Negotiate Bipartisan Accord Ahead of Fiscal Deadline",
        deck: "Key lawmakers reach crucial middle-ground framework covering domestic appropriations and technology infrastructure funding.",
        writer_name: "RAKSHAN",
        category: "Congress",
        subcategories: ["Congress"],
        image: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80",
        updated_at: new Date().toISOString(),
      },
      {
        id: 9102,
        slug: "white-house-signals-new-executive-directive-on-strategic-technology-controls",
        title: "White House Signals New Executive Directive on Strategic Technology Controls",
        deck: "Senior administration officials outline new trade protocols aimed at securing critical microchip supply chains.",
        writer_name: "RAKSHAN",
        category: "White House",
        subcategories: ["White House"],
        image: "https://images.unsplash.com/photo-1572949645841-094f3a9c4c94?auto=format&fit=crop&w=800&q=80",
        updated_at: new Date(Date.now() - 3600000).toISOString(),
      },
      {
        id: 9103,
        slug: "battleground-states-report-record-voter-registration-surges-ahead-of-primaries",
        title: "Battleground States Report Record Voter Registration Surges Ahead of Primaries",
        deck: "Electoral boards record double-digit expansion across key swing districts ahead of the November general election.",
        writer_name: "SARAH JENKINS",
        category: "Election",
        subcategories: ["Election"],
        image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80",
        updated_at: new Date(Date.now() - 7200000).toISOString(),
      },
    ].slice(initialArticles.length);
    initialArticles = [...initialArticles, ...mockArticles];
  }

  // 2. Fetch the paginated "More News" stories (10 per page, offset by top 3)
  const moreOffset = 3 + (currentPageParam - 1) * MORE_PAGE_SIZE;
  const { articles: moreArticlesRaw, totalArticles = 0 } = await getPublishedArticlesByCategory(
    "World Politics",
    MORE_PAGE_SIZE,
    false,
    currentPageParam,
    false,
    moreOffset
  );

  let moreArticlesList = moreArticlesRaw || [];
  if (moreArticlesList.length === 0) {
    moreArticlesList = sampleSubs.map((sub, i) => ({
      id: 9110 + i,
      slug: `world-politics-${sub.toLowerCase().replace(/\s+/g, "-")}-update-${i + 1}`,
      title: `${sub} Update: Major Legislative & Strategic Initiatives Moving Forward`,
      deck: `Policy experts and administration leaders review developments concerning ${sub} in an evolving regulatory climate.`,
      writer_name: "FLORIDA 24 STAFF",
      category: sub,
      subcategories: [sub],
      image: `https://picsum.photos/seed/wp-${sub.toLowerCase()}-${i}/800/600`,
      updated_at: new Date(Date.now() - (i + 3) * 3600000).toISOString(),
    } as any));
  }

  const mapToStory = (art: any): CategoryStory => ({
    title: art.title,
    deck: art.deck,
    image: art.image || "https://picsum.photos/seed/politics/800/600",
    byline: art.writer_name || "FLORIDA 24 STAFF",
    date: formatPublishDate(art.updated_at || art.created_at || new Date().toISOString()),
    slug: art.slug || slugify(art.title),
    category: "World Politics",
    categoryTag: extractWorldPoliticsTag(art),
  });

  const leadStory = mapToStory(initialArticles[0]);
  const sideStories = initialArticles.slice(1, 3).map(mapToStory);
  const moreStories = moreArticlesList.map(mapToStory);

  const totalCalculatedPages = Math.max(1, Math.ceil((totalArticles || 12) / MORE_PAGE_SIZE));

  const categoryData: CategoryPageData = {
    slug: "world-politics",
    name: "World Politics",
    description: "Deep-dive intelligence, congressional votes, White House directives, election analysis, and international diplomacy.",
    lead: leadStory,
    sideStories,
    moreStories,
    totalPages: totalCalculatedPages,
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
