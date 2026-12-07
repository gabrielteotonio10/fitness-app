import type { MergePolicy, SyncRow } from "./types";

/**
 * Decides which version of a row survives.
 * - append-only: the existing row always wins (rows are immutable once written).
 * - last-writer-wins: later `updatedAt` wins; equal timestamps break on `deviceId`
 *   so every replica picks the same winner regardless of arrival order.
 */
export function mergeRow(
  policy: MergePolicy,
  existing: SyncRow | undefined,
  incoming: SyncRow,
): SyncRow {
  if (!existing) return incoming;
  if (policy === "append-only") return existing;
  const a = Date.parse(existing.updatedAt);
  const b = Date.parse(incoming.updatedAt);
  if (a !== b) return b > a ? incoming : existing;
  return incoming.deviceId > existing.deviceId ? incoming : existing;
}
