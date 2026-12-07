import type { SqliteDb } from "./sqliteStore";

/** Small device-local key-value storage for preferences (language, units). Never synced. */
export interface KeyValueStore {
  get(key: string): string | null;
  set(key: string, value: string): void;
}

/** Key-value store in the app's SQLite database (table `local_prefs`). */
export class SqliteKeyValue implements KeyValueStore {
  constructor(private readonly db: SqliteDb) {
    db.execSync("CREATE TABLE IF NOT EXISTS local_prefs (k TEXT PRIMARY KEY NOT NULL, v TEXT NOT NULL)");
  }

  get(key: string): string | null {
    return this.db.getFirstSync<{ v: string }>("SELECT v FROM local_prefs WHERE k = ?", [key])?.v ?? null;
  }

  set(key: string, value: string): void {
    this.db.runSync(
      "INSERT INTO local_prefs (k, v) VALUES (?, ?) ON CONFLICT (k) DO UPDATE SET v = excluded.v",
      [key, value],
    );
  }
}

/** Session-only fallback when no durable storage is available. */
export class MemoryKeyValue implements KeyValueStore {
  private readonly map = new Map<string, string>();
  get(key: string): string | null {
    return this.map.get(key) ?? null;
  }
  set(key: string, value: string): void {
    this.map.set(key, value);
  }
}

/** Wraps a store so that read and write failures never crash the app (the value is then session-only). */
export function resilient(primary: KeyValueStore): KeyValueStore {
  const memory = new MemoryKeyValue();
  return {
    get(key) {
      // A value set this session wins: the durable write may have failed, leaving a stale primary.
      const local = memory.get(key);
      if (local !== null) return local;
      try {
        return primary.get(key);
      } catch {
        return null;
      }
    },
    set(key, value) {
      memory.set(key, value);
      try {
        primary.set(key, value);
      } catch {
        // durable storage failed: the choice lasts for this session only
      }
    },
  };
}
