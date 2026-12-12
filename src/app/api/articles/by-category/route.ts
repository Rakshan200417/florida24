export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getPublishedArticlesByCategory } from '@/lib/articleService';

const categoryIdToName: Record<string, string> = {
  world: 'World',
  'world-politics': 'World Politics',
  companies: 'Companies',
  startups: 'Startups',
  markets: 'Markets',
  economy: 'Economy',
  finance: 'Finance',
  technology: 'Technology',
  industries: 'Industries',
  leaders: 'Leaders',
  legal: 'Legal',
  investigations: 'Investigations',
  sports: 'Sports',
  'ufo-space': 'UFO & Space',
  opinion: 'Opinion',
  health: 'Health',
  education: 'Education',
  entertainment: 'Entertainment',
  science: 'Science',
};

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawCat = (searchParams.get('category') || 'world').toLowerCase().trim();
    const limit = Math.min(8, Math.max(1, Number(searchParams.get('limit')) || 4));
    const categoryName = categoryIdToName[rawCat] || rawCat;

    const { articles } = await getPublishedArticlesByCategory(categoryName, limit, false, 1, false);
    const mapped = (articles || []).map((a: any) => ({
      id: a.id,
      title: a.title,
      deck: a.deck || a.card_summary || '',
      slug: a.slug,
      writer_name: a.writer_name || 'Florida 24 Staff',
      image: a.image || `https://picsum.photos/seed/${a.id}/600/400`,
      category: a.category,
    }));

    return NextResponse.json({ articles: mapped }, { status: 200 });
  } catch (err: any) {
    console.error('[GET /api/articles/by-category Error]:', err);
    return NextResponse.json({ articles: [] }, { status: 200 });
  }
}
