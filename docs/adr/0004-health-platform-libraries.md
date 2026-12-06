# 0004. Health platform libraries

- Status: accepted
- Date: 2026-12-06

## Context
Verified via GitHub/npm registries on 2026-12-06: `@kingstinct/react-native-healthkit` 16.2.0 (MIT, 2026-10-12, Expo config plugin, Nitro modules); `react-native-health-connect` 5.0.0 (MIT, 2026-12-03, built-in Expo plugin); `react-native-health` last released 2024 (stale); `expo-health-connect` deprecated.

## Decision
Use `@kingstinct/react-native-healthkit` (iOS) and `react-native-health-connect` (Android) behind one typed `HealthAdapter` interface in `apps/mobile/src/features/health`. Development builds only (no Expo Go). Read permissions requested per data type, with explanations in all locales. Health Connect history/background read are separate opt-in permissions.

## Consequences
Mockable adapters give testable logic on Windows. HealthKit data is never used for advertising or sent to the AI provider without explicit consent.
