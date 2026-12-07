import { describe, expect, it } from "vitest";
import { CALORIE_FLOOR_KCAL, calorieTarget, macroSplit } from "./nutritionTargets";

const base = { sex: "male" as const, weightKg: 80, tdeeKcal: 2800, ageYears: 30 };

describe("calorieTarget", () => {
  it("maintains at TDEE", () => {
    const t = calorieTarget({ ...base, goal: "maintain" });
    expect(t.kcal).toBe(2800);
    expect(t.adjustmentKcal).toBe(0);
    expect(t.warnings).toEqual([]);
  });

  it("applies a 0.5%/week default deficit", () => {
    const t = calorieTarget({ ...base, goal: "lose_weight" });
    // 0.005 * 80 * 7700 / 7 = 440
    expect(t.kcal).toBe(2360);
    expect(t.adjustmentKcal).toBe(-440);
    expect(t.warnings).toEqual([]);
  });

  it("warns on an aggressive loss rate and deficit", () => {
    const t = calorieTarget({ ...base, goal: "lose_weight", weeklyLossRate: 0.015 });
    expect(t.warnings).toContain("loss_rate_aggressive");
    expect(t.warnings).toContain("deficit_aggressive");
  });

  it("never goes below the sex floor", () => {
    const t = calorieTarget({ sex: "female", weightKg: 90, tdeeKcal: 1700, ageYears: 40, goal: "lose_weight", weeklyLossRate: 0.01 });
    expect(t.kcal).toBe(CALORIE_FLOOR_KCAL.female);
    expect(t.warnings).toContain("floor_applied");
  });

  it("never raises the target above maintenance when maintenance is under the floor", () => {
    const t = calorieTarget({ sex: "male", weightKg: 50, tdeeKcal: 1400, ageYears: 30, goal: "lose_weight" });
    expect(t.kcal).toBe(1400);
    expect(t.warnings).toContain("floor_applied");
  });

  it("gives no weight-loss target to minors", () => {
    const t = calorieTarget({ ...base, ageYears: 16, goal: "lose_weight" });
    expect(t.kcal).toBe(2800);
    expect(t.warnings).toContain("minor_no_loss_target");
  });

  it("adds a 10% surplus for muscle gain", () => {
    expect(calorieTarget({ ...base, goal: "gain_muscle" }).kcal).toBe(3080);
  });

  it("rejects invalid input", () => {
    expect(() => calorieTarget({ ...base, weightKg: 0, goal: "maintain" })).toThrow(RangeError);
    expect(() => calorieTarget({ ...base, goal: "lose_weight", weeklyLossRate: -1 })).toThrow(RangeError);
  });
});

describe("macroSplit", () => {
  it("energy of macros is close to the target", () => {
    const m = macroSplit(2400, 80, "lose_weight");
    expect(m.proteinG).toBe(160);
    expect(m.proteinG * 4 + m.carbsG * 4 + m.fatG * 9).toBeGreaterThan(2380);
    expect(m.proteinG * 4 + m.carbsG * 4 + m.fatG * 9).toBeLessThan(2420);
  });

  it("keeps fat at least 0.6 g/kg and carbs non-negative", () => {
    const m = macroSplit(1200, 120, "maintain");
    expect(m.fatG).toBeGreaterThanOrEqual(72);
    expect(m.carbsG).toBeGreaterThanOrEqual(0);
  });
});
