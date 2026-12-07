/**
 * Recovery baselines and a transparent readiness estimate. Pure functions, day-resolution dates
 * ("YYYY-MM-DD"), no I/O.
 *
 * Method: each metric is compared with the own history of the user, never a population norm. The
 * recent value is the median of the last 7 days; the baseline is the median of the 60 days before
 * that window, and its spread is the median absolute deviation scaled by 1.4826 (a robust
 * standard deviation). The deviation is a robust z-score. Medians keep one bad night from moving
 * the picture. (Plews et al., 2013, on HRV monitoring against a personal rolling baseline.)
 *
 * HealthKit reports HRV as SDNN and Health Connect as RMSSD. They are different measures and are
 * kept as separate metric kinds with separate baselines, never mixed.
 *
 * The readiness estimate is a weighted mean of favourable deviations. It is withheld until there
 * are at least 14 days of baseline data and two usable inputs, and every input, weight and
 * deviation is returned so the UI can "show its working". It is an estimate, not a measurement,
 * and not medical advice.
 */

export type RecoveryMetric = "hrv_sdnn" | "hrv_rmssd" | "resting_hr" | "sleep_minutes";

export interface RecoverySample {
  /** Calendar day, "YYYY-MM-DD". Several samples on one day are averaged. */
  readonly date: string;
  readonly value: number;
}

export const RECENT_WINDOW_DAYS = 7;
export const BASELINE_WINDOW_DAYS = 60;
export const MIN_BASELINE_DAYS = 14;
export const MIN_RECENT_DAYS = 3;
export const MIN_READINESS_INPUTS = 2;
/** Spread is never claimed tighter than this fraction of the baseline median. */
export const MIN_SPREAD_FRACTION = 0.03;
const MAD_TO_SD = 1.4826;
const Z_CLIP = 3;
/** Within this many robust standard deviations counts as "usual for you". */
export const USUAL_RANGE_Z = 1;

/** Which direction is favourable for each metric. */
export const FAVOURABLE_DIRECTION: Readonly<Record<RecoveryMetric, "higher" | "lower">> = {
  hrv_sdnn: "higher",
  hrv_rmssd: "higher",
  resting_hr: "lower",
  sleep_minutes: "higher",
};

/** Relative weights; renormalised over the inputs that are actually available. */
export const READINESS_WEIGHTS: Readonly<Record<RecoveryMetric, number>> = {
  hrv_sdnn: 0.4,
  hrv_rmssd: 0.4,
  resting_hr: 0.3,
  sleep_minutes: 0.3,
};

const DAY_MS = 86_400_000;

function dayNumber(date: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) throw new RangeError(`invalid date: ${date}`);
  const ms = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0, 10) !== date) {
    throw new RangeError(`invalid date: ${date}`);
  }
  return ms / DAY_MS;
}

function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return sorted[mid] ?? 0;
  return ((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2;
}

/** Validate and average several samples on one day; returns day number to value. */
function dailyValues(samples: readonly RecoverySample[]): Map<number, number> {
  const acc = new Map<number, { sum: number; n: number }>();
  for (const s of samples) {
    if (!Number.isFinite(s.value) || s.value <= 0) {
      throw new RangeError("value must be a positive finite number");
    }
    const day = dayNumber(s.date);
    const cur = acc.get(day) ?? { sum: 0, n: 0 };
    cur.sum += s.value;
    cur.n += 1;
    acc.set(day, cur);
  }
  const out = new Map<number, number>();
  for (const [day, { sum, n }] of acc) out.set(day, sum / n);
  return out;
}

export type BaselineStatus = "insufficient_data" | "usual" | "above_usual" | "below_usual";

export interface BaselineReading {
  readonly metric: RecoveryMetric;
  readonly status: BaselineStatus;
  /** Median of the last 7 days, when there is enough recent data. */
  readonly recent: number | null;
  /** Median of the baseline window, when there is enough history. */
  readonly baseline: number | null;
  /** Robust standard deviation of the baseline window. */
  readonly spread: number | null;
  /** Robust z-score of recent against baseline, clipped to +-3; null when not computable. */
  readonly z: number | null;
  /** True when the deviation points the favourable way; null when usual or unknown. */
  readonly favourable: boolean | null;
  readonly recentDays: number;
  readonly baselineDays: number;
}

/**
 * Compare the last 7 days with the personal baseline. `today` is the last day included in the
 * recent window; samples after it are ignored.
 */
export function baselineReading(
  metric: RecoveryMetric,
  samples: readonly RecoverySample[],
  today: string,
): BaselineReading {
  const end = dayNumber(today);
  const recentStart = end - (RECENT_WINDOW_DAYS - 1);
  const baseStart = recentStart - BASELINE_WINDOW_DAYS;
  const days = dailyValues(samples);

  const recentVals: number[] = [];
  const baseVals: number[] = [];
  for (const [day, value] of days) {
    if (day > end) continue;
    if (day >= recentStart) recentVals.push(value);
    else if (day >= baseStart) baseVals.push(value);
  }

  const counts = { metric, recentDays: recentVals.length, baselineDays: baseVals.length };

  if (recentVals.length < MIN_RECENT_DAYS || baseVals.length < MIN_BASELINE_DAYS) {
    return {
      ...counts,
      status: "insufficient_data",
      recent: recentVals.length >= MIN_RECENT_DAYS ? median(recentVals) : null,
      baseline: baseVals.length >= MIN_BASELINE_DAYS ? median(baseVals) : null,
      spread: null,
      z: null,
      favourable: null,
    };
  }

  const baseline = median(baseVals);
  const recent = median(recentVals);
  const mad = median(baseVals.map((v) => Math.abs(v - baseline)));
  const spread = Math.max(mad * MAD_TO_SD, baseline * MIN_SPREAD_FRACTION);
  const z = Math.max(-Z_CLIP, Math.min(Z_CLIP, (recent - baseline) / spread));

  let status: BaselineStatus = "usual";
  if (z > USUAL_RANGE_Z) status = "above_usual";
  else if (z < -USUAL_RANGE_Z) status = "below_usual";

  const higherIsBetter = FAVOURABLE_DIRECTION[metric] === "higher";
  const favourable = status === "usual" ? null : z > 0 === higherIsBetter;

  return { ...counts, status, recent, baseline, spread, z, favourable };
}

export interface ReadinessInput {
  readonly metric: RecoveryMetric;
  /** Normalised weight actually used, summing to 1 over included inputs. */
  readonly weight: number;
  /** The raw reading this input came from. */
  readonly reading: BaselineReading;
  /** Favourable deviation: positive means better than usual. Clipped to +-2. */
  readonly favourableZ: number;
  /** Points this input moved the score from 50 (weight * favourableZ * 25). */
  readonly contribution: number;
}

export type ReadinessBand = "below_usual" | "usual" | "above_usual";
export type ReadinessConfidence = "low" | "medium" | "high";

export type ReadinessResult =
  | {
      readonly status: "not_enough_data";
      /** Readings that could not be used, for the "show your working" view. */
      readonly excluded: readonly BaselineReading[];
    }
  | {
      readonly status: "ok";
      /** 0..100, 50 means exactly usual. An estimate. */
      readonly score: number;
      readonly band: ReadinessBand;
      readonly confidence: ReadinessConfidence;
      readonly inputs: readonly ReadinessInput[];
      readonly excluded: readonly BaselineReading[];
    };

const FAV_Z_CLIP = 2;
const POINTS_PER_Z = 25;

/**
 * Combine baseline readings into a readiness estimate. Only one HRV kind is used: the one with
 * more baseline days, so SDNN and RMSSD are never double counted.
 */
export function readiness(readings: readonly BaselineReading[]): ReadinessResult {
  const hrvKinds = readings.filter((r) => r.metric === "hrv_sdnn" || r.metric === "hrv_rmssd");
  const bestHrv = [...hrvKinds].sort((a, b) => b.baselineDays - a.baselineDays)[0];

  const usable: BaselineReading[] = [];
  const excluded: BaselineReading[] = [];
  for (const r of readings) {
    const droppedHrv = hrvKinds.includes(r) && r !== bestHrv;
    if (r.z === null || droppedHrv) excluded.push(r);
    else usable.push(r);
  }

  if (usable.length < MIN_READINESS_INPUTS) return { status: "not_enough_data", excluded };

  const totalWeight = usable.reduce((sum, r) => sum + READINESS_WEIGHTS[r.metric], 0);
  const inputs: ReadinessInput[] = usable.map((r) => {
    const z = r.z ?? 0;
    const signed = FAVOURABLE_DIRECTION[r.metric] === "higher" ? z : -z;
    const favourableZ = Math.max(-FAV_Z_CLIP, Math.min(FAV_Z_CLIP, signed));
    const weight = READINESS_WEIGHTS[r.metric] / totalWeight;
    return {
      metric: r.metric,
      weight,
      reading: r,
      favourableZ,
      contribution: weight * favourableZ * POINTS_PER_Z,
    };
  });

  const raw = 50 + inputs.reduce((sum, i) => sum + i.contribution, 0);
  const score = Math.round(Math.max(0, Math.min(100, raw)));
  const band: ReadinessBand = score >= 60 ? "above_usual" : score <= 40 ? "below_usual" : "usual";

  const minBaseline = Math.min(...usable.map((r) => r.baselineDays));
  const confidence: ReadinessConfidence =
    usable.length >= 3 && minBaseline >= 30 ? "high" : minBaseline >= 21 ? "medium" : "low";

  return { status: "ok", score, band, confidence, inputs, excluded };
}
