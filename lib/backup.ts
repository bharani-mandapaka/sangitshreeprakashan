import type { SupabaseClient } from '@supabase/supabase-js';

// The shop's own data as one JSON structure. Used by the admin "Download backup" button and by the
// weekly backup email (lib/backup-email.ts), so both always produce the same thing.
//
// Not included: customer login accounts (they live in Supabase Auth, which the data API can't
// export), uploaded images in Storage, and throwaway data (one-time codes, rate-limit counters).
// See BACKUP-AND-RESTORE.md for how to restore from it.

export const BACKUP_TABLES = ['books', 'orders', 'order_items', 'notification_rules', 'saved_addresses', 'wishlist'] as const;
const PAGE = 1000; // Supabase returns at most 1000 rows per request

export interface BackupFile {
  app: 'sangit-shree-prakashan';
  createdAt: string;
  counts: Record<string, number>;
  skipped: Record<string, string>;
  tables: Record<string, unknown[]>;
}

export async function buildBackup(db: SupabaseClient): Promise<{ ok: true; file: BackupFile } | { ok: false; error: string }> {
  const tables: Record<string, unknown[]> = {};
  const skipped: Record<string, string> = {};

  for (const table of BACKUP_TABLES) {
    const rows: unknown[] = [];
    for (let from = 0; ; from += PAGE) {
      const { data, error } = await db.from(table).select('*').order('id', { ascending: true }).range(from, from + PAGE - 1);
      if (error) {
        // A table that doesn't exist yet (e.g. saved_addresses on an older database) is skipped and
        // noted in the file, but a real failure must not produce a "backup".
        if (error.code === 'PGRST205') { skipped[table] = 'table does not exist'; break; }
        return { ok: false, error: `Backup stopped: could not read ${table} (${error.message}).` };
      }
      rows.push(...(data ?? []));
      if (!data || data.length < PAGE) break;
    }
    if (!(table in skipped)) tables[table] = rows;
  }

  const counts = Object.fromEntries(Object.entries(tables).map(([t, r]) => [t, r.length]));
  return { ok: true, file: { app: 'sangit-shree-prakashan', createdAt: new Date().toISOString(), counts, skipped, tables } };
}

// ── How full the free plans are ────────────────────────────────────────────────────────────────
// Supabase Free: 500 MB database, 1 GB file storage. The weekly email warns at 80%.
export const FREE_DB_BYTES = 500 * 1024 * 1024;
export const FREE_STORAGE_BYTES = 1024 * 1024 * 1024;
export const WARN_AT = 0.8;

const COUNTED_TABLES = [...BACKUP_TABLES, 'analytics_events', 'error_logs', 'notification_logs', 'rate_limit_hits', 'phone_otps'] as const;

export interface UsageReport {
  /** Real database size; null until usage-stats.sql has been run in Supabase. */
  dbBytes: number | null;
  /** Total size of files in Storage; null if it could not be read. */
  storageBytes: number | null;
  /** Rows per table; null for a table that doesn't exist or couldn't be counted. */
  rowCounts: Record<string, number | null>;
}

async function sumStorage(db: SupabaseClient): Promise<number | null> {
  try {
    const { data: buckets, error } = await db.storage.listBuckets();
    if (error || !buckets) return null;
    let total = 0;
    let seen = 0;
    // Safety stops, far above what the shop will hold, so an odd folder layout can never loop forever.
    const MAX_OBJECTS = 20000;
    const MAX_FOLDERS = 2000;
    const MAX_DEPTH = 6;
    let folders = 0;

    const walk = async (bucket: string, prefix: string, depth: number): Promise<void> => {
      if (depth > MAX_DEPTH || folders++ > MAX_FOLDERS) return;
      for (let offset = 0; seen < MAX_OBJECTS; offset += 1000) {
        const { data, error: listError } = await db.storage.from(bucket).list(prefix, { limit: 1000, offset });
        if (listError) throw listError;
        if (!data || data.length === 0) break;
        for (const item of data) {
          // A folder has no id; a file does.
          if (!item.id) await walk(bucket, prefix ? `${prefix}/${item.name}` : item.name, depth + 1);
          else { total += Number((item.metadata as { size?: number } | null)?.size ?? 0); seen++; }
        }
        if (data.length < 1000) break;
      }
    };

    for (const b of buckets) await walk(b.name, '', 0);
    return total;
  } catch {
    return null;
  }
}

export async function getUsageReport(db: SupabaseClient): Promise<UsageReport> {
  const rowCounts: Record<string, number | null> = {};
  await Promise.all(COUNTED_TABLES.map(async (t) => {
    try {
      const { count, error } = await db.from(t).select('*', { count: 'exact', head: true });
      rowCounts[t] = error ? null : count ?? 0;
    } catch {
      rowCounts[t] = null;
    }
  }));

  let dbBytes: number | null = null;
  try {
    // Exists only after usage-stats.sql has been run.
    const { data, error } = await db.rpc('get_db_size_bytes');
    if (!error && data != null) dbBytes = Number(data);
  } catch {
    /* leave null */
  }

  return { dbBytes, storageBytes: await sumStorage(db), rowCounts };
}
