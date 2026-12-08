/**
 * Rule-based daily insights for the Today tab, computed only from what the user logged on this
 * device. No AI and no guesses: when data is missing, the rule stays silent (MX-009).
 */
export type InsightKind =
  | "no_food_logged"
  | "protein_reached"
  | "protein_close"
  | "calories_reached"
  | "water_reached"
  | "water_behind"
  | "workout_done";

export interface Insight {
  kind: InsightKind;
  tone: "positive" | "nudge";
  /** Grams or millilitres the message refers to (remaining protein, remaining water). */
  value?: number;
}

export interface InsightInput {
  /** Local hour 0..23. */
  hour: number;
  foodEntries: number;
  kcal: number;
  proteinG: number;
  waterMl: number;
  targets: { kcal?: number; proteinG?: number; waterMl?: number };
  workoutDone: boolean;
}

/** Up to `limit` insights, most useful first. */
export function dailyInsights(input: InsightInput, limit = 3): Insight[] {
  const out: Insight[] = [];
  const { targets } = input;

  if (input.workoutDone) out.push({ kind: "workout_done", tone: "positive" });

  if (input.foodEntries === 0) {
    if (input.hour >= 11) out.push({ kind: "no_food_logged", tone: "nudge" });
  } else if (targets.proteinG) {
    if (input.proteinG >= targets.proteinG) out.push({ kind: "protein_reached", tone: "positive" });
    else if (input.proteinG >= targets.proteinG * 0.75) {
      out.push({ kind: "protein_close", tone: "nudge", value: Math.ceil(targets.proteinG - input.proteinG) });
    }
  }

  // Calorie target reached is stated as a neutral fact, never as praise for eating less or more.
  if (input.foodEntries > 0 && targets.kcal && Math.abs(input.kcal - targets.kcal) <= targets.kcal * 0.05) {
    out.push({ kind: "calories_reached", tone: "positive" });
  }

  if (targets.waterMl) {
    if (input.waterMl >= targets.waterMl) out.push({ kind: "water_reached", tone: "positive" });
    else if (input.hour >= 15 && input.waterMl < targets.waterMl * 0.5) {
      out.push({ kind: "water_behind", tone: "nudge", value: Math.round(targets.waterMl - input.waterMl) });
    }
  }

  return out.slice(0, limit);
}
