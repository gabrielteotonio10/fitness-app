import { describe, expect, it } from "vitest";

import { ageInYears, createProfileSchema } from "./profile";

const today = new Date("2026-12-07T12:00:00Z");
const schema = createProfileSchema(today);
const base = {
  birthDate: "1990-05-20",
  sex: "female",
  heightCm: 170,
  weightKg: 65,
  activityLevel: "moderate",
  goal: "maintain",
};

describe("ageInYears", () => {
  it("counts whole years and respects the birthday", () => {
    expect(ageInYears("2000-12-07", today)).toBe(26);
    expect(ageInYears("2000-12-08", today)).toBe(25);
    expect(ageInYears("2000-01-01", today)).toBe(26);
  });
});

describe("profile schema", () => {
  it("accepts a valid adult profile", () => {
    expect(schema.safeParse(base).success).toBe(true);
  });
  it("rejects impossible dates", () => {
    expect(schema.safeParse({ ...base, birthDate: "1990-02-30" }).success).toBe(false);
  });
  it("rejects users below the minimum age", () => {
    const r = schema.safeParse({ ...base, birthDate: "2020-01-01" });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0]?.message).toBe("below_minimum_age");
  });
  it("rejects future and implausibly old birth dates", () => {
    expect(schema.safeParse({ ...base, birthDate: "2030-01-01" }).success).toBe(false);
    expect(schema.safeParse({ ...base, birthDate: "1890-01-01" }).success).toBe(false);
  });
  it("blocks weight loss for under 18 but allows other goals", () => {
    const minor = { ...base, birthDate: "2012-01-01" };
    const bad = schema.safeParse({ ...minor, goal: "lose_weight" });
    expect(bad.success).toBe(false);
    expect(bad.error?.issues[0]?.message).toBe("weight_loss_not_allowed_for_minors");
    expect(schema.safeParse({ ...minor, goal: "improve_health" }).success).toBe(true);
  });
  it("allows weight loss for adults", () => {
    expect(schema.safeParse({ ...base, goal: "lose_weight" }).success).toBe(true);
  });
  it("rejects out-of-range measurements and unknown enums", () => {
    expect(schema.safeParse({ ...base, heightCm: 10 }).success).toBe(false);
    expect(schema.safeParse({ ...base, weightKg: 900 }).success).toBe(false);
    expect(schema.safeParse({ ...base, sex: "x" }).success).toBe(false);
  });
});
