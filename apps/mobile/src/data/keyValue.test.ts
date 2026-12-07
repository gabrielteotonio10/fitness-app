import { describe, expect, it } from "vitest";
import { MemoryKeyValue, resilient, SqliteKeyValue } from "./keyValue";
import type { SqliteDb } from "./sqliteStore";

type Param = string | number | null;
const nodeSqlite: string = "node:sqlite";
const { DatabaseSync } = (await import(nodeSqlite)) as unknown as {
  DatabaseSync: new (p: string) => {
    exec(s: string): void;
    prepare(s: string): { run(...p: Param[]): unknown; get(...p: Param[]): unknown };
  };
};

function db(): SqliteDb {
  const d = new DatabaseSync(":memory:");
  return {
    execSync: (s) => d.exec(s),
    runSync: (s, p) => d.prepare(s).run(...p),
    getFirstSync: <T>(s: string, p: Param[]) => (d.prepare(s).get(...p) as T | undefined) ?? null,
    getAllSync: () => [],
    withTransactionSync: (t) => t(),
  };
}

describe("key-value stores", () => {
  it("persists and overwrites in SQLite, and survives reopening", () => {
    const d = db();
    const a = new SqliteKeyValue(d);
    expect(a.get("lang")).toBeNull();
    a.set("lang", "pt-BR");
    a.set("lang", "es");
    expect(new SqliteKeyValue(d).get("lang")).toBe("es");
  });

  it("falls back to memory when the primary store throws", () => {
    const broken = { get: () => { throw new Error("x"); }, set: () => { throw new Error("x"); } };
    const kv = resilient(broken);
    expect(kv.get("a")).toBeNull();
    kv.set("a", "1");
    expect(kv.get("a")).toBe("1");
  });

  it("prefers the primary value", () => {
    const p = new MemoryKeyValue();
    p.set("a", "primary");
    expect(resilient(p).get("a")).toBe("primary");
  });
});

describe("resilient staleness", () => {
  it("prefers the session value when a durable write failed", () => {
    const store = new Map<string, string>([["a", "old"]]);
    let failWrites = true;
    const primary = {
      get: (k: string) => store.get(k) ?? null,
      set: (k: string, v: string) => {
        if (failWrites) throw new Error("disk full");
        store.set(k, v);
      },
    };
    const kv = resilient(primary);
    expect(kv.get("a")).toBe("old");
    kv.set("a", "new");
    expect(kv.get("a")).toBe("new");
    failWrites = false;
    expect(resilient(primary).get("a")).toBe("old");
  });
});
