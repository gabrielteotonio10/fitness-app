import { buildExerciseIndex, parseExerciseSeed, searchExercises, type ExerciseIndex, type ExerciseSeed } from "@kinelo/shared";

let cache: { list: ExerciseSeed[]; byId: Map<string, ExerciseSeed>; index: ExerciseIndex } | null = null;

function load() {
  if (!cache) {
    // Loaded lazily on first use so the ~1 MB seed does not slow app start (see PF backlog).
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const raw: unknown = require("../../../../../packages/shared/data/exercises.seed.json");
    const list = parseExerciseSeed(raw);
    cache = { list, byId: new Map(list.map((e) => [e.id, e])), index: buildExerciseIndex(list) };
  }
  return cache;
}

export function exerciseName(id: string): string {
  return load().byId.get(id)?.name ?? id;
}

export function findExercises(query: string, limit = 30): ExerciseSeed[] {
  return searchExercises(load().index, query, {}, limit);
}
