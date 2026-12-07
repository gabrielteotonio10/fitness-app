/**
 * Weight trend. Pure functions, metric units (kg), day-resolution dates ("YYYY-MM-DD").
 *
 * Method: time-aware exponentially smoothed moving average. With a per-day smoothing factor
 * `a`, a gap of `g` days uses `1 - (1 - a)^g`, so irregular logging does not distort the trend.
 * The default `a = 0.1` follows the Hacker's Diet trend (Walford, 1991). Daily weight moves by
 * water, salt and food in the gut, so a single reading is never shown as "the" weight.
 *
 * The band is an honest uncertainty range: a small-sample factor times the residual standard
 * error of readings around the trend, never narrower than a scale's own noise floor. It is an
 * estimate, not a measurement.
 */

export interface WeightEntry {
  /** Calendar day, "YYYY-MM-DD". Several entries on one day are averaged. */
  readonly date: string;
  readonly kg: number;
}

export interface TrendPoint {
  readonly date: string;
  readonly kg: number;
  readonly trendKg: number;
}

export const TREND_SMOOTHING_PER_DAY = 0.1;
/** Typical day-to-day scale noise floor in kg, so the band is never claimed tighter than this. */
export const SCALE_NOISE_FLOOR_KG = 0.3;
export const MIN_ENTRIES_FOR_TREND = 3;
export const TREND_WINDOW_DAYS = 14;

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

/** Sort by day, validate, and average multiple readings on the same day. */
function dailyMeans(entries: readonly WeightEntry[]): { day: number; date: string; kg: number }[] {
  const byDay = new Map<number, { date: string; sum: number; n: number }>();
  for (const e of entries) {
    if (!Number.isFinite(e.kg) || e.kg <= 0) {
      throw new RangeError("kg must be a positive finite number");
    }
    const day = dayNumber(e.date);
    const cur = byDay.get(day);
    if (cur) {
      cur.sum += e.kg;
      cur.n += 1;
    } else {
      byDay.set(day, { date: e.date, sum: e.kg, n: 1 });
    }
  }
  return [...byDay.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([day, v]) => ({ day, date: v.date, kg: v.sum / v.n }));
}

/** Trend value for every logged day. The first reading seeds the trend. */
export function computeTrend(
  entries: readonly WeightEntry[],
  smoothingPerDay: number = TREND_SMOOTHING_PER_DAY,
): TrendPoint[] {
  if (!(smoothingPerDay > 0 && smoothingPerDay <= 1)) {
    throw new RangeError("smoothingPerDay must be in (0, 1]");
  }
  const days = dailyMeans(entries);
  const out: TrendPoint[] = [];
  let prevDay = 0;
  let trend = 0;
  days.forEach((d, i) => {
    if (i === 0) {
      trend = d.kg;
    } else {
      const alpha = 1 - Math.pow(1 - smoothingPerDay, d.day - prevDay);
      trend = trend + alpha * (d.kg - trend);
    }
    prevDay = d.day;
    out.push({ date: d.date, kg: d.kg, trendKg: trend });
  });
  return out;
}

export type TrendStatus = "ok" | "insufficient_data";

export interface TrendSummary {
  readonly status: TrendStatus;
  /** Latest smoothed weight, null when status is insufficient_data. */
  readonly trendKg: number | null;
  /** Plausible range around the trend, null when insufficient. */
  readonly bandKg: { readonly low: number; readonly high: number } | null;
  /** Change in trend per week (negative = losing), null when it cannot be estimated. */
  readonly weeklyRateKg: number | null;
  readonly entriesInWindow: number;
}

/** Small-sample inflation (roughly a two-sided t quantile for n - 1 degrees of freedom). */
function smallSampleFactor(n: number): number {
  if (n <= 3) return 4.3;
  if (n <= 5) return 2.8;
  if (n <= 8) return 2.4;
  if (n <= 14) return 2.1;
  return 1.96;
}

/**
 * Summarise the trend as of `asOf`. Needs at least 3 distinct logged days in the last 14 days,
 * otherwise reports "insufficient_data" instead of guessing. The weekly rate is the change of
 * the trend over the window divided by its span, and is only given when the span is at least
 * 7 days.
 */
export function summarizeTrend(
  entries: readonly WeightEntry[],
  asOf: string,
  smoothingPerDay: number = TREND_SMOOTHING_PER_DAY,
): TrendSummary {
  const asOfDay = dayNumber(asOf);
  const points = computeTrend(
    entries.filter((e) => dayNumber(e.date) <= asOfDay),
    smoothingPerDay,
  );
  const window = points.filter((p) => asOfDay - dayNumber(p.date) < TREND_WINDOW_DAYS);
  const first = window[0];
  const last = window[window.length - 1];
  if (!first || !last || window.length < MIN_ENTRIES_FOR_TREND) {
    return {
      status: "insufficient_data",
      trendKg: null,
      bandKg: null,
      weeklyRateKg: null,
      entriesInWindow: window.length,
    };
  }
  const n = window.length;
  const sumSq = window.reduce((s, p) => s + (p.kg - p.trendKg) ** 2, 0);
  const sd = Math.sqrt(sumSq / Math.max(1, n - 1));
  const half = Math.max(SCALE_NOISE_FLOOR_KG, (smallSampleFactor(n) * sd) / Math.sqrt(n));
  const span = dayNumber(last.date) - dayNumber(first.date);
  const weeklyRateKg = span >= 7 ? ((last.trendKg - first.trendKg) / span) * 7 : null;
  return {
    status: "ok",
    trendKg: last.trendKg,
    bandKg: { low: last.trendKg - half, high: last.trendKg + half },
    weeklyRateKg,
    entriesInWindow: n,
  };
}
