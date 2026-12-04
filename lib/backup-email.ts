import { gzipSync } from 'node:zlib';
import { Resend } from 'resend';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { buildBackup, getUsageReport, BACKUP_TABLES, FREE_DB_BYTES, FREE_STORAGE_BYTES, WARN_AT } from '@/lib/backup';
import { logError } from '@/lib/error-log';
import { CONTACT } from '@/lib/utils';

// The free Supabase plan makes no automatic backups, so once a week the site emails the owner a
// compressed copy of the shop's data, plus a short note on how full the free plans are. It runs
// from the weekly digest job (app/api/cron/weekly-digest), because the free Vercel plan allows
// very few scheduled jobs and the project already uses them.
//
// It never throws: a failure is logged as a critical error (which alerts the owner) and reported
// back to the caller. The file holds customers' names, phones and addresses, so it goes only to
// BACKUP_EMAIL_TO (default: the shop's own address).

// Resend allows 40 MB per email, counted after the attachment is encoded (base64 adds about a third),
// so the largest file that fits is about 30 MB; stay safely under it.
const MAX_ATTACHMENT_BYTES = 28 * 1024 * 1024;
const MANY_ROWS = 100_000;

export interface BackupEmailResult {
  sent: boolean;
  reason?: string;
}

const mb = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;
const pct = (used: number, of: number) => `${Math.round((used / of) * 100)}%`;
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export async function sendWeeklyBackupEmail(): Promise<BackupEmailResult> {
  const fail = async (reason: string): Promise<BackupEmailResult> => {
    await logError('cron/weekly-backup', reason, { severity: 'critical', details: { note: 'The weekly backup email was not sent.' } });
    return { sent: false, reason };
  };

  try {
    const db = getSupabaseAdmin();

    const built = await buildBackup(db);
    if (!built.ok) return await fail(built.error);

    const usage = await getUsageReport(db);
    const json = JSON.stringify(built.file);
    const gz = gzipSync(Buffer.from(json, 'utf8'));
    const date = built.file.createdAt.slice(0, 10);

    const warnings: string[] = [];
    const notes: string[] = [];
    const attach = gz.length <= MAX_ATTACHMENT_BYTES;
    if (!attach) warnings.push(`The backup is ${mb(gz.length)} compressed, too big to attach (limit about 28 MB). Download it from Admin → System instead.`);

    if (usage.dbBytes == null) {
      notes.push('The database size is not measured yet. Run usage-stats.sql in the Supabase SQL editor to see it here.');
    } else if (usage.dbBytes >= WARN_AT * FREE_DB_BYTES) {
      warnings.push(`The database is using ${mb(usage.dbBytes)} of the free 500 MB (${pct(usage.dbBytes, FREE_DB_BYTES)}). Time to clear old rows or move to a bigger plan.`);
    }
    if (usage.storageBytes != null && usage.storageBytes >= WARN_AT * FREE_STORAGE_BYTES) {
      warnings.push(`File storage is using ${mb(usage.storageBytes)} of the free 1 GB (${pct(usage.storageBytes, FREE_STORAGE_BYTES)}). Delete unused images.`);
    }
    for (const [table, n] of Object.entries(usage.rowCounts)) {
      if (n != null && n >= MANY_ROWS && !(BACKUP_TABLES as readonly string[]).includes(table)) {
        warnings.push(`${table} holds ${n.toLocaleString('en-IN')} rows. Old rows can be cleared to save space.`);
      }
    }

    const rowsHtml = Object.entries(built.file.counts)
      .map(([t, n]) => `<tr><td style="padding:2px 14px 2px 0">${esc(t)}</td><td style="text-align:right">${n.toLocaleString('en-IN')}</td></tr>`)
      .join('');
    const skippedHtml = Object.keys(built.file.skipped).length
      ? `<p>Skipped (table not found): ${esc(Object.keys(built.file.skipped).join(', '))}</p>` : '';
    const usageLines = [
      usage.dbBytes != null ? `Database: ${mb(usage.dbBytes)} of 500 MB (${pct(usage.dbBytes, FREE_DB_BYTES)})` : null,
      usage.storageBytes != null ? `File storage: ${mb(usage.storageBytes)} of 1 GB (${pct(usage.storageBytes, FREE_STORAGE_BYTES)})` : null,
    ].filter(Boolean) as string[];

    const html = `
<div style="font-family:Arial,sans-serif;font-size:14px;color:#222;max-width:560px">
  <h2 style="margin:0 0 8px">Weekly backup, ${esc(date)}</h2>
  <p>${attach ? `Attached: <b>ssp-backup-${esc(date)}.json.gz</b> (${mb(gz.length)}).` : 'The backup could not be attached this week.'} Keep it somewhere private: it contains customers' names, phone numbers and addresses.</p>
  ${warnings.length ? `<div style="background:#fff3cd;border-left:4px solid #e0a800;padding:8px 12px;margin:12px 0"><b>Needs attention</b><ul style="margin:6px 0 0 18px;padding:0">${warnings.map((w) => `<li>${esc(w)}</li>`).join('')}</ul></div>` : '<p style="color:#2e7d32"><b>Nothing needs attention this week.</b></p>'}
  <p style="margin:12px 0 4px"><b>What is in the backup</b></p>
  <table style="border-collapse:collapse">${rowsHtml}</table>
  ${skippedHtml}
  ${usageLines.length ? `<p style="margin:12px 0 4px"><b>How full the free plans are</b></p><p style="margin:0">${usageLines.map(esc).join('<br>')}</p>` : ''}
  ${notes.length ? `<p style="color:#666">${notes.map(esc).join('<br>')}</p>` : ''}
  <p style="color:#666;margin-top:16px">Not in this file: customer login accounts and uploaded images (Supabase keeps those). To restore, unzip it and follow BACKUP-AND-RESTORE.md, or run <code>node scripts/restore-backup.mjs ssp-backup-${esc(date)}.json.gz</code>.</p>
  <p style="color:#666">If this email stops arriving on Mondays, something is wrong: check Admin → System.</p>
</div>`;

    const key = process.env.RESEND_API_KEY;
    if (!key) return await fail('RESEND_API_KEY is not set, so the weekly backup email cannot be sent.');

    const { error } = await new Resend(key).emails.send({
      from: `Sangit Shree Prakashan <${process.env.RESEND_FROM_EMAIL || 'orders@sangitshreeprakashan.com'}>`,
      to: process.env.BACKUP_EMAIL_TO || CONTACT.email1,
      subject: `${warnings.length ? '[Needs attention] ' : ''}Weekly backup, Sangit Shree Prakashan, ${date}`,
      html,
      ...(attach ? { attachments: [{ filename: `ssp-backup-${date}.json.gz`, content: gz }] } : {}),
    });
    if (error) return await fail(`Resend rejected the backup email: ${error.message}`);

    return { sent: true };
  } catch (err) {
    return await fail(err instanceof Error ? err.message : String(err));
  }
}
