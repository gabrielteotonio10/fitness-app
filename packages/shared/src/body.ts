/**
 * Body calculations. Pure functions, metric units (kg, cm). All outputs are estimates.
 *
 * Sources:
 * - BMI: Quetelet index, WHO adult categories (WHO Technical Report Series 894, 2000).
 * - BMR: Mifflin MD et al., Am J Clin Nutr 1990;51(2):241-247 (Mifflin-St Jeor).
 * - BMR: Katch-McArdle, 370 + 21.6 x lean body mass in kg (McArdle, Katch & Katch, Exercise Physiology).
 * - Activity multipliers: standard physical activity levels (FAO/WHO/UNU 2004).
 * - FFMI: Kouri EM et al., Clin J Sport Med 1995;5(4):223-228 (normalised to 1.8 m with 6.1 x (1.8 - h)).
 * - Waist-to-height ratio: Ashwell M, Gibson S, BMJ Open 2016 (cut-off 0.5).
 */

export type Sex = "male" | "female";

export type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "very_active";

export const ACTIVITY_FACTORS: Readonly<Record<ActivityLevel, number>> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

function assertPositive(name: string, value: number): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive finite number`);
  }
}

/** Body mass index in kg/m2. Limitation: ignores muscle mass, age and ethnicity. */
export function bmi(weightKg: number, heightCm: number): number {
  assertPositive("weightKg", weightKg);
  assertPositive("heightCm", heightCm);
  const m = heightCm / 100;
  return weightKg / (m * m);
}

export type BmiCategory = "underweight" | "normal" | "overweight" | "obese";

/**
 * WHO adult category. Returns null under 18 (growth percentiles are needed instead) and
 * callers should show BMI with its limits, never as a verdict.
 */
export function bmiCategory(value: number, ageYears: number): BmiCategory | null {
  assertPositive("bmi", value);
  if (!Number.isFinite(ageYears) || ageYears < 18) return null;
  if (value < 18.5) return "underweight";
  if (value < 25) return "normal";
  if (value < 30) return "overweight";
  return "obese";
}

export interface BmrInput {
  sex: Sex;
  weightKg: number;
  heightCm: number;
  ageYears: number;
}

/** Mifflin-St Jeor resting energy expenditure in kcal/day. */
export function bmrMifflinStJeor(input: BmrInput): number {
  assertPositive("weightKg", input.weightKg);
  assertPositive("heightCm", input.heightCm);
  assertPositive("ageYears", input.ageYears);
  const base = 10 * input.weightKg + 6.25 * input.heightCm - 5 * input.ageYears;
  return base + (input.sex === "male" ? 5 : -161);
}

/** Katch-McArdle resting energy expenditure in kcal/day from lean body mass. */
export function bmrKatchMcArdle(leanMassKg: number): number {
  assertPositive("leanMassKg", leanMassKg);
  return 370 + 21.6 * leanMassKg;
}

/** Total daily energy expenditure estimate in kcal/day. */
export function tdee(bmr: number, activity: ActivityLevel): number {
  assertPositive("bmr", bmr);
  return bmr * ACTIVITY_FACTORS[activity];
}

/** Lean body mass in kg from weight and body fat percentage (0 up to, not including, 100). */
export function leanBodyMass(weightKg: number, bodyFatPercent: number): number {
  assertPositive("weightKg", weightKg);
  if (!Number.isFinite(bodyFatPercent) || bodyFatPercent < 0 || bodyFatPercent >= 100) {
    throw new RangeError("bodyFatPercent must be in [0, 100)");
  }
  return weightKg * (1 - bodyFatPercent / 100);
}

/** Fat-free mass index in kg/m2, optionally normalised to a height of 1.8 m. */
export function ffmi(leanMassKg: number, heightCm: number, normalised = false): number {
  assertPositive("leanMassKg", leanMassKg);
  assertPositive("heightCm", heightCm);
  const m = heightCm / 100;
  const raw = leanMassKg / (m * m);
  return normalised ? raw + 6.1 * (1.8 - m) : raw;
}

/** Waist-to-height ratio. A value of 0.5 or more is the commonly cited risk threshold. */
export function waistToHeightRatio(waistCm: number, heightCm: number): number {
  assertPositive("waistCm", waistCm);
  assertPositive("heightCm", heightCm);
  return waistCm / heightCm;
}
