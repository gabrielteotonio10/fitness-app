/**
 * Adaptive maintenance energy (N-006). Pure functions, metric units, "YYYY-MM-DD" dates.
 *
 * Idea: energy balance. Over a window, maintenance is about
 *   mean logged intake - (trend weight change per day * 7700 kcal/kg).
 * The result is an estimate. It is blended with the formula-based TDEE (the prior) using a
 * confidence weight that grows with the number of logged days and the weight-trend span, and is
 * held (formula value kept) when data is too sparse. The change is capped per update so one odd
 * week cannot swing the target. The maths and the confidence are returned so the UI can show them.
 *
 * Caveats shown to users: water and glycogen shifts, under-logging and a short window all add
 * error; days with no intake log are ignored rather than counted as zero.
 */

import { KCAL_PER_KG_BODY_MASS } from "./nutritionTargets";
import { summarizeTrend, type WeightEntry } from "./weightTrend";

export interface IntakeDay {
  readonly date: string;
  /** Total logged kcal for a day the user marked as fully logged. */
  readonly kcal: number;
}

export const ADAPTIVE_WINDOW_DAYS = 21;
export const MIN_LOGGED_DAYS = 10;
export const MIN_TREND_SPAN_DAYS = 10;
/** Largest change of the maintenance estimate per update, as a share of the prior. */
export const MAX_ADJUSTMENT_SHARE = 0.15;
/** Lower and upper plausibility bounds for maintenance, kcal. */
export const MAINTENANCE_BOUNDS_KCAL = { min: 1000, max: 6000 } as const;

export type AdaptiveStatus = "adapted" | "held_sparse_intake" | "held_sparse_weight";

export interface AdaptiveInput {
  /** Formula-based maintenance (prior), from `tdee`. */
  readonly priorKcal: number;
  readonly weights: readonly WeightEntry[];
  readonly intake: readonly IntakeDay[];
  /** Calendar day the estimate is computed for. */
  readonly asOf: string;
}

export interface AdaptiveResult {
  readonly status: AdaptiveStatus;
  /** Maintenance to use: the blended estimate, or the prior when held. */
  readonly maintenanceKcal: number;
  /** Raw energy-balance estimate before blending, null when held. */
  readonly rawKcal: number | null;
  /** 0 to 1, weight given to the data-based estimate. */
  readonly confidence: number;
  readonly loggedDays: number;
  readonly meanIntakeKcal: number | null;
  readonly weeklyRateKg: number | null;
  readonly capped: boolean;
}

function dayNumber(date: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!m) throw new RangeError(`invalid date: ${date}`);
  const ms = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (new Date(ms).toISOString().slice(0, 10) !== date) throw new RangeError(`invalid date: ${date}`);
  return ms / 86_400_000;
}

function held(
  status: AdaptiveStatus,
  prior: number,
  loggedDays: number,
  mean: number | null,
  rate: number | null,
): AdaptiveResult {
  return {
    status,
    maintenanceKcal: prior,
    rawKcal: null,
    confidence: 0,
    loggedDays,
    meanIntakeKcal: mean,
    weeklyRateKg: rate,
    capped: false,
  };
}

export function adaptMaintenance(input: AdaptiveInput): AdaptiveResult {
  const { priorKcal, asOf } = input;
  if (!Number.isFinite(priorKcal) || priorKcal <= 0) {
    throw new RangeError("priorKcal must be a positive finite number");
  }
  const asOfDay = dayNumber(asOf);
  // One value per day (last wins), inside the window, positive and finite only.
  const perDay = new Map<number, number>();
  for (const d of input.intake) {
    const day = dayNumber(d.date);
    if (asOfDay - day >= ADAPTIVE_WINDOW_DAYS || day > asOfDay) continue;
    if (!Number.isFinite(d.kcal) || d.kcal <= 0) continue;
    perDay.set(day, d.kcal);
  }
  const loggedDays = perDay.size;
  const mean = loggedDays > 0 ? [...perDay.values()].reduce((s, v) => s + v, 0) / loggedDays : null;

  const windowWeights = input.weights.filter((w) => {
    const day = dayNumber(w.date);
    return day <= asOfDay && asOfDay - day < ADAPTIVE_WINDOW_DAYS;
  });
  const trend = summarizeTrend(windowWeights, asOf);
  const rate = trend.weeklyRateKg;

  if (loggedDays < MIN_LOGGED_DAYS || mean === null) {
    return held("held_sparse_intake", priorKcal, loggedDays, mean, rate);
  }
  const days = windowWeights.map((w) => dayNumber(w.date));
  const span = days.length > 0 ? Math.max(...days) - Math.min(...days) : 0;
  if (trend.status !== "ok" || rate === null || span < MIN_TREND_SPAN_DAYS) {
    return held("held_sparse_weight", priorKcal, loggedDays, mean, rate);
  }

  const raw = mean - (rate / 7) * KCAL_PER_KG_BODY_MASS;
  const bounded = Math.min(MAINTENANCE_BOUNDS_KCAL.max, Math.max(MAINTENANCE_BOUNDS_KCAL.min, raw));
  const confidence =
    Math.min(1, loggedDays / ADAPTIVE_WINDOW_DAYS) * Math.min(1, span / ADAPTIVE_WINDOW_DAYS) * 0.8;
  const blended = priorKcal + (bounded - priorKcal) * confidence;
  const maxDelta = priorKcal * MAX_ADJUSTMENT_SHARE;
  const delta = blended - priorKcal;
  const capped = Math.abs(delta) > maxDelta;
  const final = priorKcal + Math.sign(delta) * Math.min(Math.abs(delta), maxDelta);
  return {
    status: "adapted",
    maintenanceKcal: Math.round(final),
    rawKcal: Math.round(raw),
    confidence,
    loggedDays,
    meanIntakeKcal: Math.round(mean),
    weeklyRateKg: rate,
    capped,
  };
}
