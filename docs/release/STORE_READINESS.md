# Store readiness (audit area 10, cycle 63)

## Done
- `apps/mobile/eas.json`: development / preview / production profiles, remote app version source.
- `app.json`: bundle ids, `ITSAppUsesNonExemptEncryption=false`, iOS privacy manifest (no tracking,
  no collected data yet), Android `versionCode`, `runtimeVersion` policy, `allowBackup=false`.
- `store/metadata/{en,pt-BR,es}.json`: listing text; `scripts/store-metadata.test.mjs` enforces
  App Store and Google Play length limits. `es` maps to es-MX (App Store) and es-419 (Play), per L-112.

## Blocked on the owner (see NEEDS_HUMAN)
- Expo and Apple developer accounts, Google Play account, signing credentials, EAS project id.
- Formal trademark check of "Kinelo" (L-005).

## Remaining gaps (backlog)
- App icon, adaptive icon, splash and screenshots (no `assets/` yet).
- Privacy label and Data safety form: fill in once health, nutrition and AI features exist, matching
  actual behaviour (SEC-006, P-101). The manifest must be updated when SDKs that collect data land.
- Privacy policy and terms URL (needs `apps/web`), support URL, age rating questionnaire (min age 13+, no weight-loss goals under 18).
- Health permission usage strings (HealthKit, Health Connect) when those modules are added.
- fr, de, it listing text when those locales ship.
