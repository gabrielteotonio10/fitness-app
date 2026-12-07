import { describe, expect, it } from "vitest";
import { summarizeBody } from "./bodySummary";

const today = new Date("2026-12-07T12:00:00Z");
const base = {
  birthDate: "1996-06-15",
  sex: "male",
  heightCm: 180,
  weightKg: 80,
  activityLevel: "moderate",
  goal: "maintain",
};

describe("summarizeBody", () => {
  it("derives metrics for a valid adult", () => {
    const r = summarizeBody(base, today);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.summary.ageYears).toBe(30);
    expect(r.summary.bmi).toBe(24.7);
    expect(r.summary.bmiCategory).toBe("normal");
    // 10*80 + 6.25*180 - 5*30 + 5 = 1780
    expect(r.summary.bmrKcal).toBe(1780);
    expect(r.summary.tdeeKcal).toBe(Math.round(1780 * 1.55));
  });

  it("hides the BMI category for minors", () => {
    const r = summarizeBody({ ...base, birthDate: "2010-01-01" }, today);
    expect(r.ok && r.summary.bmiCategory).toBeNull();
  });

  it("rejects weight loss for minors", () => {
    const r = summarizeBody({ ...base, birthDate: "2010-01-01", goal: "lose_weight" }, today);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.issues[0]?.message).toBe("weight_loss_not_allowed_for_minors");
  });

  it("rejects users below the minimum age and garbage input", () => {
    expect(summarizeBody({ ...base, birthDate: "2020-01-01" }, today).ok).toBe(false);
    expect(summarizeBody(null, today).ok).toBe(false);
  });
});
