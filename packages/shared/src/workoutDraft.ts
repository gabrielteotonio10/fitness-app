/**
 * Crash-safe persistence format for the in-progress workout. The live session is saved after every
 * transition so a killed app resumes where the user left off ("workouts must never be lost").
 * Parsing is defensive: corrupt or unknown-version data yields null instead of throwing.
 */
import { z } from "zod";

import type { WorkoutSession } from "./workoutSession";

export const WORKOUT_DRAFT_VERSION = 1;
export const WORKOUT_DRAFT_KEY = "workout.draft";

const setSchema = z.object({
  id: z.string().min(1),
  weightKg: z.number().finite().min(0),
  reps: z.number().int().min(0),
  type: z.enum(["warmup", "working", "drop", "failure"]),
  completedAt: z.number().finite().optional(),
});

const exerciseSchema = z.object({
  id: z.string().min(1),
  exerciseId: z.string().min(1),
  restSeconds: z.number().int().min(0),
  sets: z.array(setSchema),
});

/** Shape of a stored session; shared with the finished-workout history (workoutHistory.ts). */
export const workoutSessionSchema = z.object({
  id: z.string().min(1),
  startedAt: z.number().finite(),
  endedAt: z.number().finite().optional(),
  exercises: z.array(exerciseSchema),
});

const draftSchema = z.object({ version: z.literal(WORKOUT_DRAFT_VERSION), session: workoutSessionSchema });

export function serializeWorkoutDraft(session: WorkoutSession): string {
  return JSON.stringify({ version: WORKOUT_DRAFT_VERSION, session });
}

/** Returns the saved session, or null when nothing usable is stored or the session already finished. */
export function parseWorkoutDraft(raw: string | null): WorkoutSession | null {
  if (raw === null) return null;
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return null;
  }
  const parsed = draftSchema.safeParse(json);
  if (!parsed.success) return null;
  const session = parsed.data.session;
  if (session.endedAt !== undefined) return null;
  // The cast only bridges zod's `?: T | undefined` with our exactOptionalPropertyTypes model;
  // JSON.parse never produces explicit undefined values, so the shapes are identical at runtime.
  return session as WorkoutSession;
}
