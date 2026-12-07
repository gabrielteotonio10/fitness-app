import { describe, expect, it } from "vitest";
import {
  ACTIVITY_FACTORS,
  bmi,
  bmiCategory,
  bmrKatchMcArdle,
  bmrMifflinStJeor,
  ffmi,
  leanBodyMass,
  tdee,
  waistToHeightRatio,
} from "./body";

describe("bmi", () => {
  it("computes kg/m2", () => {
    expect(bmi(70, 175)).toBeCloseTo(22.857, 3);
    expect(bmi(100, 200)).toBeCloseTo(25, 10);
  });
  it("rejects invalid input", () => {
    expect(() => bmi(0, 170)).toThrow(RangeError);
    expect(() => bmi(70, -1)).toThrow(RangeError);
    expect(() => bmi(Number.NaN, 170)).toThrow(RangeError);
    expect(() => bmi(70, Number.POSITIVE_INFINITY)).toThrow(RangeError);
  });
});

describe("bmiCategory", () => {
  it.each([
    [18.4, "underweight"],
    [18.5, "normal"],
    [24.9, "normal"],
    [25, "overweight"],
    [29.9, "overweight"],
    [30, "obese"],
  ] as const)("adult %f is %s", (value, expected) => {
    expect(bmiCategory(value, 30)).toBe(expected);
  });
  it("gives no category under 18", () => {
    expect(bmiCategory(22, 17)).toBeNull();
    expect(bmiCategory(22, 18)).toBe("normal");
  });
  it("gives no category for a non-finite age", () => {
    expect(bmiCategory(22, Number.NaN)).toBeNull();
  });
});

describe("bmrMifflinStJeor", () => {
  it("matches hand-computed values", () => {
    // 10*80 + 6.25*180 - 5*30 + 5 = 800 + 1125 - 150 + 5
    expect(bmrMifflinStJeor({ sex: "male", weightKg: 80, heightCm: 180, ageYears: 30 })).toBe(1780);
    // 10*60 + 6.25*165 - 5*25 - 161 = 600 + 1031.25 - 125 - 161
    expect(bmrMifflinStJeor({ sex: "female", weightKg: 60, heightCm: 165, ageYears: 25 })).toBe(
      1345.25,
    );
  });
  it("differs by 166 kcal between sexes for the same body", () => {
    const base = { weightKg: 70, heightCm: 170, ageYears: 40 };
    const diff =
      bmrMifflinStJeor({ ...base, sex: "male" }) - bmrMifflinStJeor({ ...base, sex: "female" });
    expect(diff).toBe(166);
  });
  it("rejects invalid input", () => {
    expect(() =>
      bmrMifflinStJeor({ sex: "male", weightKg: 80, heightCm: 180, ageYears: 0 }),
    ).toThrow(RangeError);
  });
});

describe("bmrKatchMcArdle", () => {
  it("computes 370 + 21.6 x LBM", () => {
    expect(bmrKatchMcArdle(60)).toBeCloseTo(1666, 10);
  });
  it("rejects non-positive lean mass", () => {
    expect(() => bmrKatchMcArdle(0)).toThrow(RangeError);
  });
});

describe("tdee", () => {
  it("applies each activity factor", () => {
    for (const [level, factor] of Object.entries(ACTIVITY_FACTORS)) {
      expect(tdee(2000, level as keyof typeof ACTIVITY_FACTORS)).toBeCloseTo(2000 * factor, 10);
    }
  });
  it("is monotonic in activity", () => {
    const v = Object.values(ACTIVITY_FACTORS);
    expect([...v].sort((a, b) => a - b)).toEqual(v);
  });
  it("rejects invalid bmr", () => {
    expect(() => tdee(0, "light")).toThrow(RangeError);
  });
});

describe("leanBodyMass", () => {
  it("removes fat mass", () => {
    expect(leanBodyMass(80, 20)).toBeCloseTo(64, 10);
    expect(leanBodyMass(80, 0)).toBe(80);
  });
  it("rejects out-of-range body fat", () => {
    expect(() => leanBodyMass(80, -1)).toThrow(RangeError);
    expect(() => leanBodyMass(80, 100)).toThrow(RangeError);
    expect(() => leanBodyMass(80, Number.NaN)).toThrow(RangeError);
  });
});

describe("ffmi", () => {
  it("computes raw FFMI", () => {
    expect(ffmi(64, 180)).toBeCloseTo(19.753, 3);
  });
  it("normalisation is identity at 1.8 m", () => {
    expect(ffmi(64, 180, true)).toBeCloseTo(ffmi(64, 180), 10);
  });
  it("normalisation raises FFMI for shorter people and lowers it for taller", () => {
    expect(ffmi(55, 160, true)).toBeGreaterThan(ffmi(55, 160));
    expect(ffmi(80, 200, true)).toBeLessThan(ffmi(80, 200));
  });
});

describe("waistToHeightRatio", () => {
  it("divides waist by height", () => {
    expect(waistToHeightRatio(85, 170)).toBe(0.5);
  });
  it("rejects invalid input", () => {
    expect(() => waistToHeightRatio(0, 170)).toThrow(RangeError);
  });
});
