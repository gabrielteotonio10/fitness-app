# 0007. Apple Watch and widgets via @bacons/apple-targets

- Status: accepted (evaluate expo-widgets for widgets)
- Date: 2026-12-06

## Context
`@bacons/apple-targets` 5.0.0 supports `watch`, `watch-widget`, `widget`, `clip`, `intent` targets (Expo SDK 53+, Xcode 16). SDK 58 also ships first-party `expo-widgets`. watchOS has no React Native runtime.

## Decision
Watch app is native SwiftUI in `apps/mobile/targets/watch`, using a HealthKit workout session and WatchConnectivity to the phone. Widgets and the rest-timer Live Activity start with apple-targets; compare with `expo-widgets` in the Phase 5 spike and record the result here. Swift code is compiled only by the macOS CI job (path-filtered, unsigned simulator build).

## Consequences
Windows development cannot compile Swift; keep Swift small, covered by logic tests in shared code, and check CI results each cycle once `gh` is available.
