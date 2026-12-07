import { z } from "zod";

/** Canonical muscle keys. Labels are translated per locale in the database/i18n, never here. */
export const MUSCLES = [
  "abdominals",
  "abductors",
  "adductors",
  "biceps",
  "calves",
  "chest",
  "forearms",
  "glutes",
  "hamstrings",
  "lats",
  "lower_back",
  "middle_back",
  "neck",
  "quadriceps",
  "shoulders",
  "traps",
  "triceps",
] as const;
export type Muscle = (typeof MUSCLES)[number];

export const EQUIPMENT = [
  "bodyweight",
  "machine",
  "dumbbell",
  "barbell",
  "cable",
  "kettlebell",
  "bands",
  "ez_bar",
  "foam_roller",
  "exercise_ball",
  "medicine_ball",
  "other",
] as const;
export type Equipment = (typeof EQUIPMENT)[number];

export const EXERCISE_CATEGORIES = [
  "strength",
  "stretching",
  "plyometrics",
  "strongman",
  "powerlifting",
  "cardio",
  "olympic_weightlifting",
] as const;
export const EXERCISE_LEVELS = ["beginner", "intermediate", "expert"] as const;
export const EXERCISE_MECHANICS = ["compound", "isolation"] as const;
export const EXERCISE_FORCES = ["push", "pull", "static"] as const;

/** Where a record came from and under which licence we may redistribute it (ADR-0005). */
export const exerciseSourceSchema = z.object({
  dataset: z.string().min(1),
  url: z.url(),
  licence: z.string().min(1),
  originalId: z.string().min(1),
  retrievedAt: z.iso.date(),
  /** Attribution line to show on the Credits screen when the licence requires it. */
  attribution: z.string().min(1).optional(),
});
export type ExerciseSource = z.infer<typeof exerciseSourceSchema>;

export const exerciseSeedSchema = z.object({
  /** Stable slug used as the seed key; the database assigns uuids on import. */
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().min(1),
  category: z.enum(EXERCISE_CATEGORIES),
  level: z.enum(EXERCISE_LEVELS).nullable(),
  mechanic: z.enum(EXERCISE_MECHANICS).nullable(),
  force: z.enum(EXERCISE_FORCES).nullable(),
  /** null means the source did not say; we never guess. */
  equipment: z.enum(EQUIPMENT).nullable(),
  primaryMuscles: z.array(z.enum(MUSCLES)).min(1),
  secondaryMuscles: z.array(z.enum(MUSCLES)),
  instructions: z.array(z.string().min(1)),
  source: exerciseSourceSchema,
});
export type ExerciseSeed = z.infer<typeof exerciseSeedSchema>;

export const exerciseSeedFileSchema = z.array(exerciseSeedSchema).superRefine((rows, ctx) => {
  const seen = new Set<string>();
  rows.forEach((row, index) => {
    if (seen.has(row.id)) {
      ctx.addIssue({ code: "custom", message: `duplicate id ${row.id}`, path: [index, "id"] });
    }
    seen.add(row.id);
  });
});

/** Parses a seed file; throws a ZodError (including missing licence) so CI fails. */
export function parseExerciseSeed(input: unknown): ExerciseSeed[] {
  return exerciseSeedFileSchema.parse(input);
}
