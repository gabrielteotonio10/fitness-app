import type { ExerciseSeed } from "./schema";

export interface ExerciseCredit {
  dataset: string;
  url: string;
  licence: string;
  attribution: string | null;
  /** How many exercises come from this dataset and licence. */
  count: number;
}

/** Groups records by dataset and licence for the Credits screen (ADR-0005). Sorted by dataset. */
export function collectExerciseCredits(exercises: readonly ExerciseSeed[]): ExerciseCredit[] {
  const map = new Map<string, ExerciseCredit>();
  for (const { source } of exercises) {
    const key = `${source.dataset}\u0000${source.licence}`;
    const existing = map.get(key);
    if (existing) existing.count += 1;
    else {
      map.set(key, {
        dataset: source.dataset,
        url: source.url,
        licence: source.licence,
        attribution: source.attribution ?? null,
        count: 1,
      });
    }
  }
  return [...map.values()].sort(
    (a, b) => a.dataset.localeCompare(b.dataset, "en") || a.licence.localeCompare(b.licence, "en"),
  );
}
