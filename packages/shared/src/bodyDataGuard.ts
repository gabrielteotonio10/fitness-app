/**
 * Plausibility and unit guard for imported body data (HW-121).
 *
 * Smart scales and health platforms sometimes hand over broken values: a Mi Scale reading of
 * 70.15 kg stored as 701.5 kg, a scale set to pounds whose number is saved as kilograms, body fat
 * as a fraction (0.22) instead of a percentage, or a one-off reading of someone else standing on
 * the scale. Plotting those ruins every trend, TDEE and body composition chart.
 *
 * `screenBodySamples` checks each sample against absolute physiological bounds and against the
 * user's own recent accepted value, quarantines suspects (they must never be plotted or used in
 * calculations) and proposes one-tap fixes ranked by how well they match the user's history.
 * Pure function: no I/O, metric units (kg, percent), day-resolution dates ("YYYY-MM-DD").
 *
 * Thresholds are deliberately generous (false alarms are worse than a rare miss) and are
 * heuristics, not clinical limits:
 * - Weight 20-350 kg, lean mass 15-200 kg: covers the adult range the app supports.
 * - Body fat 2-70 %: below essential fat for anyone, above any consumer BIA scale's output.
 * - Day-to-day weight change: normal fluctuation from water, glycogen and gut content is up to
 *   about 2-3 % of body weight (Turicchi et al., 2020, doi:10.1371/journal.pone.0232990), so the
 *   tolerance is max(2 kg, 3 %) plus 0.25 kg per elapsed day, capped at 30 % of the reference.
 * - A run of jump-only suspects that agree with each other on CONFIRM_DAYS different days is a
 *   real change (new scale, illness, long gap) and is accepted ("re-baselined").
 */

/** International avoirdupois pound (exact by definition, 1959). */
const POUND_IN_KG = 0.45359237;

export type BodySampleKind = "weight" | "bodyFat" | "leanMass";

export interface BodySample {
  readonly id: string;
  readonly kind: BodySampleKind;
  /** Calendar day, "YYYY-MM-DD". */
  readonly date: string;
  /** kg for weight and leanMass, percent (0-100) for bodyFat, as received from the source. */
  readonly value: number;
}

export type SuspectReason =
  | "invalidValue"
  | "belowMinimum"
  | "aboveMaximum"
  | "impossibleJump"
  | "exceedsWeight";

export type BodyFixKind =
  /** 701.5 -> 70.15: decimal point lost by the source. */
  | "divideBy10"
  /** 7015 -> 70.15: two decimals lost. */
  | "divideBy100"
  /** The number is pounds saved as kilograms: 154 "kg" -> 69.85 kg. */
  | "poundsToKg"
  /** Kilograms converted to pounds twice: 31.8 "kg" -> 70.1 kg. */
  | "undoDoublePoundConversion"
  /** Body fat as a fraction: 0.22 -> 22 %. */
  | "fractionToPercent"
  | "discard";

export interface BodyFix {
  readonly kind: BodyFixKind;
  /** Corrected value; absent for discard. */
  readonly value?: number;
}

export interface ScreenedSample {
  readonly sample: BodySample;
  readonly status: "ok" | "suspect";
  /** Empty for ok samples. */
  readonly reasons: readonly SuspectReason[];
  /** Ranked one-tap fixes for suspects, best first, always ending with discard. Empty when ok. */
  readonly fixes: readonly BodyFix[];
  /** True when an earlier jump was confirmed by later consistent readings. */
  readonly rebaselined: boolean;
}

export interface ScreenOptions {
  /** Trusted value per kind from before this batch (for example the current weight trend). */
  readonly reference?: Partial<Record<BodySampleKind, { readonly date: string; readonly value: number }>>;
}

export const BODY_BOUNDS: Readonly<Record<BodySampleKind, { readonly min: number; readonly max: number }>> = {
  weight: { min: 20, max: 350 },
  bodyFat: { min: 2, max: 70 },
  leanMass: { min: 15, max: 200 },
};

/** Distinct days of mutually consistent readings needed to accept a real jump. */
export const CONFIRM_DAYS = 3;

interface Tolerance {
  readonly base: number;
  readonly baseFraction: number;
  readonly perDay: number;
  readonly capFraction: number;
}

const TOLERANCE: Readonly<Record<BodySampleKind, Tolerance>> = {
  weight: { base: 2, baseFraction: 0.03, perDay: 0.25, capFraction: 0.3 },
  leanMass: { base: 2, baseFraction: 0.04, perDay: 0.2, capFraction: 0.3 },
  // Percentage points: consumer BIA swings a few points with hydration alone.
  bodyFat: { base: 5, baseFraction: 0, perDay: 0.1, capFraction: 1 },
};

const BODY_FAT_CAP_POINTS = 20;
const DAY_MS = 86_400_000;

function dayNumber(date: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) throw new RangeError(`invalid date: ${date}`);
  const ms = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  if (new Date(ms).toISOString().slice(0, 10) !== date) throw new RangeError(`invalid date: ${date}`);
  return ms / DAY_MS;
}

/** Largest believable change from `reference` after `days` days. */
export function jumpTolerance(kind: BodySampleKind, reference: number, days: number): number {
  const t = TOLERANCE[kind];
  const elapsed = Math.max(0, days);
  const raw = Math.max(t.base, t.baseFraction * reference) + t.perDay * elapsed;
  const cap = kind === "bodyFat" ? BODY_FAT_CAP_POINTS : t.capFraction * reference;
  return Math.min(raw, Math.max(cap, t.base));
}

function inBounds(kind: BodySampleKind, value: number): boolean {
  const b = BODY_BOUNDS[kind];
  return Number.isFinite(value) && value >= b.min && value <= b.max;
}

const round2 = (v: number): number => Math.round(v * 100) / 100;

function candidateFixes(kind: BodySampleKind, value: number): BodyFix[] {
  const out: BodyFix[] = [
    { kind: "divideBy10", value: value / 10 },
    { kind: "divideBy100", value: value / 100 },
  ];
  if (kind === "bodyFat") {
    out.push({ kind: "fractionToPercent", value: value * 100 });
  } else {
    out.push({ kind: "poundsToKg", value: value * POUND_IN_KG });
    out.push({ kind: "undoDoublePoundConversion", value: value / POUND_IN_KG });
  }
  return out.map((f) => ({ kind: f.kind, value: round2(f.value ?? 0) }));
}

interface Anchor {
  readonly day: number;
  readonly value: number;
}

function rankFixes(kind: BodySampleKind, value: number, anchor: Anchor | undefined, day: number): BodyFix[] {
  if (!Number.isFinite(value) || value <= 0) return [{ kind: "discard" }];
  const viable = candidateFixes(kind, value).filter((f) => {
    const v = f.value ?? 0;
    if (!inBounds(kind, v)) return false;
    if (!anchor) return true;
    return Math.abs(v - anchor.value) <= jumpTolerance(kind, anchor.value, day - anchor.day);
  });
  if (anchor) {
    viable.sort((a, b) => Math.abs((a.value ?? 0) - anchor.value) - Math.abs((b.value ?? 0) - anchor.value));
  }
  return [...viable, { kind: "discard" }];
}

interface Working {
  sample: BodySample;
  day: number;
  status: "ok" | "suspect";
  reasons: SuspectReason[];
  fixes: BodyFix[];
  rebaselined: boolean;
}

/**
 * Screen a batch of body samples. Returns one result per input sample, in the input order.
 * Throws RangeError on malformed dates (a programming error, not a data-quality issue).
 */
export function screenBodySamples(samples: readonly BodySample[], options: ScreenOptions = {}): ScreenedSample[] {
  const working: Working[] = samples.map((sample) => ({
    sample,
    day: dayNumber(sample.date),
    status: "ok",
    reasons: [],
    fixes: [],
    rebaselined: false,
  }));
  const order = working
    .map((w, i) => ({ w, i }))
    .sort((a, b) => a.w.day - b.w.day || a.i - b.i)
    .map((x) => x.w);

  const anchors = new Map<BodySampleKind, Anchor>();
  for (const kind of ["weight", "bodyFat", "leanMass"] as const) {
    const ref = options.reference?.[kind];
    if (ref && inBounds(kind, ref.value)) anchors.set(kind, { day: dayNumber(ref.date), value: ref.value });
  }
  /** Jump-only suspects waiting for confirmation, per kind. */
  const pending = new Map<BodySampleKind, Working[]>();
  /** Accepted weight per day, for the lean mass cross-check. */
  const weightByDay = new Map<number, number>();

  const accept = (w: Working): void => {
    anchors.set(w.sample.kind, { day: w.day, value: w.sample.value });
    if (w.sample.kind === "weight") weightByDay.set(w.day, w.sample.value);
  };

  for (const w of order) {
    const { kind, value } = w.sample;
    const anchor = anchors.get(kind);
    if (!Number.isFinite(value) || value <= 0) {
      w.reasons.push("invalidValue");
    } else if (value < BODY_BOUNDS[kind].min) {
      w.reasons.push("belowMinimum");
    } else if (value > BODY_BOUNDS[kind].max) {
      w.reasons.push("aboveMaximum");
    } else if (anchor && Math.abs(value - anchor.value) > jumpTolerance(kind, anchor.value, w.day - anchor.day)) {
      w.reasons.push("impossibleJump");
    }
    if (kind === "leanMass" && w.reasons.length === 0) {
      const weight = weightByDay.get(w.day);
      if (weight !== undefined && value >= weight) w.reasons.push("exceedsWeight");
    }

    if (w.reasons.length === 0) {
      accept(w);
      pending.delete(kind);
      continue;
    }
    w.status = "suspect";
    w.fixes = rankFixes(kind, value, anchor, w.day);

    if (w.reasons.length === 1 && w.reasons[0] === "impossibleJump") {
      // A new level is real once it repeats consistently on enough different days.
      const run = (pending.get(kind) ?? []).filter(
        (p) => Math.abs(p.sample.value - value) <= jumpTolerance(kind, value, w.day - p.day),
      );
      run.push(w);
      pending.set(kind, run);
      if (new Set(run.map((p) => p.day)).size >= CONFIRM_DAYS) {
        for (const p of run) {
          p.status = "ok";
          p.reasons = [];
          p.fixes = [];
          p.rebaselined = true;
          accept(p);
        }
        pending.delete(kind);
      }
    }
  }

  return working.map((w) => ({
    sample: w.sample,
    status: w.status,
    reasons: w.reasons,
    fixes: w.fixes,
    rebaselined: w.rebaselined,
  }));
}

/** Samples that may be plotted and used in calculations. */
export function plottableSamples(screened: readonly ScreenedSample[]): BodySample[] {
  return screened.filter((s) => s.status === "ok").map((s) => s.sample);
}

/** Apply a fix chosen by the user. Returns null for discard. */
export function applyBodyFix(sample: BodySample, fix: BodyFix): BodySample | null {
  if (fix.kind === "discard" || fix.value === undefined) return null;
  return { ...sample, value: fix.value };
}
