import { MAX_CLOCK_SKEW_MS, mergeRow } from "./merge";
import { parseSyncRow } from "./schema";
import type {
  LocalStore,
  MergePolicy,
  RemoteAdapter,
  SyncEngine,
  SyncReport,
  SyncRow,
} from "./types";

export interface OutboxSyncOptions {
  readonly deviceId: string;
  readonly local: LocalStore;
  readonly remote: RemoteAdapter;
  /** Tables to sync and how conflicts are resolved; unlisted tables are not pulled. */
  readonly tables: Readonly<Record<string, MergePolicy>>;
  readonly batchSize?: number;
  readonly now?: () => Date;
}

/** Custom outbox sync engine from ADR-0003. Pushes first, then pulls each table. */
export class OutboxSyncEngine implements SyncEngine {
  private readonly batchSize: number;
  private readonly now: () => Date;

  constructor(private readonly opts: OutboxSyncOptions) {
    this.batchSize = opts.batchSize ?? 100;
    this.now = opts.now ?? (() => new Date());
  }

  /** Local write: stored and queued in one step; works with no network. */
  save(table: string, id: string, data: Record<string, unknown>): SyncRow {
    const existing = this.opts.local.get(table, id);
    const policy = this.opts.tables[table] ?? "last-writer-wins";
    if (policy === "append-only" && existing) return existing;
    const row: SyncRow = {
      table,
      id,
      data,
      updatedAt: this.now().toISOString(),
      deletedAt: null,
      deviceId: this.opts.deviceId,
    };
    this.opts.local.write(row);
    return row;
  }

  /** Soft delete: writes a tombstone so other devices learn about it. */
  remove(table: string, id: string): SyncRow | undefined {
    const existing = this.opts.local.get(table, id);
    if (!existing) return undefined;
    const stamp = this.now().toISOString();
    const row: SyncRow = {
      ...existing,
      updatedAt: stamp,
      deletedAt: stamp,
      deviceId: this.opts.deviceId,
    };
    this.opts.local.write(row);
    return row;
  }

  async sync(): Promise<SyncReport> {
    const pushed = await this.push();
    let pulled = 0;
    for (const [table, policy] of Object.entries(this.opts.tables)) {
      pulled += await this.pull(table, policy);
    }
    return { pushed, pulled };
  }

  private async push(): Promise<number> {
    const { local, remote } = this.opts;
    let total = 0;
    for (;;) {
      const batch = local.outbox(this.batchSize);
      const last = batch[batch.length - 1];
      if (!last) return total;
      await remote.push(batch.map((e) => e.row));
      // Acknowledged only after the server accepted the batch: a failure keeps everything.
      local.ackOutbox(last.seq);
      total += batch.length;
    }
  }

  private async pull(table: string, policy: MergePolicy): Promise<number> {
    const { local, remote } = this.opts;
    let total = 0;
    for (;;) {
      const before = local.getCursor(table);
      const { rows, cursor, hasMore } = await remote.pull(table, before);
      for (const raw of rows) {
        // Malformed server rows are skipped so one bad row cannot block the whole table.
        const incoming = parseSyncRow(raw);
        if (!incoming) continue;
        const existing = local.get(table, incoming.id);
        const winner = mergeRow(
          policy,
          existing,
          incoming,
          this.now().getTime() + MAX_CLOCK_SKEW_MS,
        );
        if (winner !== existing) local.applyRemote(winner);
      }
      // The cursor is saved page by page, so an interrupted pull resumes where it stopped.
      local.setCursor(table, cursor);
      total += rows.length;
      // A server that says "more" without moving the cursor would loop forever.
      if (!hasMore || cursor === before) return total;
    }
  }
}
