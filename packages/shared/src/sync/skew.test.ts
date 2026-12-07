import { describe, expect, it } from "vitest";
import { OutboxSyncEngine } from "./engine";
import { MemoryLocalStore, MemoryRemote } from "./memory";
import { clampRow, clampUpdatedAt, mergeRow, MAX_CLOCK_SKEW_MS } from "./merge";
import type { MergePolicy, SyncRow } from "./types";

const tables: Record<string, MergePolicy> = { settings: "last-writer-wins" };
const T0 = Date.parse("2026-06-01T12:00:00.000Z");

const row = (over: Partial<SyncRow>): SyncRow => ({
  table: "settings",
  id: "x",
  data: {},
  updatedAt: new Date(T0).toISOString(),
  deletedAt: null,
  deviceId: "a",
  ...over,
});

describe("clampUpdatedAt", () => {
  it("keeps past and near-future values", () => {
    const ok = new Date(T0 + 1000).toISOString();
    expect(clampUpdatedAt(ok, T0)).toBe(ok);
  });
  it("pulls far-future values back to now plus tolerance", () => {
    expect(clampUpdatedAt("2099-01-01T00:00:00.000Z", T0)).toBe(
      new Date(T0 + MAX_CLOCK_SKEW_MS).toISOString(),
    );
  });
  it("replaces unparseable values with now", () => {
    expect(clampUpdatedAt("garbage", T0)).toBe(new Date(T0).toISOString());
  });
  it("keeps tombstone time equal to the clamped time", () => {
    const r = clampRow(
      row({ updatedAt: "2099-01-01T00:00:00.000Z", deletedAt: "2099-01-01T00:00:00.000Z" }),
      T0,
    );
    expect(r.deletedAt).toBe(r.updatedAt);
  });
});

describe("mergeRow with unparseable timestamps", () => {
  it("is order independent: a valid timestamp always beats NaN", () => {
    const bad = row({ updatedAt: "nope", deviceId: "b" });
    const good = row({ deviceId: "a" });
    expect(mergeRow("last-writer-wins", bad, good)).toBe(good);
    expect(mergeRow("last-writer-wins", good, bad)).toBe(good);
  });
});

describe("far-future device clock", () => {
  it("wins only until the real clock passes the tolerance, then a normal edit wins", async () => {
    let serverNow = T0;
    const remote = new MemoryRemote(tables, Infinity, () => new Date(serverNow));
    const bad = new OutboxSyncEngine({
      deviceId: "bad",
      local: new MemoryLocalStore(),
      remote,
      tables,
      now: () => new Date("2099-01-01T00:00:00.000Z"),
    });
    let goodNow = T0 + 1000;
    const goodLocal = new MemoryLocalStore();
    const good = new OutboxSyncEngine({
      deviceId: "good",
      local: goodLocal,
      remote,
      tables,
      now: () => new Date(goodNow),
    });
    bad.save("settings", "x", { v: "bad" });
    await bad.sync();
    good.save("settings", "x", { v: "good-early" });
    await good.sync();
    expect(goodLocal.get("settings", "x")?.data).toEqual({ v: "bad" });

    serverNow = T0 + MAX_CLOCK_SKEW_MS + 60_000;
    goodNow = serverNow;
    good.save("settings", "x", { v: "good-late" });
    await good.sync();
    await bad.sync();
    expect(goodLocal.get("settings", "x")?.data).toEqual({ v: "good-late" });
  });

  it("adopts the clamped copy of its own write instead of staying divergent", async () => {
    const remote = new MemoryRemote(tables, Infinity, () => new Date(T0));
    const local = new MemoryLocalStore();
    const bad = new OutboxSyncEngine({
      deviceId: "bad",
      local,
      remote,
      tables,
      now: () => new Date(T0),
    });
    local.write(row({ deviceId: "bad", updatedAt: "2099-01-01T00:00:00.000Z" }));
    await bad.sync();
    expect(local.get("settings", "x")?.updatedAt).toBe(
      new Date(T0 + MAX_CLOCK_SKEW_MS).toISOString(),
    );
  });
});
