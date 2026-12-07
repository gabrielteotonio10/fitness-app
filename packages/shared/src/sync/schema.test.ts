import { describe, expect, it } from "vitest";
import { mergeRow, parseSyncRow } from "./index";
import type { SyncRow } from "./types";

const base: SyncRow = {
  table: "t",
  id: "1",
  data: { a: 1 },
  updatedAt: "2026-01-01T00:00:00.000Z",
  deletedAt: null,
  deviceId: "d1",
};

describe("parseSyncRow", () => {
  it("accepts a valid row", () => {
    expect(parseSyncRow(base)).toEqual(base);
  });
  it("rejects bad timestamps, missing ids and non-objects", () => {
    expect(parseSyncRow({ ...base, updatedAt: "nope" })).toBeNull();
    expect(parseSyncRow({ ...base, deletedAt: "x" })).toBeNull();
    expect(parseSyncRow({ ...base, id: "" })).toBeNull();
    expect(parseSyncRow(null)).toBeNull();
    expect(parseSyncRow("row")).toBeNull();
  });
});

describe("mergeRow properties (LWW)", () => {
  const times = ["2026-01-01T00:00:00.000Z", "2026-01-02T00:00:00.000Z", "bad"];
  const devices = ["a", "b"];
  const rows: SyncRow[] = times.flatMap((updatedAt) =>
    devices.map((deviceId) => ({ ...base, updatedAt, deviceId, data: { v: updatedAt + deviceId } })),
  );
  const win = (x: SyncRow, y: SyncRow) => mergeRow("last-writer-wins", x, y);

  it("is commutative across distinct versions", () => {
    for (const x of rows) for (const y of rows) {
      if (x === y) continue;
      expect(win(x, y)).toBe(win(y, x));
    }
  });
  it("is idempotent", () => {
    for (const x of rows) expect(win(x, x)).toBe(x);
  });
  it("is associative", () => {
    for (const x of rows) for (const y of rows) for (const z of rows) {
      expect(win(win(x, y), z)).toBe(win(x, win(y, z)));
    }
  });
});
