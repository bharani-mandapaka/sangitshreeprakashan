import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { isAdminRequest } from '@/lib/admin-auth';
import { buildBackup } from '@/lib/backup';

// A downloadable copy of the shop's own data (orders, books, notification rules, saved
// addresses, wishlists) as one JSON file, so there is a copy outside Supabase if
// something goes wrong. It is admin-only and contains customer names, phone numbers and
// addresses, so it is sent with no-store and should be kept somewhere private.
//
// The same data is emailed to the owner every week by the weekly digest job (lib/backup-email.ts).
// What is and isn't included is described in lib/backup.ts; BACKUP-AND-RESTORE.md covers restoring.

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: 'Not authenticated.' }, { status: 401 });
  }

  try {
    const result = await buildBackup(getSupabaseAdmin());
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 500 });

    return new NextResponse(JSON.stringify(result.file, null, 2), {
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="ssp-backup-${result.file.createdAt.slice(0, 10)}.json"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Backup failed.' }, { status: 500 });
  }
}
