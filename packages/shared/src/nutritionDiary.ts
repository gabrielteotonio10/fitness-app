/**
 * Pure food diary maths: scaling per-100 g nutrient profiles to a portion, summing meals and days,
 * progress for macro rings, copying entries and an energy-consistency check.
 *
 * Entries store a nutrient snapshot taken when the food was logged, so later edits to the food
 * database never rewrite history. Atwater factors (4/4/9 kcal per g) follow FAO/WHO 2003.
 */

export interface Nutrients {
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG?: number;
  sugarG?: number;
  sodiumMg?: number;
}

export const ATWATER_KCAL_PER_G = { protein: 4, carbs: 4, fat: 9 } as const;

export interface DiaryEntry {
  id: string;
  /** ISO date `YYYY-MM-DD` in the user's local calendar. */
  date: string;
  /** Meal slot id; meals are user-configurable so this is free text. */
  meal: string;
  foodId: string;
  grams: number;
  nutrients: Nutrients;
}

function round(value: number, digits = 1): number {
  const f = 10 ** digits;
  return Math.round(value * f) / f;
}

/** Scale a per-100 g profile to a portion. Non-finite or negative grams yield zero. */
export function scaleNutrients(per100g: Nutrients, grams: number): Nutrients {
  const factor = Number.isFinite(grams) && grams > 0 ? grams / 100 : 0;
  const out: Nutrients = {
    kcal: round(per100g.kcal * factor, 0),
    proteinG: round(per100g.proteinG * factor),
    carbsG: round(per100g.carbsG * factor),
    fatG: round(per100g.fatG * factor),
  };
  if (per100g.fiberG !== undefined) out.fiberG = round(per100g.fiberG * factor);
  if (per100g.sugarG !== undefined) out.sugarG = round(per100g.sugarG * factor);
  if (per100g.sodiumMg !== undefined) out.sodiumMg = round(per100g.sodiumMg * factor, 0);
  return out;
}

/**
 * Sum nutrient profiles. An optional nutrient stays undefined unless at least one item reports
 * it, so "unknown" is never shown as a confident zero.
 */
export function sumNutrients(items: readonly Nutrients[]): Nutrients {
  const total: Nutrients = { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 };
  for (const item of items) {
    total.kcal += item.kcal;
    total.proteinG += item.proteinG;
    total.carbsG += item.carbsG;
    total.fatG += item.fatG;
    for (const key of ["fiberG", "sugarG", "sodiumMg"] as const) {
      const v = item[key];
      if (v !== undefined) total[key] = (total[key] ?? 0) + v;
    }
  }
  total.kcal = round(total.kcal, 0);
  total.proteinG = round(total.proteinG);
  total.carbsG = round(total.carbsG);
  total.fatG = round(total.fatG);
  if (total.fiberG !== undefined) total.fiberG = round(total.fiberG);
  if (total.sugarG !== undefined) total.sugarG = round(total.sugarG);
  if (total.sodiumMg !== undefined) total.sodiumMg = round(total.sodiumMg, 0);
  return total;
}

export interface DayTotals {
  date: string;
  total: Nutrients;
  /** Totals per meal slot, in first-seen order. */
  byMeal: { meal: string; total: Nutrients; entryCount: number }[];
  entryCount: number;
}

export function dayTotals(entries: readonly DiaryEntry[], date: string): DayTotals {
  const day = entries.filter((e) => e.date === date);
  const order: string[] = [];
  const groups = new Map<string, Nutrients[]>();
  for (const e of day) {
    if (!groups.has(e.meal)) {
      groups.set(e.meal, []);
      order.push(e.meal);
    }
    groups.get(e.meal)?.push(e.nutrients);
  }
  return {
    date,
    total: sumNutrients(day.map((e) => e.nutrients)),
    byMeal: order.map((meal) => {
      const items = groups.get(meal) ?? [];
      return { meal, total: sumNutrients(items), entryCount: items.length };
    }),
    entryCount: day.length,
  };
}

export type RingStatus = "no_target" | "under" | "near" | "over";

export interface RingProgress {
  consumed: number;
  target: number;
  /** Fill from 0 to 1 for drawing; never exceeds 1. */
  fraction: number;
  /** Positive when below target, zero otherwise. */
  remaining: number;
  /** Positive when above target, zero otherwise. */
  overBy: number;
  /**
   * Neutral wording on purpose: "over" is a fact, not a failure. `near` is within the tolerance
   * (default 5 %) either side of the target.
   */
  status: RingStatus;
}

export function ringProgress(consumed: number, target: number, tolerance = 0.05): RingProgress {
  const c = Number.isFinite(consumed) && consumed > 0 ? consumed : 0;
  if (!Number.isFinite(target) || target <= 0) {
    return { consumed: c, target: 0, fraction: 0, remaining: 0, overBy: 0, status: "no_target" };
  }
  const diff = c - target;
  let status: RingStatus = "under";
  if (Math.abs(diff) <= target * tolerance) status = "near";
  else if (diff > 0) status = "over";
  return {
    consumed: c,
    target,
    fraction: Math.min(1, c / target),
    remaining: diff < 0 ? round(-diff) : 0,
    overBy: diff > 0 ? round(diff) : 0,
    status,
  };
}

/**
 * Copy entries (a meal or a whole day) to another date. Ids come from the caller so the function
 * stays pure and deterministic in tests. Pass `meal` to copy a single meal slot.
 */
export function copyEntries(
  entries: readonly DiaryEntry[],
  from: { date: string; meal?: string },
  toDate: string,
  newId: () => string,
): DiaryEntry[] {
  return entries
    .filter((e) => e.date === from.date && (from.meal === undefined || e.meal === from.meal))
    .map((e) => ({ ...e, id: newId(), date: toDate, nutrients: { ...e.nutrients } }));
}

export interface EnergyCheck {
  /** kcal implied by the macros with Atwater factors. */
  macroKcal: number;
  /** Relative difference from the stated kcal, 0 when both are zero. */
  relativeGap: number;
  consistent: boolean;
}

/**
 * Flags food records whose stated calories disagree with their macros (fibre and alcohol explain
 * some gap, so the default tolerance is generous). Feeds the data-trust tiers (NU-127).
 */
export function checkEnergyConsistency(n: Nutrients, tolerance = 0.25): EnergyCheck {
  const macroKcal = round(
    n.proteinG * ATWATER_KCAL_PER_G.protein +
      n.carbsG * ATWATER_KCAL_PER_G.carbs +
      n.fatG * ATWATER_KCAL_PER_G.fat,
    0,
  );
  const base = Math.max(n.kcal, macroKcal);
  const relativeGap = base === 0 ? 0 : Math.abs(n.kcal - macroKcal) / base;
  return { macroKcal, relativeGap: round(relativeGap, 3), consistent: relativeGap <= tolerance };
}
