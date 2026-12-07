import { describe, expect, it } from "vitest";

import { parseWorkoutDraft, serializeWorkoutDraft } from "./workoutDraft";
import { addExercise, addSet, completeSet, finishSession, startSession } from "./workoutSession";

const sample = () => {
  let s = addExercise(startSession("w1", 1000), { id: "e1", exerciseId: "bench", restSeconds: 90 });
  s = addSet(s, "e1", "s1", { weightKg: 60, reps: 8 });
  return completeSet(s, "e1", "s1", 2000);
};

describe("workoutDraft", () => {
  it("round-trips an in-progress session", () => {
    const s = sample();
    expect(parseWorkoutDraft(serializeWorkoutDraft(s))).toEqual(s);
  });

  it("returns null for missing, corrupt or wrong-version data", () => {
    expect(parseWorkoutDraft(null)).toBeNull();
    expect(parseWorkoutDraft("{not json")).toBeNull();
    expect(parseWorkoutDraft(JSON.stringify({ version: 99, session: sample() }))).toBeNull();
    expect(parseWorkoutDraft(JSON.stringify({ version: 1, session: { id: "" } }))).toBeNull();
  });

  it("rejects invalid set values such as negative reps", () => {
    const bad = JSON.parse(serializeWorkoutDraft(sample())) as { session: { exercises: { sets: { reps: number }[] }[] } };
    const set = bad.session.exercises[0]?.sets[0];
    if (set) set.reps = -3;
    expect(parseWorkoutDraft(JSON.stringify(bad))).toBeNull();
  });

  it("does not resume a finished session", () => {
    expect(parseWorkoutDraft(serializeWorkoutDraft(finishSession(sample(), 5000)))).toBeNull();
  });
});
