import { describe, expect, it } from "vitest";
import { OutboxSyncEngine } from "./engine";
import { mergeRow } from "./merge";
import { MemoryLocalStore, MemoryRemote } from "./memory";
import type { MergePolicy, SyncRow } from "./types";

const tables: Record<string, MergePolicy> = {
  sets: "append-only",
  settings: "last-writer-wins",
};

function device(id: string, remote: MemoryRemote, start: string) {
  const local = new MemoryLocalStore();
  let t = Date.parse(start);
  const engine = new OutboxSyncEngine({
    deviceId: id,
    local,
    remote,
    tables,
    batchSize: 2,
    now: () => new Date((t += 1000)),
  });
  return { local, engine };
}

const row = (over: Partial<SyncRow>): SyncRow => ({
  table: "settings",
  id: "x",
  data: {},
  updatedAt: "2026-01-01T00:00:00.000Z",
  deletedAt: null,
  deviceId: "a",
  ...over,
});

describe("mergeRow", () => {
  it("keeps the existing append-only row", () => {
    const a = row({ data: { v: 1 } });
    const b = row({ data: { v: 2 }, updatedAt: "2027-01-01T00:00:00.000Z" });
    expect(mergeRow("append-only", a, b)).toBe(a);
  });
  it("breaks timestamp ties on device id deterministically", () => {
    const a = row({ deviceId: "a" });
    const b = row({ deviceId: "b" });
    expect(mergeRow("last-writer-wins", a, b)).toBe(b);
    expect(mergeRow("last-writer-wins", b, a)).toBe(b);
  });
  it("picks the later write", () => {
    const old = row({});
    const recent = row({ updatedAt: "2026-06-01T00:00:00.000Z", deviceId: "a" });
    expect(mergeRow("last-writer-wins", old, recent)).toBe(recent);
    expect(mergeRow("last-writer-wins", recent, old)).toBe(recent);
  });
  it("accepts an incoming row when none exists", () => {
    const a = row({});
    expect(mergeRow("last-writer-wins", undefined, a)).toBe(a);
  });
});

describe("OutboxSyncEngine", () => {
  it("queues writes offline and flushes them in batches", async () => {
    const remote = new MemoryRemote(tables);
    const d = device("phone", remote, "2026-02-01T10:00:00Z");
    for (let i = 0; i < 5; i++) d.engine.save("sets", `s${i}`, { reps: i });
    expect(d.local.outbox(100)).toHaveLength(5);
    const report = await d.engine.sync();
    expect(report.pushed).toBe(5);
    expect(d.local.outbox(100)).toHaveLength(0);
  });

  it("keeps the outbox intact when the push fails, then recovers", async () => {
    const remote = new MemoryRemote(tables);
    const d = device("phone", remote, "2026-02-01T10:00:00Z");
    d.engine.save("sets", "s1", { reps: 5 });
    remote.failNext = new Error("offline");
    await expect(d.engine.sync()).rejects.toThrow("offline");
    expect(d.local.outbox(100)).toHaveLength(1);
    await d.engine.sync();
    expect(d.local.outbox(100)).toHaveLength(0);
  });

  it("is idempotent when the same rows are pushed twice", async () => {
    const remote = new MemoryRemote(tables);
    const a = device("phone", remote, "2026-02-01T10:00:00Z");
    const b = device("watch", remote, "2026-02-01T10:00:00Z");
    const written = a.engine.save("sets", "s1", { reps: 5 });
    await remote.push([written]);
    await a.engine.sync();
    await b.engine.sync();
    const again = await b.engine.sync();
    expect(again.pulled).toBe(0);
    expect(b.local.get("sets", "s1")?.data).toEqual({ reps: 5 });
  });

  it("converges two devices that edited the same setting offline", async () => {
    const remote = new MemoryRemote(tables);
    const a = device("phone", remote, "2026-02-01T10:00:00Z");
    const b = device("tablet", remote, "2026-02-01T11:00:00Z");
    a.engine.save("settings", "units", { value: "metric" });
    b.engine.save("settings", "units", { value: "imperial" });
    await a.engine.sync();
    await b.engine.sync();
    await a.engine.sync();
    expect(a.local.get("settings", "units")?.data).toEqual({ value: "imperial" });
    expect(b.local.get("settings", "units")).toEqual(a.local.get("settings", "units"));
  });

  it("never lets a later device overwrite an append-only set", async () => {
    const remote = new MemoryRemote(tables);
    const a = device("phone", remote, "2026-02-01T10:00:00Z");
    const b = device("watch", remote, "2026-02-01T11:00:00Z");
    a.engine.save("sets", "s1", { reps: 5 });
    await a.engine.sync();
    await b.engine.sync();
    expect(b.engine.save("sets", "s1", { reps: 99 }).data).toEqual({ reps: 5 });
    expect(b.local.outbox(10)).toHaveLength(0);
  });

  it("propagates deletes as tombstones", async () => {
    const remote = new MemoryRemote(tables);
    const a = device("phone", remote, "2026-02-01T10:00:00Z");
    const b = device("tablet", remote, "2026-02-01T11:00:00Z");
    a.engine.save("settings", "theme", { value: "dark" });
    await a.engine.sync();
    await b.engine.sync();
    a.engine.remove("settings", "theme");
    await a.engine.sync();
    await b.engine.sync();
    expect(b.local.get("settings", "theme")?.deletedAt).not.toBeNull();
  });

  it("ignores removal of an unknown row", () => {
    const d = device("phone", new MemoryRemote(tables), "2026-02-01T10:00:00Z");
    expect(d.engine.remove("settings", "nope")).toBeUndefined();
  });

  it("converges on a later edit over an earlier delete, in either sync order", async () => {
    for (const order of ["delete-first", "edit-first"] as const) {
      const remote = new MemoryRemote(tables);
      const a = device("phone", remote, "2026-02-01T10:00:00Z");
      const b = device("tablet", remote, "2026-02-01T10:00:00Z");
      a.engine.save("settings", "theme", { value: "dark" });
      await a.engine.sync();
      await b.engine.sync();
      a.engine.remove("settings", "theme"); // earlier
      b.engine.save("settings", "theme", { value: "light" }); // later: device clock is ahead of a's by 1s steps
      b.engine.save("settings", "theme", { value: "light2" });
      const [first, second] = order === "delete-first" ? [a, b] : [b, a];
      await first.engine.sync();
      await second.engine.sync();
      await a.engine.sync();
      await b.engine.sync();
      const ra = a.local.get("settings", "theme");
      expect(ra).toEqual(b.local.get("settings", "theme"));
      expect(ra?.deletedAt).toBeNull();
      expect(ra?.data).toEqual({ value: "light2" });
    }
  });

  it("converges on the tombstone when the delete is later than the edit", async () => {
    const remote = new MemoryRemote(tables);
    const a = device("phone", remote, "2026-02-01T10:00:00Z");
    const b = device("tablet", remote, "2026-02-01T10:00:00Z");
    a.engine.save("settings", "theme", { value: "dark" });
    await a.engine.sync();
    await b.engine.sync();
    b.engine.save("settings", "theme", { value: "light" });
    a.engine.remove("settings", "theme");
    a.engine.remove("settings", "theme");
    a.engine.remove("settings", "theme");
    await b.engine.sync();
    await a.engine.sync();
    await b.engine.sync();
    expect(b.local.get("settings", "theme")?.deletedAt).not.toBeNull();
    expect(a.local.get("settings", "theme")).toEqual(b.local.get("settings", "theme"));
  });

  it("clears the tombstone when a row is saved again after removal", () => {
    const d = device("phone", new MemoryRemote(tables), "2026-02-01T10:00:00Z");
    d.engine.save("settings", "theme", { value: "dark" });
    d.engine.remove("settings", "theme");
    expect(d.engine.save("settings", "theme", { value: "light" }).deletedAt).toBeNull();
  });

  it("acks only the batches the server accepted and resumes without duplicates", async () => {
    const remote = new MemoryRemote(tables);
    const d = device("phone", remote, "2026-02-01T10:00:00Z");
    for (let i = 0; i < 4; i++) d.engine.save("sets", `s${i}`, { reps: i });
    const realPush = remote.push.bind(remote);
    let calls = 0;
    remote.push = async (rows) => {
      calls += 1;
      if (calls === 2) throw new Error("network dropped");
      return realPush(rows);
    };
    await expect(d.engine.sync()).rejects.toThrow("network dropped");
    expect(d.local.outbox(100)).toHaveLength(2); // batchSize is 2: first batch acked
    remote.push = realPush;
    const report = await d.engine.sync();
    expect(report.pushed).toBe(2);
    expect(d.local.outbox(100)).toHaveLength(0);
    const other = device("watch", remote, "2026-02-01T11:00:00Z");
    await other.engine.sync();
    expect(["s0", "s1", "s2", "s3"].every((id) => other.local.get("sets", id))).toBe(true);
  });

  it("pages through a backlog larger than the remote page size", async () => {
    const remote = new MemoryRemote(tables, 3);
    const src = device("phone", remote, "2026-03-01T10:00:00Z");
    for (let i = 0; i < 10; i++) src.engine.save("sets", `s${i}`, { reps: i });
    await src.engine.sync();
    const other = device("watch", remote, "2026-03-01T11:00:00Z");
    const report = await other.engine.sync();
    expect(report.pulled).toBe(10);
    for (let i = 0; i < 10; i++) expect(other.local.get("sets", `s${i}`)).toBeDefined();
  });

  it("keeps the cursor of finished pages when a later page fails, then resumes", async () => {
    const remote = new MemoryRemote(tables, 2);
    const src = device("phone", remote, "2026-03-02T10:00:00Z");
    for (let i = 0; i < 5; i++) src.engine.save("sets", `s${i}`, { reps: i });
    await src.engine.sync();
    const other = device("watch", remote, "2026-03-02T11:00:00Z");
    const realPull = remote.pull.bind(remote);
    let calls = 0;
    remote.pull = async (table, cursor) => {
      calls += 1;
      if (calls === 3) throw new Error("network dropped");
      return realPull(table, cursor);
    };
    await expect(other.engine.sync()).rejects.toThrow("network dropped");
    expect(other.local.getCursor("sets")).toBe("4");
    remote.pull = realPull;
    const report = await other.engine.sync();
    expect(report.pulled).toBe(1);
    expect(other.local.get("sets", "s4")).toBeDefined();
  });

  it("stops if a server claims more data without advancing the cursor", async () => {
    const remote = new MemoryRemote(tables);
    const other = device("watch", remote, "2026-03-03T11:00:00Z");
    let calls = 0;
    remote.pull = () => {
      calls += 1;
      return Promise.resolve({ rows: [], cursor: "0", hasMore: true });
    };
    await other.engine.sync();
    expect(calls).toBeLessThanOrEqual(tables ? Object.keys(tables).length * 2 : 0);
  });
});
