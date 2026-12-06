export const dynamic = 'force-dynamic';

import type { Metadata } from "next";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import CategoryPage from "@/components/category/CategoryPage";
import WorldCategoryPage from "@/components/category/WorldCategoryPage";
import { getPublishedArticlesByCategory } from "@/lib/articleService";
import type { CategoryPageData, CategoryStory } from "@/components/category/categoryData";
import { getMockArticlesByCategory, EDITORIAL_NEWS_IMAGES } from "@/data/mockArticlesCatalog";

import { formatPublishDate } from "@/utils/dateFormatter";

// Note: Removed generateStaticParams so this page dynamically renders on every request
// or you can implement it to query all distinct categories from DB if needed.

const categorySlugMap: Record<string, string> = {
  // Main Sections
  "world": "World",
  "world-politics": "World Politics",
  "companies": "Companies",
  "startups": "Startups",
  "markets": "Markets",
  "economy": "Economy",
  "finance": "Finance",
  "leaders": "Leaders",
  "industries": "Industries",
  "technology": "Technology",
  "legal": "Legal",
  "investigations": "Investigations",
  "sports": "Sports",
  "ufo-space": "UFO & Space",
  "opinion": "Opinion",
  "health": "Health",
  "education": "Education",
  "entertainment": "Entertainment",
  "science": "Science",
  "interview": "Interview",
  "business": "Business",

  // World Politics Subcategories
  "congress": "Congress",
  "white-house": "White House",
  "election": "Election",
  "united-nations": "United Nations",

  // World Regions
  "asia": "Asia",
  "middle-east": "Middle East",
  "europe": "Europe",
  "britain": "Britain",
  "africa": "Africa",
  "china": "China",
  "united-states": "United States",

  // Companies Subcategories
  "corporate-announcements": "Corporate Announcements",
  "mergers-acquisitions": "Mergers & Acquisitions",
  "leadership-changes": "Leadership Changes",

  // Startups Subcategories
  "funding-investment": "Funding & Investment",
  "founder-stories": "Founder Stories",
  "venture-capital": "Venture Capital",
  "startup-failures": "Startup Failures",

  // Markets Subcategories
  "stock-market": "Stock Market",
  "bonds": "Bonds",
  "mutual-funds": "Mutual Funds",

  // Economy Subcategories
  "gdp-economic-growth": "GDP & Economic Growth",
  "employment": "Employment",
  "government-economic-policies": "Government Economic Policies",

  // Finance Subcategories
  "digital-banking": "Digital Banking",
  "fintech": "FinTech",
  "banking-industry": "Banking Industry",
  "loans-lending": "Loans & Lending",

  // Technology Subcategories
  "artificial-intelligence": "Artificial Intelligence",
  "cybersecurity": "Cybersecurity",
  "gadgets-devices": "Gadgets & Devices",
  "software": "Software",

  // Industries Subcategories
  "manufacturing": "Manufacturing",
  "energy": "Energy",
  "pharmaceuticals": "Pharmaceuticals",
  "automobile": "Automobile",
  "agriculture-business": "Agriculture Business",
  "construction": "Construction",
  "design": "Design",
  "textiles": "Textiles",

  // Leaders Subcategories
  "business-leaders": "Business Leaders",
  "ceo-interviews": "CEO Interviews",
  "executive-appointments": "Executive Appointments",
  "leadership-strategies": "Leadership Strategies",

  // Legal Subcategories
  "courts": "Courts",
  "laws-regulations": "Laws & Regulations",
  "corporate-law": "Corporate Law",
  "legal-affairs": "Legal Affairs",

  // Investigations Subcategories
  "investigative-reports": "Investigative Reports",
  "corruption": "Corruption",
  "exposes": "Exposés",
  "public-accountability": "Public Accountability",

  // Sports Subcategories
  "football": "Football",
  "cricket": "Cricket",
  "basketball": "Basketball",
  "tennis": "Tennis",

  // UFO & Space Subcategories
  "ufo-sightings": "UFO Sightings",
  "uap-investigations": "UAP Investigations",
  "astronomy": "Astronomy",
  "space-exploration": "Space Exploration",

  // Opinion Subcategories
  "editorials": "Editorials",
};

function resolveCategoryName(slug: string): string {
  const normalized = slug.toLowerCase().trim();
  if (categorySlugMap[normalized]) {
    return categorySlugMap[normalized];
  }
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const formattedName = resolveCategoryName(params.slug);
  return {
    title: `${formattedName} News, Analysis and Updates - Florida 24`,
    description: `Latest news and updates about ${formattedName}.`,
  };
}

export default async function CategoryRoute({ params, searchParams }: { params: { slug: string }, searchParams: { page?: string } }) {
  if (params.slug.toLowerCase() === "world") {
    return <WorldCategoryPage searchParams={searchParams} />;
  }

  // Convert slug back to proper category string
  const categoryName = resolveCategoryName(params.slug);
  
  const currentPageParam = Math.max(1, Number(searchParams?.page) || 1);
  const MORE_PAGE_SIZE = 10;

  // 1. Fetch top 3 featured articles (Lead + 2 side stories) - always fixed on every page
  const { articles: topArticles } = await getPublishedArticlesByCategory(
    categoryName,
    3,
    false,
    1,
    false,
    0
  );

  let initialArticles = topArticles || [];
  const curatedMocks = getMockArticlesByCategory(categoryName, 10);

  // If there are no DB articles (e.g. Vercel preview without backend DB), fill with curated mock stories + real Unsplash images
  if (initialArticles.length === 0) {
    initialArticles = curatedMocks.slice(0, 3) as any;
  }

  // 2. Fetch the paginated "More News" stories (10 per page, offset by top 3)
  const moreOffset = 3 + (currentPageParam - 1) * MORE_PAGE_SIZE;
  const { articles: moreArticlesRaw, totalArticles = 0 } = await getPublishedArticlesByCategory(
    categoryName,
    MORE_PAGE_SIZE,
    false,
    currentPageParam,
    false,
    moreOffset
  );

  let moreArticlesList = moreArticlesRaw || [];
  if (moreArticlesList.length === 0) {
    moreArticlesList = curatedMocks.slice(3, 10) as any;
  }

  // Remaining articles for the "More News" section after the top 3
  const totalMoreNewsCount = Math.max(moreArticlesList.length, totalArticles - 3);
  const totalMorePages = Math.max(1, Math.ceil(totalMoreNewsCount / MORE_PAGE_SIZE));

  const mapToStory = (article: any, idx: number = 0): CategoryStory => {
    return {
      title: article.title,
      deck: article.deck,
      byline: article.writer_name || 'RAKSHAN',
      image: article.image || EDITORIAL_NEWS_IMAGES[idx % EDITORIAL_NEWS_IMAGES.length],
      slug: article.slug,
      date: formatPublishDate(article.updated_at || article.created_at),
      categoryTag: undefined, // Only World category displays #region tag
      category: categoryName,
    };
  };

  const leadArticle = mapToStory(initialArticles[0]);
  const sideStories = initialArticles.slice(1, 3).map(mapToStory);
  const moreStories = moreArticlesList.map(mapToStory);

  const categoryData: CategoryPageData = {
    slug: params.slug,
    name: categoryName,
    description: `Latest news, analysis, and updates about ${categoryName}.`,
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
