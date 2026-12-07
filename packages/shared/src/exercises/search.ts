import type { Equipment, ExerciseSeed, Muscle } from "./schema";

/** The fields search needs; a full seed record satisfies it, so a slim index can stand in. */
export type ExerciseSummary = Pick<ExerciseSeed, "id" | "name" | "equipment" | "primaryMuscles" | "secondaryMuscles">;

/** Lowercases, strips diacritics and punctuation so "Supino Inclinado" matches "supino inclinado". */
export function normalizeText(input: string): string {
  return input
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export interface ExerciseFilters {
  /** Matches when the exercise trains the muscle as primary or secondary. */
  muscle?: Muscle;
  equipment?: Equipment;
}

export interface ExerciseIndexEntry<T extends ExerciseSummary = ExerciseSummary> {
  exercise: T;
  name: string;
  tokens: string[];
}

export type ExerciseIndex<T extends ExerciseSummary = ExerciseSummary> = readonly ExerciseIndexEntry<T>[];

/** Precomputes normalized names once so each keystroke only scans the index. */
export function buildExerciseIndex<T extends ExerciseSummary>(exercises: readonly T[]): ExerciseIndex<T> {
  return exercises.map((exercise) => {
    const name = normalizeText(exercise.name);
    return { exercise, name, tokens: name.split(" ").filter(Boolean) };
  });
}

// One shared collator: `localeCompare` with a locale argument builds a collator per call.
const NAME_COLLATOR = new Intl.Collator("en");

function scoreEntry(entry: ExerciseIndexEntry<ExerciseSummary>, query: string, queryTokens: string[]): number {
  if (entry.name === query) return 100;
  // Every query token must prefix some name token, otherwise no match.
  for (const q of queryTokens) {
    if (!entry.tokens.some((t) => t.startsWith(q))) return 0;
  }
  let score = 10;
  if (entry.name.startsWith(query)) score += 50;
  else if (entry.name.includes(query)) score += 25;
  // Shorter names are more likely what the user meant.
  score += Math.max(0, 10 - entry.tokens.length);
  return score;
}

/**
 * Searches the index by name (diacritic- and case-insensitive, token prefix matching) with
 * optional muscle/equipment filters. Results are ranked, ties broken alphabetically.
 * An empty query returns all filtered exercises alphabetically.
 */
export function searchExercises<T extends ExerciseSummary>(
  index: ExerciseIndex<T>,
  query: string,
  filters: ExerciseFilters = {},
  limit = 50,
): T[] {
  const q = normalizeText(query);
  const queryTokens = q.split(" ").filter(Boolean);
  const scored: { entry: ExerciseIndexEntry<T>; score: number }[] = [];
  for (const entry of index) {
    const e = entry.exercise;
    if (filters.equipment && e.equipment !== filters.equipment) continue;
    if (
      filters.muscle &&
      !e.primaryMuscles.includes(filters.muscle) &&
      !e.secondaryMuscles.includes(filters.muscle)
    ) {
      continue;
    }
    const score = queryTokens.length === 0 ? 1 : scoreEntry(entry, q, queryTokens);
    if (score > 0) scored.push({ entry, score });
  }
  scored.sort((a, b) => b.score - a.score || NAME_COLLATOR.compare(a.entry.name, b.entry.name));
  return scored.slice(0, Math.max(0, limit)).map((s) => s.entry.exercise);
}
