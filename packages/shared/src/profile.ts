import { z } from "zod";

import { type ActivityLevel, type Sex } from "./body";

/**
 * Body profile model. Metric storage (kg, cm); display units are a presentation concern.
 * Safety rule (CLAUDE.md): no weight-loss goal for users under 18.
 */

export const MIN_AGE_YEARS = 13;
export const MAX_AGE_YEARS = 120;
export const ADULT_AGE_YEARS = 18;

export const sexSchema = z.enum(["male", "female"] satisfies [Sex, Sex]);

export const activityLevelSchema = z.enum([
  "sedentary",
  "light",
  "moderate",
  "active",
  "very_active",
] satisfies [ActivityLevel, ActivityLevel, ActivityLevel, ActivityLevel, ActivityLevel]);

export const goalSchema = z.enum(["lose_weight", "maintain", "gain_muscle", "improve_health"]);
export type Goal = z.infer<typeof goalSchema>;

/** Whole years between an ISO date (YYYY-MM-DD) and `today`, using UTC calendar dates. */
export function ageInYears(birthDate: string, today: Date): number {
  const [y, m, d] = birthDate.split("-").map(Number) as [number, number, number];
  let age = today.getUTCFullYear() - y;
  const beforeBirthday =
    today.getUTCMonth() + 1 < m || (today.getUTCMonth() + 1 === m && today.getUTCDate() < d);
  if (beforeBirthday) age -= 1;
  return age;
}

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((s) => {
  const dt = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(dt.getTime()) && dt.toISOString().slice(0, 10) === s;
}, "Invalid calendar date");

const profileFields = z.object({
  birthDate: isoDate,
  sex: sexSchema,
  heightCm: z.number().min(50).max(272),
  weightKg: z.number().min(20).max(500),
  activityLevel: activityLevelSchema,
  goal: goalSchema,
});

/** Build a validator relative to a given "today" so tests and callers control the clock. */
export function createProfileSchema(today: Date) {
  return profileFields.superRefine((p, ctx) => {
    const age = ageInYears(p.birthDate, today);
    if (age < 0 || age > MAX_AGE_YEARS) {
      ctx.addIssue({ code: "custom", path: ["birthDate"], message: "age_out_of_range" });
    } else if (age < MIN_AGE_YEARS) {
      ctx.addIssue({ code: "custom", path: ["birthDate"], message: "below_minimum_age" });
    } else if (age < ADULT_AGE_YEARS && p.goal === "lose_weight") {
      ctx.addIssue({ code: "custom", path: ["goal"], message: "weight_loss_not_allowed_for_minors" });
    }
  });
}

export type BodyProfile = z.infer<typeof profileFields>;
