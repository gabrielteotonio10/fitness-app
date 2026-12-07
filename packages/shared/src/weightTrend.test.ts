import { describe, expect, it } from "vitest";
import { computeTrend, summarizeTrend, type WeightEntry } from "./weightTrend";

function series(start: string, kgs: number[]): WeightEntry[] {
  const base = Date.parse(`${start}T00:00:00Z`);
  return kgs.map((kg, i) => ({
    date: new Date(base + i * 86_400_000).toISOString().slice(0, 10),
    kg,
  }));
}

describe("computeTrend", () => {
  it("seeds with the first reading", () => {
    expect(computeTrend([{ date: "2026-01-01", kg: 80 }])[0]?.trendKg).toBe(80);
  });
  it("smooths a single spike", () => {
    const pts = computeTrend(series("2026-01-01", [80, 80, 82, 80]));
    expect(pts[2]?.trendKg).toBeCloseTo(80.2, 5);
  });
  it("uses larger steps after gaps", () => {
    const daily = computeTrend([
      { date: "2026-01-01", kg: 80 },
      { date: "2026-01-02", kg: 78 },
    ]);
    const gap = computeTrend([
      { date: "2026-01-01", kg: 80 },
      { date: "2026-01-11", kg: 78 },
    ]);
    expect(daily[1]?.trendKg).toBeCloseTo(79.8, 5);
    expect(gap[1]?.trendKg).toBeLessThan(79.8);
  });
  it("averages same-day entries and sorts input", () => {
    const pts = computeTrend([
      { date: "2026-01-02", kg: 81 },
      { date: "2026-01-01", kg: 80 },
      { date: "2026-01-01", kg: 82 },
    ]);
    expect(pts).toHaveLength(2);
    expect(pts[0]?.kg).toBe(81);
  });
  it("rejects bad input", () => {
    expect(() => computeTrend([{ date: "2026-02-30", kg: 80 }])).toThrow(RangeError);
    expect(() => computeTrend([{ date: "01/02/2026", kg: 80 }])).toThrow(RangeError);
    expect(() => computeTrend([{ date: "2026-01-01", kg: 0 }])).toThrow(RangeError);
    expect(() => computeTrend([{ date: "2026-01-01", kg: 80 }], 0)).toThrow(RangeError);
  });
});

describe("summarizeTrend", () => {
  it("needs 3 entries in 14 days", () => {
    const s = summarizeTrend(series("2026-01-01", [80, 79.8]), "2026-01-02");
    expect(s.status).toBe("insufficient_data");
    expect(s.trendKg).toBeNull();
    expect(s.bandKg).toBeNull();
  });
  it("ignores entries older than the window", () => {
    const old = series("2026-01-01", [80, 80, 80]);
    expect(summarizeTrend(old, "2026-02-01").status).toBe("insufficient_data");
  });
  it("ignores entries after asOf", () => {
    const s = summarizeTrend(series("2026-01-01", [80, 80, 80, 90]), "2026-01-03");
    expect(s.status).toBe("ok");
    expect(s.trendKg).toBeCloseTo(80, 5);
  });
  it("reports a negative weekly rate for steady loss", () => {
    const kgs = Array.from({ length: 14 }, (_, i) => 90 - i * 0.1);
    const s = summarizeTrend(series("2026-01-01", kgs), "2026-01-14");
    expect(s.status).toBe("ok");
    expect(s.weeklyRateKg).not.toBeNull();
    expect(s.weeklyRateKg).toBeLessThan(-0.3);
    expect(s.weeklyRateKg).toBeGreaterThan(-0.8);
  });
  it("withholds the rate when the span is under 7 days", () => {
    const s = summarizeTrend(series("2026-01-01", [80, 79.9, 79.8, 79.7]), "2026-01-04");
    expect(s.status).toBe("ok");
    expect(s.weeklyRateKg).toBeNull();
  });
  it("widens the band with noisy or sparse data, never below the floor", () => {
    const steady = summarizeTrend(series("2026-01-01", Array(14).fill(80)), "2026-01-14");
    const noisy = summarizeTrend(
      series("2026-01-01", [80, 82, 79, 83, 78, 82, 79, 83, 78, 82, 79, 83, 78, 82]),
      "2026-01-14",
    );
    const sparse = summarizeTrend(series("2026-01-12", [80, 82, 79]), "2026-01-14");
    const width = (s: typeof steady): number => (s.bandKg?.high ?? 0) - (s.bandKg?.low ?? 0);
    expect(width(steady)).toBeCloseTo(0.6, 5);
    expect(width(noisy)).toBeGreaterThan(width(steady));
    expect(width(sparse)).toBeGreaterThan(width(steady));
  });
});
