# 0002. Monorepo layout and Expo SDK 58

- Status: accepted
- Date: 2026-12-06

## Context
Verified against https://expo.dev/changelog and https://docs.expo.dev/guides/monorepos/ on 2026-12-06: latest stable is Expo SDK 58 (2026-10-15; React Native 0.88, React 19.3, expo-router 58, Reanimated 4.7 with react-native-worklets, Node 22.13+). Expo documents pnpm workspaces (isolated installs supported since SDK 54) with `apps/*` and `packages/*`, plain `expo/metro-config`, and a single react / react-native version.

## Decision
- pnpm workspaces + Turborepo; `pnpm-workspace.yaml` with `apps/*`, `packages/*`; local deps via `workspace:*`.
- Expo SDK 58, Expo Router, TypeScript with the strict API, New Architecture. Fall back to `nodeLinker: hoisted` only if a library breaks.
- Pin Node 22 LTS in `.nvmrc` / `engines`; pnpm via corepack (`packageManager` field).
- Next.js 16.x for `apps/web`, FastAPI + uv for `apps/api`, Supabase CLI pinned to 3.5.x.
- Check duplicates with `pnpm why --depth=10 react-native` in CI.

## Consequences
SDK upgrades go through the Expo upgrade skill and an ADR for majors. Reanimated 4 requires the worklets package.
