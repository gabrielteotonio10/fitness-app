# 0003. Offline-first data layer: expo-sqlite + outbox behind a sync interface

- Status: accepted (revisit in the P2 "sync engine review" item)
- Date: 2026-12-06

## Context
Options checked 2026-12-06: PowerSync (`@powersync/react-native` 2.4.x, Apache-2.0; needs op-sqlite native module, extra replication service; cloud free tier 2 GB / 50 clients and deactivates on inactivity, Pro from $49/mo, self-host Open Edition free), Legend-State (stable v2 only, no real conflict handling), WatermelonDB 0.28 (requires hand-written sync backend), and first-party `expo-sqlite` 58 with a custom outbox.

## Decision
Use `expo-sqlite` as the local database and a custom, tested sync engine:
- Every user-owned table has `id uuid` (client-generated), `updated_at`, `deleted_at`, `device_id`, and a `version`.
- Writes go to SQLite and an `outbox` table in one transaction; a background pusher sends batches to Supabase via idempotent upserts (RPC) and a puller fetches rows changed since a per-table cursor.
- Conflicts: append-only logs (workout sets, diary entries, weights) never conflict; mutable rows use last-writer-wins per field with server timestamps; a workout in progress is owned by one device.
- The engine sits behind a `SyncEngine` interface in `packages/shared` so PowerSync (self-hosted) can replace it if scale or complexity demands.

## Consequences
No third-party service or cost for a free app; we own conflict tests (property tests with simulated offline devices). More code to write than adopting PowerSync, accepted because data is mostly append-only.

## Amendment (cycle 88, security audit): row ownership and boundary limits

- Sync rows never carry their owner. The server derives `user_id` from the session
  (`auth.uid()` as the column default) and RLS `WITH CHECK (user_id = (select auth.uid()))`
  rejects anything else; a `user_id` inside the client `data` payload is ignored, never trusted.
- Synced table names are a fixed allow-list on the server. The shared boundary schema
  (`packages/shared/src/sync/schema.ts`) already rejects non-identifier names, ids over 128
  characters and rows whose JSON exceeds 64 KB; the server repeats those checks.
