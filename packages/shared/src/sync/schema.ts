import { z } from "zod";
import type { SyncRow } from "./types";

const isoUtc = z.string().refine((v) => !Number.isNaN(Date.parse(v)), "invalid ISO timestamp");

/** Boundary schema for rows arriving from the server or storage (QA-103). */
export const syncRowSchema = z.object({
  table: z.string().min(1),
  id: z.string().min(1),
  data: z.record(z.string(), z.unknown()),
  updatedAt: isoUtc,
  deletedAt: isoUtc.nullable(),
  deviceId: z.string().min(1),
});

/** Returns the row when valid, otherwise null so callers can skip and report it. */
export function parseSyncRow(input: unknown): SyncRow | null {
  const r = syncRowSchema.safeParse(input);
  return r.success ? (r.data as SyncRow) : null;
}
