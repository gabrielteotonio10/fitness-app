import { bmi, bmiCategory, bmrMifflinStJeor, tdee, type BmiCategory } from "./body";
import { ageInYears, createProfileSchema, type BodyProfile } from "./profile";

/**
 * Estimated margin of error (percent) for resting energy from Mifflin-St Jeor; it is a
 * population equation, individual results commonly differ by about 10% (Frankenfield 2005).
 */
export const ENERGY_ESTIMATE_MARGIN_PERCENT = 10;

export interface BodySummary {
  ageYears: number;
  bmi: number;
  /** Null under 18: adult WHO cut-offs do not apply. */
  bmiCategory: BmiCategory | null;
  bmrKcal: number;
  tdeeKcal: number;
  energyMarginPercent: number;
}

export type BodySummaryResult =
  | { ok: true; summary: BodySummary }
  | { ok: false; issues: { path: string; message: string }[] };

/** Validate a profile against the safety rules and derive display metrics (rounded kcal). */
export function summarizeBody(profile: unknown, today: Date): BodySummaryResult {
  const parsed = createProfileSchema(today).safeParse(profile);
  if (!parsed.success) {
    return {
      ok: false,
      issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
    };
  }
  const p: BodyProfile = parsed.data;
  const age = ageInYears(p.birthDate, today);
  const value = bmi(p.weightKg, p.heightCm);
  const bmr = bmrMifflinStJeor({ sex: p.sex, weightKg: p.weightKg, heightCm: p.heightCm, ageYears: age });
  return {
    ok: true,
    summary: {
      ageYears: age,
      bmi: Math.round(value * 10) / 10,
      bmiCategory: bmiCategory(value, age),
      bmrKcal: Math.round(bmr),
      tdeeKcal: Math.round(tdee(bmr, p.activityLevel)),
      energyMarginPercent: ENERGY_ESTIMATE_MARGIN_PERCENT,
    },
  };
}
