import { z } from "zod";
import type { SyncRow } from "./types";

const isoUtc = z.string().refine((v) => !Number.isNaN(Date.parse(v)), "invalid ISO timestamp");

/** Postgres-style identifier: lowercase snake_case, at most 63 bytes. */
export const SYNC_TABLE_NAME = /^[a-z][a-z0-9_]{0,62}$/;

/** Upper bound for one row's serialised `data` (bytes of JSON). Larger rows are rejected. */
export const MAX_SYNC_ROW_BYTES = 64 * 1024;

function jsonSize(value: unknown): number {
  try {
    return new TextEncoder().encode(JSON.stringify(value)).length;
  } catch {
    // Cyclic or BigInt values cannot be synced at all.
    return Number.POSITIVE_INFINITY;
  }
}

/**
 * Boundary schema for rows arriving from the server or storage (QA-103). The row carries no owner:
 * the server derives ownership from the session (auth.uid()), never from `data` (ADR-0003
 * amendment, audit cycle 88).
 */
export const syncRowSchema = z.object({
  table: z.string().regex(SYNC_TABLE_NAME),
  id: z.string().min(1).max(128),
  data: z
    .record(z.string(), z.unknown())
    .refine((d) => jsonSize(d) <= MAX_SYNC_ROW_BYTES, "row data too large"),
  updatedAt: isoUtc,
  deletedAt: isoUtc.nullable(),
  deviceId: z.string().min(1).max(128),
});

/** Returns the row when valid, otherwise null so callers can skip and report it. */
export function parseSyncRow(input: unknown): SyncRow | null {
  const r = syncRowSchema.safeParse(input);
  return r.success ? (r.data as SyncRow) : null;
}
