import type { LocalStore, OutboxEntry, SyncRow } from "@kinelo/shared";

/** The subset of expo-sqlite's SQLiteDatabase used here (synchronous API), so tests can fake it. */
export interface SqliteDb {
  execSync(source: string): void;
  runSync(source: string, params: (string | number | null)[]): unknown;
  getFirstSync<T>(source: string, params: (string | number | null)[]): T | null;
  getAllSync<T>(source: string, params: (string | number | null)[]): T[];
  withTransactionSync(task: () => void): void;
}

interface RowRecord {
  tbl: string;
  id: string;
  data: string;
  updated_at: string;
  deleted_at: string | null;
  device_id: string;
}

interface OutboxRecord extends RowRecord {
  seq: number;
}

/** Bump when the schema changes; migrations run in order from the stored `user_version`. */
const MIGRATIONS: readonly string[] = [
  `CREATE TABLE IF NOT EXISTS sync_rows (
     tbl TEXT NOT NULL,
     id TEXT NOT NULL,
     data TEXT NOT NULL,
     updated_at TEXT NOT NULL,
     deleted_at TEXT,
     device_id TEXT NOT NULL,
     PRIMARY KEY (tbl, id)
   );
   CREATE TABLE IF NOT EXISTS sync_outbox (
     seq INTEGER PRIMARY KEY AUTOINCREMENT,
     tbl TEXT NOT NULL,
     id TEXT NOT NULL,
     data TEXT NOT NULL,
     updated_at TEXT NOT NULL,
     deleted_at TEXT,
     device_id TEXT NOT NULL
   );
   CREATE TABLE IF NOT EXISTS sync_cursors (
     tbl TEXT PRIMARY KEY NOT NULL,
     cursor TEXT NOT NULL
   );`,
];

/** Returns undefined when the stored JSON is corrupt, so one bad row never breaks a read. */
function toRow(r: RowRecord): SyncRow | undefined {
  let data: unknown;
  try {
    data = JSON.parse(r.data);
  } catch {
    return undefined;
  }
  if (typeof data !== "object" || data === null || Array.isArray(data)) return undefined;
  return {
    table: r.tbl,
    id: r.id,
    data: data as Record<string, unknown>,
    updatedAt: r.updated_at,
    deletedAt: r.deleted_at,
    deviceId: r.device_id,
  };
}

const UPSERT = `INSERT INTO sync_rows (tbl, id, data, updated_at, deleted_at, device_id)
  VALUES (?, ?, ?, ?, ?, ?)
  ON CONFLICT (tbl, id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at,
    deleted_at = excluded.deleted_at, device_id = excluded.device_id`;

/**
 * LocalStore backed by SQLite (ADR-0003). `write` stores the row and queues it in the outbox in
 * one transaction, so a crash can never leave a saved row without its pending upload.
 */
export class SqliteLocalStore implements LocalStore {
  constructor(private readonly db: SqliteDb) {
    this.migrate();
  }

  private migrate(): void {
    const current = this.db.getFirstSync<{ user_version: number }>("PRAGMA user_version", []);
    const from = current?.user_version ?? 0;
    for (let v = from; v < MIGRATIONS.length; v++) {
      const sql = MIGRATIONS[v];
      if (sql === undefined) continue;
      this.db.withTransactionSync(() => {
        this.db.execSync(sql);
        // PRAGMA does not accept bound parameters; `v + 1` is a trusted integer.
        this.db.execSync(`PRAGMA user_version = ${v + 1}`);
      });
    }
  }

  write(row: SyncRow): void {
    const params = [
      row.table,
      row.id,
      JSON.stringify(row.data),
      row.updatedAt,
      row.deletedAt,
      row.deviceId,
    ];
    this.db.withTransactionSync(() => {
      this.db.runSync(UPSERT, params);
      this.db.runSync(
        `INSERT INTO sync_outbox (tbl, id, data, updated_at, deleted_at, device_id)
         VALUES (?, ?, ?, ?, ?, ?)`,
        params,
      );
    });
  }

  get(table: string, id: string): SyncRow | undefined {
    const r = this.db.getFirstSync<RowRecord>(
      "SELECT tbl, id, data, updated_at, deleted_at, device_id FROM sync_rows WHERE tbl = ? AND id = ?",
      [table, id],
    );
    return r ? toRow(r) : undefined; // corrupt rows read as missing
  }

  outbox(limit: number): readonly OutboxEntry[] {
    return this.db
      .getAllSync<OutboxRecord>(
        `SELECT seq, tbl, id, data, updated_at, deleted_at, device_id
         FROM sync_outbox ORDER BY seq LIMIT ?`,
        [limit],
      )
      .flatMap((r) => {
        // A corrupt entry is skipped (never blocks the queue); ackOutbox removes it later.
        const row = toRow(r);
        return row ? [{ seq: r.seq, row }] : [];
      });
  }

  ackOutbox(throughSeq: number): void {
    this.db.runSync("DELETE FROM sync_outbox WHERE seq <= ?", [throughSeq]);
  }

  getCursor(table: string): string | null {
    const r = this.db.getFirstSync<{ cursor: string }>(
      "SELECT cursor FROM sync_cursors WHERE tbl = ?",
      [table],
    );
    return r?.cursor ?? null;
  }

  setCursor(table: string, cursor: string): void {
    this.db.runSync(
      `INSERT INTO sync_cursors (tbl, cursor) VALUES (?, ?)
       ON CONFLICT (tbl) DO UPDATE SET cursor = excluded.cursor`,
      [table, cursor],
    );
  }

  applyRemote(row: SyncRow): void {
    this.db.runSync(UPSERT, [
      row.table,
      row.id,
      JSON.stringify(row.data),
      row.updatedAt,
      row.deletedAt,
      row.deviceId,
    ]);
  }
}
