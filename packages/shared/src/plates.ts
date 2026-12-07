/**
 * Plate and warm-up calculators. Pure functions, metric (kg) internally; callers convert for
 * display. Works offline with the user's own plate inventory.
 *
 * Plate loading is a greedy fit from the heaviest plate down. For plate sets where each plate is
 * a multiple of the next smaller one this is optimal; for unusual inventories the result is the
 * closest loadable weight at or below the target, never above it.
 */

export interface PlateInventory {
  /** Weight of the empty bar, kg. */
  readonly barKg: number;
  /** Available plate weights in kg with pairs available (one pair = one plate per side). */
  readonly plates: readonly { readonly weightKg: number; readonly pairs: number }[];
}

export interface PlateLoad {
  readonly targetKg: number;
  /** Plates for ONE side, heaviest first. */
  readonly perSide: readonly number[];
  readonly loadedKg: number;
  /** targetKg - loadedKg, 0 when the target is exactly loadable. */
  readonly remainderKg: number;
}

export const DEFAULT_KG_PLATES: PlateInventory = {
  barKg: 20,
  plates: [
    { weightKg: 25, pairs: 4 },
    { weightKg: 20, pairs: 4 },
    { weightKg: 15, pairs: 2 },
    { weightKg: 10, pairs: 2 },
    { weightKg: 5, pairs: 2 },
    { weightKg: 2.5, pairs: 2 },
    { weightKg: 1.25, pairs: 2 },
  ],
};

const EPS = 1e-9;

function validateInventory(inv: PlateInventory): void {
  if (!Number.isFinite(inv.barKg) || inv.barKg < 0) throw new RangeError("bar weight must be >= 0");
  for (const p of inv.plates) {
    if (!Number.isFinite(p.weightKg) || p.weightKg <= 0) throw new RangeError("plate weight must be > 0");
    if (!Number.isInteger(p.pairs) || p.pairs < 0) throw new RangeError("pairs must be an integer >= 0");
  }
}

export function calculatePlates(targetKg: number, inv: PlateInventory = DEFAULT_KG_PLATES): PlateLoad {
  if (!Number.isFinite(targetKg) || targetKg < 0) throw new RangeError("target must be >= 0");
  validateInventory(inv);
  if (targetKg <= inv.barKg + EPS) {
    return { targetKg, perSide: [], loadedKg: inv.barKg, remainderKg: Math.max(0, targetKg - inv.barKg) };
  }
  let left = (targetKg - inv.barKg) / 2;
  const perSide: number[] = [];
  const sorted = [...inv.plates].sort((a, b) => b.weightKg - a.weightKg);
  for (const plate of sorted) {
    let used = 0;
    while (used < plate.pairs && left + EPS >= plate.weightKg) {
      perSide.push(plate.weightKg);
      left -= plate.weightKg;
      used += 1;
    }
  }
  const side = perSide.reduce((a, b) => a + b, 0);
  const loadedKg = round(inv.barKg + side * 2);
  return { targetKg, perSide, loadedKg, remainderKg: round(Math.max(0, targetKg - loadedKg)) };
}

/** Round a weight to the nearest multiple of `stepKg` (ties round up). */
export function roundToStep(weightKg: number, stepKg: number): number {
  if (!Number.isFinite(stepKg) || stepKg <= 0) throw new RangeError("step must be > 0");
  return round(Math.round(weightKg / stepKg + EPS) * stepKg);
}

export interface WarmupStep {
  readonly weightKg: number;
  readonly reps: number;
}

export interface WarmupOptions {
  readonly barKg?: number;
  readonly stepKg?: number;
}

/** Percent of working weight and reps for each ramp-up set (common coaching convention). */
const RAMP: readonly { readonly pct: number; readonly reps: number }[] = [
  { pct: 0.4, reps: 5 },
  { pct: 0.6, reps: 3 },
  { pct: 0.8, reps: 2 },
];

/**
 * Warm-up ramp towards a working weight: the empty bar for 10 reps (when the working weight is
 * well above it), then 40/60/80 percent. Weights are rounded to `stepKg`, never reach the
 * working weight, and duplicates or sets at or below the bar are dropped.
 */
export function warmupSets(workingKg: number, opts: WarmupOptions = {}): WarmupStep[] {
  const barKg = opts.barKg ?? 20;
  const stepKg = opts.stepKg ?? 2.5;
  if (!Number.isFinite(workingKg) || workingKg < 0) throw new RangeError("working weight must be >= 0");
  if (barKg < 0) throw new RangeError("bar weight must be >= 0");
  const out: WarmupStep[] = [];
  const push = (weightKg: number, reps: number): void => {
    const last = out[out.length - 1];
    if (weightKg >= workingKg - EPS) return;
    if (last && weightKg <= last.weightKg + EPS) return;
    out.push({ weightKg, reps });
  };
  if (workingKg >= barKg * 1.5 && barKg > 0) push(barKg, 10);
  for (const r of RAMP) {
    const w = roundToStep(workingKg * r.pct, stepKg);
    if (w > barKg + EPS || barKg === 0) push(w, r.reps);
  }
  return out;
}

function round(n: number): number {
  return Math.round(n * 1e6) / 1e6;
}
