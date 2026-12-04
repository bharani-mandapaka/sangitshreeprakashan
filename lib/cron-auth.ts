import { NextRequest, NextResponse } from 'next/server';

// Gate for the scheduled-job routes (daily and weekly digest). Vercel's scheduler sends
// "Authorization: Bearer <CRON_SECRET>" on its own when CRON_SECRET is set in the project.
//
// In production the secret is required: without it the routes refuse to run, so they can never
// quietly be open to anyone (the weekly job emails a full backup of customer data). Outside
// production (local development, previews) a missing secret skips the check, for testing.
// Returns a response to send back when the request must be refused, or null to carry on.
export function refuseUnlessCron(req: NextRequest): NextResponse | null {
  const secret = process.env.CRON_SECRET;
  if (process.env.VERCEL_ENV === 'production' && !secret) {
    return NextResponse.json({ error: 'CRON_SECRET is not set.' }, { status: 500 });
  }
  if (secret && req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return null;
}
