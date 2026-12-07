import type { Equipment } from "./schema";
import type { ExerciseSummary } from "./search";

export interface AlternativeOptions {
  /** Maximum number of alternatives returned. Default 8. */
  limit?: number;
  /**
   * Only suggest exercises the user can do with this equipment (for example "the rack is busy,
   * show me dumbbell options"). Exercises whose equipment is unknown (null) are kept, because the
   * source did not say and we never guess. Omit to allow any equipment.
   */
  equipment?: readonly Equipment[];
}

const NAME_COLLATOR = new Intl.Collator("en");

function overlap<T>(a: readonly T[], b: readonly T[]): number {
  let n = 0;
  for (const x of a) if (b.includes(x)) n++;
  return n;
}

/**
 * Scores how well `candidate` substitutes for `target`. Returns 0 when it is not an alternative.
 *
 * A candidate must train at least one of the target's primary muscles. The score is the Jaccard
 * similarity of the primary muscle sets (x100), plus 10 per shared secondary muscle, minus 5 per
 * primary muscle the candidate adds that the target does not train (so a squat is not the top
 * alternative for a leg extension). Heuristic, documented here so it stays explainable in the UI.
 */
export function alternativeScore(target: ExerciseSummary, candidate: ExerciseSummary): number {
  if (candidate.id === target.id) return 0;
  const shared = overlap(target.primaryMuscles, candidate.primaryMuscles);
  if (shared === 0) return 0;
  const union = new Set([...target.primaryMuscles, ...candidate.primaryMuscles]).size;
  const extra = candidate.primaryMuscles.length - shared;
  const score =
    (shared / union) * 100 + overlap(target.secondaryMuscles, candidate.secondaryMuscles) * 10 - extra * 5;
  // Any exercise sharing a primary muscle stays a (weak) alternative.
  return Math.max(score, 1);
}

/**
 * Ranks exercises that can replace `target` (same primary muscles first), best first, ties broken
 * alphabetically. Pure: works on the slim index or full records.
 */
export function findAlternatives<T extends ExerciseSummary>(
  target: ExerciseSummary,
  exercises: readonly T[],
  options: AlternativeOptions = {},
): T[] {
  const limit = options.limit ?? 8;
  if (limit <= 0) return [];
  const allowed = options.equipment;
  const scored: { item: T; score: number }[] = [];
  for (const item of exercises) {
    if (allowed && item.equipment !== null && !allowed.includes(item.equipment)) continue;
    const score = alternativeScore(target, item);
    if (score > 0) scored.push({ item, score });
  }
  scored.sort((a, b) => b.score - a.score || NAME_COLLATOR.compare(a.item.name, b.item.name));
  return scored.slice(0, limit).map((s) => s.item);
}
