export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { evaluateContributorStatus } from '@/lib/contributorService';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email') || '';
    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }
    const status = await evaluateContributorStatus(email);
    return NextResponse.json(status, { status: 200 });
  } catch (err: any) {
    console.error('[GET /api/contributor-status Error]:', err);
    return NextResponse.json({ error: 'Failed to check contributor status' }, { status: 500 });
  }
}
