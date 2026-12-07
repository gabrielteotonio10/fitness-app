/**
 * Sync contracts for the offline-first data layer (ADR-0003).
 * The engine is pure TypeScript: SQLite and Supabase adapters implement these interfaces.
 */

/** A synced row. `id` is a client-generated uuid; deletes are tombstones (`deletedAt`). */
export interface SyncRow {
  readonly table: string;
  readonly id: string;
  readonly data: Readonly<Record<string, unknown>>;
  /** ISO-8601 UTC timestamp of the last local edit (the writer clock). */
  readonly updatedAt: string;
  readonly deletedAt: string | null;
  readonly deviceId: string;
}

/** Append-only tables never conflict: the first write of an id wins and is never edited. */
export type MergePolicy = "append-only" | "last-writer-wins";

export interface OutboxEntry {
  /** Monotonic local sequence number. */
  readonly seq: number;
  readonly row: SyncRow;
}

export interface PullResult {
  readonly rows: readonly SyncRow[];
  /** Opaque cursor to send on the next pull; unchanged when `rows` is empty. */
  readonly cursor: string;
  /** True when more changes remain after `cursor`; the engine keeps pulling until false. */
  readonly hasMore: boolean;
}

/** Server side. `push` must be idempotent: re-sending the same rows changes nothing. */
export interface RemoteAdapter {
  push(rows: readonly SyncRow[]): Promise<void>;
  pull(table: string, cursor: string | null): Promise<PullResult>;
}

/** Device side. `write` stores the row and queues it in the outbox atomically. */
export interface LocalStore {
  write(row: SyncRow): void;
  get(table: string, id: string): SyncRow | undefined;
  outbox(limit: number): readonly OutboxEntry[];
  /** Removes entries up to and including `seq` once the server accepted them. */
  ackOutbox(throughSeq: number): void;
  getCursor(table: string): string | null;
  setCursor(table: string, cursor: string): void;
  /** Stores a row that came from the server without queueing it again. */
  applyRemote(row: SyncRow): void;
}

export interface SyncReport {
  readonly pushed: number;
  readonly pulled: number;
}

export interface SyncEngine {
  /** Pushes pending changes, then pulls each registered table. Throws on network failure. */
  sync(): Promise<SyncReport>;
}
