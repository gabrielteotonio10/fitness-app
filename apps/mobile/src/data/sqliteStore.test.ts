import { describe, expect, it } from "vitest";
import { MemoryRemote, OutboxSyncEngine, type SyncRow } from "@kinelo/shared";
import { SqliteLocalStore, type SqliteDb } from "./sqliteStore";

type Param = string | number | null;
interface NodeStatement {
  run(...p: Param[]): unknown;
  get(...p: Param[]): unknown;
  all(...p: Param[]): unknown[];
}
interface NodeDb {
  exec(sql: string): void;
  close(): void;
  prepare(sql: string): NodeStatement;
}

/** Adapts node:sqlite to the expo-sqlite synchronous API subset the store uses. */
// Module name kept in a variable so the mobile tsconfig (no Node types) does not resolve it.
const nodeSqlite: string = "node:sqlite";
const { DatabaseSync } = (await import(nodeSqlite)) as unknown as {
  DatabaseSync: new (path: string) => NodeDb;
};

function nodeDb(path = ":memory:"): SqliteDb & { raw: NodeDb } {
  const db = new DatabaseSync(path);
  return {
    raw: db,
    execSync: (s) => db.exec(s),
    runSync: (s, p) => db.prepare(s).run(...p),
    getFirstSync: <T>(s: string, p: Param[]) =>
      (db.prepare(s).get(...p) as T | undefined) ?? null,
    getAllSync: <T>(s: string, p: Param[]) => db.prepare(s).all(...p) as T[],
    withTransactionSync: (task) => {
      db.exec("BEGIN");
      try {
        task();
        db.exec("COMMIT");
      } catch (e) {
        db.exec("ROLLBACK");
        throw e;
      }
    },
  };
}

const row = (over: Partial<SyncRow> = {}): SyncRow => ({
  table: "settings",
  id: "x",
  data: { unit: "kg", nested: { a: [1, 2] } },
  updatedAt: "2026-01-01T00:00:00.000Z",
  deletedAt: null,
  deviceId: "a",
  ...over,
});

describe("SqliteLocalStore", () => {
  it("round-trips a row and queues it in the outbox", () => {
    const s = new SqliteLocalStore(nodeDb());
    s.write(row());
    expect(s.get("settings", "x")).toEqual(row());
    expect(s.get("settings", "missing")).toBeUndefined();
    expect(s.outbox(10)).toHaveLength(1);
  });

  it("overwrites on rewrite and keeps both outbox entries in order", () => {
    const s = new SqliteLocalStore(nodeDb());
    s.write(row({ data: { v: 1 } }));
    s.write(row({ data: { v: 2 }, deletedAt: "2026-02-01T00:00:00.000Z" }));
    expect(s.get("settings", "x")?.data).toEqual({ v: 2 });
    expect(s.get("settings", "x")?.deletedAt).toBe("2026-02-01T00:00:00.000Z");
    const seqs = s.outbox(10).map((e) => e.seq);
    expect(seqs).toEqual([...seqs].sort((a, b) => a - b));
    expect(seqs).toHaveLength(2);
  });

  it("limits and acks the outbox", () => {
    const s = new SqliteLocalStore(nodeDb());
    for (let i = 0; i < 5; i++) s.write(row({ id: `r${i}` }));
    const first = s.outbox(2);
    expect(first).toHaveLength(2);
    s.ackOutbox(first[1]?.seq ?? 0);
    expect(s.outbox(10).map((e) => e.row.id)).toEqual(["r2", "r3", "r4"]);
  });

  it("stores cursors per table", () => {
    const s = new SqliteLocalStore(nodeDb());
    expect(s.getCursor("sets")).toBeNull();
    s.setCursor("sets", "4");
    s.setCursor("sets", "9");
    expect(s.getCursor("sets")).toBe("9");
    expect(s.getCursor("settings")).toBeNull();
  });

  it("applyRemote stores without queueing", () => {
    const s = new SqliteLocalStore(nodeDb());
    s.applyRemote(row({ id: "r" }));
    expect(s.get("settings", "r")).toBeDefined();
    expect(s.outbox(10)).toHaveLength(0);
  });

  it("rolls back the row when the outbox insert fails", () => {
    const db = nodeDb();
    const s = new SqliteLocalStore(db);
    db.execSync("DROP TABLE sync_outbox");
    expect(() => s.write(row())).toThrow();
    expect(s.get("settings", "x")).toBeUndefined();
  });

  it("migrates once and is safe to reopen", () => {
    const db = nodeDb();
    new SqliteLocalStore(db).write(row());
    const again = new SqliteLocalStore(db);
    expect(again.get("settings", "x")).toBeDefined();
    expect(db.getFirstSync<{ user_version: number }>("PRAGMA user_version", [])?.user_version).toBe(1);
  });

  it("syncs two devices through the engine", async () => {
    const remote = new MemoryRemote({ settings: "last-writer-wins" });
    const mk = (id: string) => {
      const local = new SqliteLocalStore(nodeDb());
      const engine = new OutboxSyncEngine({
        deviceId: id,
        local,
        remote,
        tables: { settings: "last-writer-wins" },
        batchSize: 2,
        now: () => new Date("2026-03-01T00:00:00.000Z"),
      });
      return { local, engine };
    };
    const a = mk("a");
    const b = mk("b");
    a.local.write(row({ id: "p", data: { v: 1 } }));
    await a.engine.sync();
    await b.engine.sync();
    expect(b.local.get("settings", "p")?.data).toEqual({ v: 1 });
    expect(a.local.outbox(10)).toHaveLength(0);
  });
});

describe("SqliteLocalStore resilience", () => {
  it("reads a corrupt JSON row as missing and skips it in the outbox", () => {
    const db = nodeDb();
    const s = new SqliteLocalStore(db);
    s.write(row({ id: "good" }));
    db.raw
      .prepare(
        "INSERT INTO sync_rows (tbl, id, data, updated_at, deleted_at, device_id) VALUES ('settings','bad','{oops','2026-01-01T00:00:00.000Z',NULL,'a')",
      )
      .run();
    db.raw
      .prepare(
        "INSERT INTO sync_outbox (tbl, id, data, updated_at, deleted_at, device_id) VALUES ('settings','bad','[1]','2026-01-01T00:00:00.000Z',NULL,'a')",
      )
      .run();
    expect(s.get("settings", "bad")).toBeUndefined();
    expect(s.get("settings", "good")).toEqual(row({ id: "good" }));
    expect(s.outbox(10).map((e) => e.row.id)).toEqual(["good"]);
  });

  it("keeps rows, outbox and cursors after reopening the database file", async () => {
    const fsName: string = "node:fs";
    const osName: string = "node:os";
    const fs = (await import(fsName)) as { rmSync(p: string, o: { force: boolean }): void };
    const os = (await import(osName)) as { tmpdir(): string };
    const opened: { raw: { close(): void } }[] = [];
    const path = `${os.tmpdir()}/kinelo-reopen-${Date.now()}.db`;
    try {
      const db1 = nodeDb(path);
      const first = new SqliteLocalStore(db1);
      first.write(row());
      first.setCursor("settings", "c1");
      db1.raw.close();
      const db2 = nodeDb(path);
      opened.push(db2);
      const second = new SqliteLocalStore(db2);
      expect(second.get("settings", "x")).toEqual(row());
      expect(second.outbox(10)).toHaveLength(1);
      expect(second.getCursor("settings")).toBe("c1");
    } finally {
      for (const d of opened) d.raw.close();
      fs.rmSync(path, { force: true });
    }
  });
});
