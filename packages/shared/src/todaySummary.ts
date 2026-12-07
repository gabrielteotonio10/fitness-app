import { summarizeSession, type WorkoutSession } from "./workoutSession";

/** What the Today dashboard knows about today's training. */
export type TrainingDayStatus = "idle" | "active" | "done";

export interface TrainingDay {
  readonly status: TrainingDayStatus;
  readonly completedSets: number;
  /** Every set in the session, completed or not (the plan for today so far). */
  readonly plannedSets: number;
  readonly volumeKg: number;
  readonly durationSeconds: number;
  /** 0..1 share of planned sets completed; 1 once a workout was finished today. */
  readonly progress: number;
}

const IDLE: TrainingDay = {
  status: "idle", completedSets: 0, plannedSets: 0, volumeKg: 0, durationSeconds: 0, progress: 0,
};

/**
 * Summarises today's training for the dashboard. The running session wins over a finished one;
 * a finished session only counts when it ended on or after `dayStart` (local midnight).
 */
export function trainingDay(
  active: WorkoutSession | null,
  finished: WorkoutSession | null,
  now: number,
  dayStart: number,
): TrainingDay {
  const session = active ?? (finished && (finished.endedAt ?? 0) >= dayStart ? finished : null);
  if (!session) return IDLE;
  const s = summarizeSession(session, now);
  const plannedSets = session.exercises.reduce((n, e) => n + e.sets.length, 0);
  const done = session === finished;
  const progress = done ? 1 : plannedSets === 0 ? 0 : s.completedSets / plannedSets;
  return {
    status: done ? "done" : "active",
    completedSets: s.completedSets,
    plannedSets,
    volumeKg: s.volumeKg,
    durationSeconds: s.durationSeconds,
    progress: Math.min(1, Math.max(0, progress)),
  };
}

export type DayPeriod = "morning" | "afternoon" | "evening";

/** Greeting period from a local hour (0..23): 5-11 morning, 12-17 afternoon, otherwise evening. */
export function dayPeriod(hour: number): DayPeriod {
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 18) return "afternoon";
  return "evening";
}

/** Local midnight of the day containing `t`. */
export function startOfLocalDay(t: number): number {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}
