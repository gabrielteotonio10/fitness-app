import { describe, expect, it } from "vitest";
import { baselineReading, readiness, type RecoverySample } from "./recovery";

const TODAY = "2026-12-07";

function day(offset: number): string {
  return new Date(Date.UTC(2026, 11, 7) + offset * 86_400_000).toISOString().slice(0, 10);
}

/** Samples for every day offset in [from, to], values from fn(offset). */
function series(from: number, to: number, fn: (o: number) => number): RecoverySample[] {
  const out: RecoverySample[] = [];
  for (let o = from; o <= to; o++) out.push({ date: day(o), value: fn(o) });
  return out;
}

// Baseline window is offsets -66..-7 (60 days); recent window is -6..0.
const noisy = (centre: number) => (o: number) => centre + (o % 2 === 0 ? 2 : -2);

describe("baselineReading", () => {
  it("is insufficient with a short history", () => {
    const r = baselineReading("hrv_rmssd", series(-10, 0, () => 50), TODAY);
    expect(r.status).toBe("insufficient_data");
    expect(r.z).toBeNull();
  });

  it("is insufficient with too few recent days", () => {
    const s = [...series(-66, -7, noisy(50)), ...series(-1, 0, () => 50)];
    expect(baselineReading("hrv_rmssd", s, TODAY).status).toBe("insufficient_data");
  });

  it("reports usual when recent matches baseline", () => {
    const r = baselineReading("hrv_rmssd", series(-66, 0, noisy(50)), TODAY);
    expect(r.status).toBe("usual");
    expect(r.favourable).toBeNull();
    expect(r.baselineDays).toBe(60);
    expect(r.recentDays).toBe(7);
  });

  it("flags a clearly lower HRV as below usual and unfavourable", () => {
    const s = [...series(-66, -7, noisy(50)), ...series(-6, 0, () => 30)];
    const r = baselineReading("hrv_rmssd", s, TODAY);
    expect(r.status).toBe("below_usual");
    expect(r.favourable).toBe(false);
    expect(r.z).toBe(-3);
  });

  it("treats a lower resting heart rate as favourable", () => {
    const s = [...series(-66, -7, noisy(60)), ...series(-6, 0, () => 52)];
    const r = baselineReading("resting_hr", s, TODAY);
    expect(r.status).toBe("below_usual");
    expect(r.favourable).toBe(true);
  });

  it("uses a spread floor when the baseline is perfectly flat", () => {
    const s = [...series(-66, -7, () => 60), ...series(-6, 0, () => 61)];
    const r = baselineReading("resting_hr", s, TODAY);
    expect(r.spread).toBeCloseTo(1.8, 5);
    expect(r.status).toBe("usual");
  });

  it("ignores samples after today and averages same-day samples", () => {
    const s = [
      ...series(-66, 0, noisy(50)),
      { date: day(1), value: 500 },
      { date: day(0), value: 50 },
    ];
    expect(baselineReading("hrv_rmssd", s, TODAY).status).toBe("usual");
  });

  it("throws on invalid input", () => {
    expect(() => baselineReading("hrv_sdnn", [{ date: "bad", value: 1 }], TODAY)).toThrow(RangeError);
    expect(() => baselineReading("hrv_sdnn", [{ date: TODAY, value: 0 }], TODAY)).toThrow(RangeError);
  });
});

describe("readiness", () => {
  const usualHrv = baselineReading("hrv_rmssd", series(-66, 0, noisy(50)), TODAY);
  const usualRhr = baselineReading("resting_hr", series(-66, 0, noisy(60)), TODAY);

  it("withholds the score with fewer than two usable inputs", () => {
    const short = baselineReading("sleep_minutes", series(-5, 0, () => 420), TODAY);
    const r = readiness([usualHrv, short]);
    expect(r.status).toBe("not_enough_data");
    expect(r.excluded).toHaveLength(1);
  });

  it("returns 50 and the usual band when everything is usual", () => {
    const r = readiness([usualHrv, usualRhr]);
    if (r.status !== "ok") throw new Error("expected ok");
    expect(Math.abs(r.score - 50)).toBeLessThanOrEqual(5);
    expect(r.band).toBe("usual");
    expect(r.inputs.reduce((s, i) => s + i.weight, 0)).toBeCloseTo(1, 10);
  });

  it("lowers the score for low HRV and high resting heart rate, and lists each input", () => {
    const lowHrv = baselineReading(
      "hrv_rmssd",
      [...series(-66, -7, noisy(50)), ...series(-6, 0, () => 30)],
      TODAY,
    );
    const highRhr = baselineReading(
      "resting_hr",
      [...series(-66, -7, noisy(60)), ...series(-6, 0, () => 72)],
      TODAY,
    );
    const r = readiness([lowHrv, highRhr]);
    if (r.status !== "ok") throw new Error("expected ok");
    expect(r.score).toBeLessThanOrEqual(40);
    expect(r.band).toBe("below_usual");
    expect(r.inputs.every((i) => i.favourableZ < 0 && i.contribution < 0)).toBe(true);
  });

  it("raises the score for high HRV", () => {
    const highHrv = baselineReading(
      "hrv_rmssd",
      [...series(-66, -7, noisy(50)), ...series(-6, 0, () => 70)],
      TODAY,
    );
    const r = readiness([highHrv, usualRhr]);
    if (r.status !== "ok") throw new Error("expected ok");
    expect(r.score).toBeGreaterThan(50);
  });

  it("never mixes SDNN and RMSSD", () => {
    const sdnn = baselineReading("hrv_sdnn", series(-40, 0, noisy(45)), TODAY);
    const r = readiness([usualHrv, sdnn, usualRhr]);
    if (r.status !== "ok") throw new Error("expected ok");
    expect(r.inputs.map((i) => i.metric).sort()).toEqual(["hrv_rmssd", "resting_hr"]);
    expect(r.excluded.map((e) => e.metric)).toEqual(["hrv_sdnn"]);
  });

  it("rates confidence from baseline depth", () => {
    const r = readiness([usualHrv, usualRhr]);
    if (r.status !== "ok") throw new Error("expected ok");
    expect(r.confidence).toBe("medium");
    const sleep = baselineReading("sleep_minutes", series(-66, 0, noisy(420)), TODAY);
    const r3 = readiness([usualHrv, usualRhr, sleep]);
    if (r3.status !== "ok") throw new Error("expected ok");
    expect(r3.confidence).toBe("high");
  });
});
