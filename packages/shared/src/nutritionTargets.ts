/**
 * Daily calorie and macro targets from goal and TDEE. Pure functions, metric units.
 * All outputs are estimates and are meant to be shown as such.
 *
 * Sources and assumptions:
 * - Energy density of body weight change: about 7700 kcal per kg (Wishnofsky 1958). This is a
 *   rough rule; real change varies with composition and adaptation, hence adaptive targets (N-006).
 * - Calorie floors: 1200 kcal (women) and 1500 kcal (men), the commonly cited minimums for
 *   unsupervised diets (NIH/NHLBI practical guide, 2000; Harvard Health). Below them, a professional
 *   should supervise.
 * - Safe loss rate: up to 1% of body weight per week (ACSM position stand, Jakicic 2001; 0.5 to 1%).
 * - Protein 1.6 to 2.2 g/kg for people who train (Morton RW et al., Br J Sports Med 2018;52:376).
 * - Fat: at least 20% of energy and 0.6 g/kg (WHO/FAO 2010 acceptable range 20 to 35%).
 * - Atwater factors: protein 4, carbohydrate 4, fat 9 kcal/g.
 *
 * Product rules (CLAUDE.md): no weight-loss targets under 18, floors never undercut, no shaming.
 */

import type { Sex } from "./body";

export type NutritionGoal = "lose_weight" | "maintain" | "gain_muscle" | "improve_health";

export const KCAL_PER_KG_BODY_MASS = 7700;
export const CALORIE_FLOOR_KCAL: Readonly<Record<Sex, number>> = { male: 1500, female: 1200 };
/** Weekly loss above this share of body weight triggers a warning. */
export const AGGRESSIVE_LOSS_RATE = 0.01;
/** Deficit above this share of TDEE triggers a warning. */
export const AGGRESSIVE_DEFICIT_SHARE = 0.25;
export const DEFAULT_LOSS_RATE = 0.005;
export const DEFAULT_SURPLUS_SHARE = 0.1;

export type TargetWarning =
  | "deficit_aggressive"
  | "loss_rate_aggressive"
  | "floor_applied"
  | "minor_no_loss_target";

export interface TargetInput {
  sex: Sex;
  weightKg: number;
  /** Maintenance energy from `tdee`. */
  tdeeKcal: number;
  goal: NutritionGoal;
  ageYears: number;
  /** Desired loss as a fraction of body weight per week, e.g. 0.005 = 0.5%. Only for lose_weight. */
  weeklyLossRate?: number;
}

export interface MacroTargets {
  proteinG: number;
  fatG: number;
  carbsG: number;
}

export interface NutritionTargets {
  kcal: number;
  macros: MacroTargets;
  /** Target minus maintenance, negative for a deficit. */
  adjustmentKcal: number;
  warnings: TargetWarning[];
}

function assertPositive(name: string, value: number): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive finite number`);
  }
}

/** Splits an energy target into macros: protein by body weight, fat 25% (min 0.6 g/kg), carbs the rest. */
export function macroSplit(kcal: number, weightKg: number, goal: NutritionGoal): MacroTargets {
  assertPositive("kcal", kcal);
  assertPositive("weightKg", weightKg);
  const proteinPerKg = goal === "lose_weight" ? 2.0 : goal === "gain_muscle" ? 1.8 : 1.6;
  const proteinG = Math.round(proteinPerKg * weightKg);
  const fatG = Math.round(Math.max((kcal * 0.25) / 9, 0.6 * weightKg));
  const carbsG = Math.max(0, Math.round((kcal - proteinG * 4 - fatG * 9) / 4));
  return { proteinG, fatG, carbsG };
}

export function calorieTarget(input: TargetInput): NutritionTargets {
  assertPositive("weightKg", input.weightKg);
  assertPositive("tdeeKcal", input.tdeeKcal);
  assertPositive("ageYears", input.ageYears);
  const warnings: TargetWarning[] = [];
  const maintenance = input.tdeeKcal;
  let kcal = maintenance;
  let goal = input.goal;

  if (goal === "lose_weight" && input.ageYears < 18) {
    warnings.push("minor_no_loss_target");
    goal = "maintain";
  }

  if (goal === "lose_weight") {
    const rate = input.weeklyLossRate ?? DEFAULT_LOSS_RATE;
    assertPositive("weeklyLossRate", rate);
    if (rate > AGGRESSIVE_LOSS_RATE) warnings.push("loss_rate_aggressive");
    const dailyDeficit = (rate * input.weightKg * KCAL_PER_KG_BODY_MASS) / 7;
    if (dailyDeficit > maintenance * AGGRESSIVE_DEFICIT_SHARE) warnings.push("deficit_aggressive");
    kcal = maintenance - dailyDeficit;
    const floor = CALORIE_FLOOR_KCAL[input.sex];
    if (kcal < floor) {
      kcal = Math.min(floor, maintenance);
      warnings.push("floor_applied");
    }
  } else if (goal === "gain_muscle") {
    kcal = maintenance * (1 + DEFAULT_SURPLUS_SHARE);
  }

  kcal = Math.round(kcal);
  return {
    kcal,
    macros: macroSplit(kcal, input.weightKg, goal),
    adjustmentKcal: kcal - Math.round(maintenance),
    warnings,
  };
}
