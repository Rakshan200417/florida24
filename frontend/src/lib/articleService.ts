import { fetchBackendJson } from '@/lib/apiConfig';

export interface Article {
  id: number;
  writer_email: string;
  writer_name: string;
  title: string;
  slug: string;
  deck: string;
  content: string;
  category: string;
  subcategories: string;
  tags: string;
  read_time: string;
  status: string;
  card_summary: string;
  focus_keyword: string;
  meta_description: string;
  image: string;
  image_caption?: string;
  image_credit?: string;
  views: number;
  comments_count: number;
  homepage_placement: string;
  is_sponsored?: number | boolean;
  created_at: string;
  updated_at?: string;
}

export async function getPublishedArticlesByCategory(
  category: string,
  limit = 10,
  excludeHomepagePlaced = false,
  page = 1,
  mainCategoryOnly = false,
  customOffset?: number
): Promise<{ articles: Article[]; totalPages: number; currentPage: number; totalArticles: number }> {
  const params: Record<string, string> = {
    action: 'byCategory',
    category,
    limit: String(limit),
    excludeHomepagePlaced: String(excludeHomepagePlaced),
    page: String(page),
    mainCategoryOnly: String(mainCategoryOnly),
  };
  if (customOffset !== undefined) {
    params.customOffset = String(customOffset);
  }
  const qs = new URLSearchParams(params);
  return fetchBackendJson(`/api/public?${qs.toString()}`, {
    articles: [],
    totalPages: 0,
    currentPage: page,
    totalArticles: 0,
  });
}

export async function getArticlesByPlacement(placement: string, limit = 5): Promise<Article[]> {
  const qs = new URLSearchParams({
    action: 'byPlacement',
    placement,
    limit: String(limit),
  });
  const data = await fetchBackendJson<{ articles: Article[] }>(`/api/public?${qs.toString()}`, {
    articles: [],
  });
  return data.articles || [];
}

export async function getLatestPublishedArticles(
  limit = 10,
  excludeHomepagePlaced = false
): Promise<Article[]> {
  const qs = new URLSearchParams({
    action: 'latest',
    limit: String(limit),
    excludeHomepagePlaced: String(excludeHomepagePlaced),
  });
  const data = await fetchBackendJson<{ articles: Article[] }>(`/api/public?${qs.toString()}`, {
    articles: [],
  });
  return data.articles || [];
}

export async function getArticleBySlug(slug: string, incrementViews = false): Promise<Article | null> {
  const qs = new URLSearchParams({
    action: 'bySlug',
    slug,
    incrementViews: String(incrementViews),
  });
  const data = await fetchBackendJson<{ article: Article | null }>(`/api/public?${qs.toString()}`, {
    article: null,
  });
  return data.article || null;
}

export async function getRelatedArticles(
  category: string,
  currentSlug: string,
  limit = 4
): Promise<Article[]> {
  const qs = new URLSearchParams({
    action: 'related',
    category,
    currentSlug,
    limit: String(limit),
  });
  const data = await fetchBackendJson<{ articles: Article[] }>(`/api/public?${qs.toString()}`, {
    articles: [],
  });
  return data.articles || [];
}

export async function getArticlesByAuthorSlug(
  authorSlug: string,
  limit = 20,
  page = 1
): Promise<{ articles: Article[]; totalPages: number; currentPage: number; totalArticles: number }> {
  const qs = new URLSearchParams({
    action: 'byAuthor',
    authorSlug,
    limit: String(limit),
    page: String(page),
  });
  return fetchBackendJson(`/api/public?${qs.toString()}`, {
    articles: [],
    totalPages: 0,
    currentPage: page,
    totalArticles: 0,
  });
}

export async function getAuthorProfile(email: string): Promise<any | null> {
  if (!email) return null;
  const qs = new URLSearchParams({ action: 'authorProfile', email });
  const data = await fetchBackendJson<{ profile: any | null }>(`/api/public?${qs.toString()}`, {
    profile: null,
  });
  return data.profile || null;
}

export async function getAuthorProfileByName(name: string): Promise<any | null> {
  if (!name) return null;
  const qs = new URLSearchParams({ action: 'authorProfileByName', name });
  const data = await fetchBackendJson<{ profile: any | null }>(`/api/public?${qs.toString()}`, {
    profile: null,
  });
  return data.profile || null;
}

export async function getMostReadArticlesByAuthor(
  authorName: string,
  limit = 5
): Promise<Article[]> {
  if (!authorName) return [];
  const qs = new URLSearchParams({
    action: 'mostReadByAuthor',
    authorName,
    limit: String(limit),
  });
  const data = await fetchBackendJson<{ articles: Article[] }>(`/api/public?${qs.toString()}`, {
    articles: [],
  });
  return data.articles || [];
}
