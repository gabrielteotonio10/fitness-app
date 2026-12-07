import { describe, expect, it } from "vitest";
import {
  applyBodyFix,
  jumpTolerance,
  plottableSamples,
  screenBodySamples,
  type BodySample,
  type BodySampleKind,
} from "./bodyDataGuard";

let n = 0;
const s = (date: string, value: number, kind: BodySampleKind = "weight"): BodySample => ({
  id: `s${++n}`,
  kind,
  date,
  value,
});

describe("screenBodySamples", () => {
  it("flags a 701.5 kg Mi Scale reading, never plots it and offers divide by 10 first", () => {
    const samples = [s("2026-11-01", 70.3), s("2026-11-02", 701.5), s("2026-11-03", 70.0)];
    const out = screenBodySamples(samples);
    expect(out[1]).toMatchObject({ status: "suspect", reasons: ["aboveMaximum"] });
    expect(out[1]?.fixes[0]).toEqual({ kind: "divideBy10", value: 70.15 });
    expect(out[1]?.fixes.at(-1)).toEqual({ kind: "discard" });
    expect(plottableSamples(out).map((x) => x.value)).toEqual([70.3, 70.0]);
  });

  it("flags 701.5 kg even as the very first reading with no history", () => {
    const out = screenBodySamples([s("2026-11-01", 701.5)]);
    expect(out[0]?.status).toBe("suspect");
    expect(out[0]?.fixes[0]).toEqual({ kind: "divideBy10", value: 70.15 });
    expect(out[0]?.fixes.at(-1)).toEqual({ kind: "discard" });
  });

  it("detects pounds saved as kilograms and ranks the pound conversion first", () => {
    const out = screenBodySamples([s("2026-11-01", 70), s("2026-11-02", 154)]);
    expect(out[1]?.reasons).toEqual(["impossibleJump"]);
    expect(out[1]?.fixes[0]).toEqual({ kind: "poundsToKg", value: 69.85 });
  });

  it("detects a double pound conversion", () => {
    const out = screenBodySamples([s("2026-11-01", 70), s("2026-11-02", 31.8)]);
    expect(out[1]?.status).toBe("suspect");
    expect(out[1]?.fixes[0]).toEqual({ kind: "undoDoublePoundConversion", value: 70.11 });
  });

  it("uses an external reference (the current trend) for the first sample of a batch", () => {
    const out = screenBodySamples([s("2026-11-02", 154)], {
      reference: { weight: { date: "2026-11-01", value: 70 } },
    });
    expect(out[0]?.reasons).toEqual(["impossibleJump"]);
  });

  it("accepts normal daily fluctuation and slow real change over a long gap", () => {
    const out = screenBodySamples([s("2026-01-01", 80), s("2026-01-02", 81.8), s("2026-06-01", 72)]);
    expect(out.every((x) => x.status === "ok")).toBe(true);
  });

  it("re-baselines after a real jump confirmed on three different days", () => {
    const samples = [
      s("2026-11-01", 70),
      s("2026-11-02", 78),
      s("2026-11-03", 78.4),
      s("2026-11-04", 77.9),
      s("2026-11-05", 78.1),
    ];
    const out = screenBodySamples(samples);
    expect(out.map((x) => x.status)).toEqual(["ok", "ok", "ok", "ok", "ok"]);
    expect(out[1]?.rebaselined).toBe(true);
    expect(out[4]?.rebaselined).toBe(false);
  });

  it("keeps an isolated outlier quarantined when the next readings return to normal", () => {
    const out = screenBodySamples([
      s("2026-11-01", 70),
      s("2026-11-02", 95),
      s("2026-11-03", 70.2),
      s("2026-11-04", 70.1),
    ]);
    expect(out.map((x) => x.status)).toEqual(["ok", "suspect", "ok", "ok"]);
  });

  it("does not let two outliers on the same day confirm each other", () => {
    const out = screenBodySamples([s("2026-11-01", 70), s("2026-11-02", 95), s("2026-11-02", 95.1), s("2026-11-02", 95)]);
    expect(out.slice(1).every((x) => x.status === "suspect")).toBe(true);
  });

  it("guards body fat: out of range, fraction instead of percent, and jumps", () => {
    const out = screenBodySamples([
      s("2026-11-01", 22, "bodyFat"),
      s("2026-11-02", 0.22, "bodyFat"),
      s("2026-11-03", 75, "bodyFat"),
      s("2026-11-04", 35, "bodyFat"),
      s("2026-11-05", 23.5, "bodyFat"),
    ]);
    expect(out.map((x) => x.status)).toEqual(["ok", "suspect", "suspect", "suspect", "ok"]);
    expect(out[1]?.fixes[0]).toEqual({ kind: "fractionToPercent", value: 22 });
    expect(out[1]?.reasons).toEqual(["belowMinimum"]);
    expect(out[3]?.reasons).toEqual(["impossibleJump"]);
  });

  it("flags lean mass that is not below the same day's accepted weight", () => {
    const out = screenBodySamples([s("2026-11-01", 70), s("2026-11-01", 72, "leanMass"), s("2026-11-02", 55, "leanMass")]);
    expect(out[1]?.reasons).toEqual(["exceedsWeight"]);
    expect(out[2]?.status).toBe("ok");
  });

  it("flags NaN, zero and negative values with only discard offered", () => {
    const out = screenBodySamples([s("2026-11-01", Number.NaN), s("2026-11-01", 0), s("2026-11-01", -70)]);
    for (const x of out) {
      expect(x.reasons).toEqual(["invalidValue"]);
      expect(x.fixes).toEqual([{ kind: "discard" }]);
    }
  });

  it("returns results in input order even when dates are unsorted", () => {
    const out = screenBodySamples([s("2026-11-03", 70.1), s("2026-11-01", 70), s("2026-11-02", 700.5)]);
    expect(out.map((x) => x.status)).toEqual(["ok", "ok", "suspect"]);
  });

  it("throws on malformed dates", () => {
    expect(() => screenBodySamples([s("2026-02-30", 70)])).toThrow(RangeError);
  });
});

describe("jumpTolerance", () => {
  it("grows with elapsed days and is capped", () => {
    expect(jumpTolerance("weight", 70, 0)).toBeCloseTo(2.1, 5);
    expect(jumpTolerance("weight", 70, 10)).toBeCloseTo(4.6, 5);
    expect(jumpTolerance("weight", 70, 1000)).toBeCloseTo(21, 5);
    expect(jumpTolerance("bodyFat", 20, 1000)).toBe(20);
  });
});

describe("applyBodyFix", () => {
  it("returns the corrected sample or null for discard", () => {
    const sample = s("2026-11-01", 701.5);
    expect(applyBodyFix(sample, { kind: "divideBy10", value: 70.15 })).toEqual({ ...sample, value: 70.15 });
    expect(applyBodyFix(sample, { kind: "discard" })).toBeNull();
  });
});
