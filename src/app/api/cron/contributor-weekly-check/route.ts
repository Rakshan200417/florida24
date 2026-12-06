export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { runWeeklyContributorSweep } from '@/lib/contributorService';

/**
 * GET /api/cron/contributor-weekly-check
 * Triggers an immediate sweep of all active contributors:
 * - On Sunday (00:00+): dispatches Reminder Emails to contributors with < 5/5 articles.
 * - On Monday (00:00+): auto-suspends contributors who missed 5/5 in the previous week & sends Suspension Emails.
 * Can be invoked by Vercel Cron (e.g. "0 0 * * 0,1") or manually by Admin.
 */
export async function GET() {
  try {
    const result = await runWeeklyContributorSweep(true);
    return NextResponse.json(
      {
        success: true,
        timestamp: new Date().toISOString(),
        ...result,
      },
      { status: 200 }
    );
  } catch (err: any) {
    console.error('[Cron Contributor Weekly Check Error]:', err);
    return NextResponse.json(
      { error: 'Failed to run weekly contributor check', details: err?.message },
      { status: 500 }
    );
  }
}
