import { describe, expect, it } from "vitest";
import { adaptMaintenance, type IntakeDay } from "./adaptiveTdee";
import type { WeightEntry } from "./weightTrend";

function dateAt(i: number): string {
  return new Date(Date.UTC(2026, 10, 1 + i)).toISOString().slice(0, 10);
}
const asOf = dateAt(20);
const intake = (kcal: number, days = 21): IntakeDay[] =>
  Array.from({ length: days }, (_, i) => ({ date: dateAt(i), kcal }));
/** Linear weights, kgPerDay change, one reading every day. */
const weights = (start: number, kgPerDay: number, days = 21): WeightEntry[] =>
  Array.from({ length: days }, (_, i) => ({ date: dateAt(i), kg: start + kgPerDay * i }));

describe("adaptMaintenance", () => {
  it("holds the prior with too few logged days", () => {
    const r = adaptMaintenance({ priorKcal: 2500, weights: weights(80, 0), intake: intake(2000, 5), asOf });
    expect(r.status).toBe("held_sparse_intake");
    expect(r.maintenanceKcal).toBe(2500);
    expect(r.confidence).toBe(0);
  });

  it("holds the prior with too little weight data", () => {
    const r = adaptMaintenance({ priorKcal: 2500, weights: weights(80, 0, 2), intake: intake(2000), asOf });
    expect(r.status).toBe("held_sparse_weight");
    expect(r.maintenanceKcal).toBe(2500);
  });

  it("keeps maintenance near intake when weight is flat", () => {
    const r = adaptMaintenance({ priorKcal: 2400, weights: weights(80, 0), intake: intake(2500), asOf });
    expect(r.status).toBe("adapted");
    expect(r.rawKcal).toBe(2500);
    expect(r.maintenanceKcal).toBeGreaterThan(2400);
    expect(r.maintenanceKcal).toBeLessThanOrEqual(2500);
  });

  it("raises the estimate when weight falls on a given intake", () => {
    // Losing 0.1 kg/day on 2000 kcal implies maintenance of about 2770 (trend smoothing lags, so the estimate is a little lower).
    const r = adaptMaintenance({ priorKcal: 2400, weights: weights(80, -0.1), intake: intake(2000), asOf });
    expect(r.rawKcal ?? 0).toBeGreaterThan(2500);
    expect(r.maintenanceKcal).toBeGreaterThan(2400);
  });

  it("caps the change per update and flags it", () => {
    const r = adaptMaintenance({ priorKcal: 2000, weights: weights(80, 0), intake: intake(4500), asOf });
    expect(r.capped).toBe(true);
    expect(Math.abs(r.maintenanceKcal - 2000)).toBeLessThanOrEqual(300);
  });

  it("ignores future, out-of-window and non-positive days", () => {
    const noisy: IntakeDay[] = [
      ...intake(2000),
      { date: dateAt(40), kcal: 9000 },
      { date: dateAt(-30), kcal: 9000 },
      { date: dateAt(3), kcal: 0 },
    ];
    const r = adaptMaintenance({ priorKcal: 2400, weights: weights(80, 0), intake: noisy, asOf });
    expect(r.meanIntakeKcal).toBe(2000);
    expect(r.loggedDays).toBe(21);
  });

  it("rejects invalid input", () => {
    expect(() => adaptMaintenance({ priorKcal: 0, weights: [], intake: [], asOf })).toThrow(RangeError);
    expect(() => adaptMaintenance({ priorKcal: 2000, weights: [], intake: [], asOf: "nope" })).toThrow(RangeError);
  });
});
