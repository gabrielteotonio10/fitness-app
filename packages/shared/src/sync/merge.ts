import type { MergePolicy, SyncRow } from "./types";

/** How far ahead of the server clock a writer timestamp may be before it is clamped (5 min). */
export const MAX_CLOCK_SKEW_MS = 5 * 60 * 1000;

/** Milliseconds for a timestamp; unparseable values become -Infinity so they always lose. */
function toMs(value: string): number {
  const ms = Date.parse(value);
  return Number.isNaN(ms) ? Number.NEGATIVE_INFINITY : ms;
}

/**
 * Clamps a writer timestamp so a device with a far-future clock cannot win forever (ADR-0008).
 * Future values are pulled back to `nowMs + maxSkewMs`; unparseable values become `nowMs`.
 */
export function clampUpdatedAt(
  updatedAt: string,
  nowMs: number,
  maxSkewMs: number = MAX_CLOCK_SKEW_MS,
): string {
  const ms = Date.parse(updatedAt);
  if (Number.isNaN(ms)) return new Date(nowMs).toISOString();
  const ceiling = nowMs + maxSkewMs;
  return ms > ceiling ? new Date(ceiling).toISOString() : updatedAt;
}

/** Applies {@link clampUpdatedAt} to a row; `deletedAt` is clamped too so tombstones stay consistent. */
export function clampRow(row: SyncRow, nowMs: number, maxSkewMs?: number): SyncRow {
  const updatedAt = clampUpdatedAt(row.updatedAt, nowMs, maxSkewMs);
  if (updatedAt === row.updatedAt) return row;
  return { ...row, updatedAt, deletedAt: row.deletedAt === null ? null : updatedAt };
}

/**
 * Decides which version of a row survives.
 * - append-only: the existing row always wins (rows are immutable once written).
 * - last-writer-wins: later `updatedAt` wins; equal timestamps break on `deviceId`
 *   so every replica picks the same winner regardless of arrival order. When both versions
 *   come from the same device and differ only by clamping, the incoming (canonical) one wins.
 *   `ceilingMs` caps both timestamps (skew protection, see ADR-0008).
 */
export function mergeRow(
  policy: MergePolicy,
  existing: SyncRow | undefined,
  incoming: SyncRow,
  ceilingMs: number = Number.POSITIVE_INFINITY,
): SyncRow {
  if (!existing) return incoming;
  if (policy === "append-only") return existing;
  const a = Math.min(toMs(existing.updatedAt), ceilingMs);
  const b = Math.min(toMs(incoming.updatedAt), ceilingMs);
  if (a !== b) return b > a ? incoming : existing;
  if (incoming.deviceId === existing.deviceId) return incoming;
  return incoming.deviceId > existing.deviceId ? incoming : existing;
}
