import { clampRow, MAX_CLOCK_SKEW_MS, mergeRow } from "./merge";
import type {
  LocalStore,
  MergePolicy,
  OutboxEntry,
  PullResult,
  RemoteAdapter,
  SyncRow,
} from "./types";

const key = (table: string, id: string): string => `${table}/${id}`;

/** In-memory LocalStore used by tests and as the reference for the SQLite adapter. */
export class MemoryLocalStore implements LocalStore {
  private rows = new Map<string, SyncRow>();
  private queue: OutboxEntry[] = [];
  private nextSeq = 1;
  private cursors = new Map<string, string>();

  write(row: SyncRow): void {
    this.rows.set(key(row.table, row.id), row);
    this.queue.push({ seq: this.nextSeq++, row });
  }
  get(table: string, id: string): SyncRow | undefined {
    return this.rows.get(key(table, id));
  }
  outbox(limit: number): readonly OutboxEntry[] {
    return this.queue.slice(0, limit);
  }
  ackOutbox(throughSeq: number): void {
    this.queue = this.queue.filter((e) => e.seq > throughSeq);
  }
  getCursor(table: string): string | null {
    return this.cursors.get(table) ?? null;
  }
  setCursor(table: string, cursor: string): void {
    this.cursors.set(table, cursor);
  }
  applyRemote(row: SyncRow): void {
    this.rows.set(key(row.table, row.id), row);
  }
}

/** In-memory server: applies the same merge policy and numbers changes for cursors. */
export class MemoryRemote implements RemoteAdapter {
  private rows = new Map<string, { row: SyncRow; seq: number }>();
  private seq = 0;
  /** When set, the next call rejects with this error (simulates a dropped connection). */
  failNext: Error | null = null;

  constructor(
    private readonly policies: Readonly<Record<string, MergePolicy>>,
    /** Maximum rows per pull page; unlimited when omitted. */
    private readonly pageSize: number = Number.POSITIVE_INFINITY,
    /** Server clock; writer timestamps are clamped against it on push (ADR-0008). */
    private readonly now: () => Date = () => new Date(),
  ) {}

  private policy(table: string): MergePolicy {
    return this.policies[table] ?? "last-writer-wins";
  }

  private maybeFail(): void {
    if (this.failNext) {
      const err = this.failNext;
      this.failNext = null;
      throw err;
    }
  }

  push(rows: readonly SyncRow[]): Promise<void> {
    try {
      this.maybeFail();
    } catch (e) {
      return Promise.reject(e instanceof Error ? e : new Error(String(e)));
    }
    for (const raw of rows) {
      const row = clampRow(raw, this.now().getTime());
      const k = key(row.table, row.id);
      const current = this.rows.get(k);
      const winner = mergeRow(
        this.policy(row.table),
        current?.row,
        row,
        this.now().getTime() + MAX_CLOCK_SKEW_MS,
      );
      if (winner !== current?.row) this.rows.set(k, { row: winner, seq: ++this.seq });
    }
    return Promise.resolve();
  }

  pull(table: string, cursor: string | null): Promise<PullResult> {
    try {
      this.maybeFail();
    } catch (e) {
      return Promise.reject(e instanceof Error ? e : new Error(String(e)));
    }
    const after = cursor === null ? 0 : Number(cursor);
    const all = [...this.rows.values()]
      .filter((e) => e.row.table === table && e.seq > after)
      .sort((x, y) => x.seq - y.seq);
    const changed = all.slice(0, this.pageSize);
    const last = changed[changed.length - 1];
    return Promise.resolve({
      rows: changed.map((e) => e.row),
      cursor: last ? String(last.seq) : (cursor ?? "0"),
      hasMore: all.length > changed.length,
    });
  }
}
