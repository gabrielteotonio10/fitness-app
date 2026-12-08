# Needs Human

Things only the owner can provide. The autonomous team never waits for these: it builds behind
feature flags, mocks or local services and lists the item here. The owner ticks items when done
and puts secrets only in untracked `.env` files or GitHub Actions secrets.

| Status | Item | Why it is needed | Where to put it |
|---|---|---|---|
| [ ] | Supabase project (URL, anon key, service role key, access token) | Hosted database, auth and storage; CI migrations | `.env` (local) and GitHub secrets |
| [ ] | Anthropic API key | AI coach, food photo recognition, insights (server only) | `apps/api/.env` and hosting secrets |
| [ ] | Expo account + EAS access token | Cloud builds for iOS/Android, internal distribution | GitHub secret `EXPO_TOKEN` |
| [ ] | Apple Developer Program membership | Device builds, TestFlight, HealthKit, Watch, App Store | EAS credentials |
| [ ] | Google Play Console account | Android release | EAS submit config |
| [ ] | Domain name for the website | Marketing site, legal pages, email links | DNS provider |
| [ ] | Hosting for `apps/api` (e.g. Fly.io, Render, Railway) | Run the FastAPI service | Provider dashboard |
| [ ] | Sentry DSN (optional) | Crash and error reporting | `.env` |
| [ ] | USDA FoodData Central API key (free) | Food database import | `apps/api/.env` |
| [ ] | Install GitHub CLI (`winget install GitHub.cli`) and run `gh auth login` | Read CI runs and logs, open PRs | Local machine |
| [ ] | Install Docker Desktop and keep it running | Local Supabase, pgTAP tests | Local machine |
| [ ] | Approve project MCP servers (context7, playwright) when Claude Code asks; ensure `npx` works | Current library docs and browser checks | Claude Code prompt |
| [ ] | Formal trademark search for "Kinelo" (USPTO, EUIPO, INPI) or choose another name | ADR-0001 is a working name only | Tell the team in OWNER_NOTES.md |
| [ ] | Written permission/confirmation from NEPA/UNICAMP for using TACO inside the app (taco@unicamp.br) | TACO has no open licence | Reply summary in OWNER_NOTES.md |

- (cycle 63) EAS: Expo account, `eas init` project id, Apple Developer and Google Play accounts, signing credentials. Trademark check of "Kinelo".

## Cycle 78: food table permissions (low urgency)
- Email NEPA/Unicamp (taco@unicamp.br) asking to confirm TACO 4th ed. reuse with citation in a free app; keep the reply in docs/. Needed before L-130. Same for ICBF (TCAC) and INTA (Chile) if those locales are pursued.

## Cycle 87: Apple Foundation Models server access (low urgency)
- Once the Apple Developer account exists, apply for the Foundation Models Private Cloud Compute server model (free, no API key; apps under 2M first-time downloads must apply). Needed for PC-101 tier 2; until then the app uses on-device models and Claude via apps/api.

## Cycle 98: packaged foods in production (when apps/api is hosted)
- Set `EXPO_PUBLIC_API_URL` for the app builds and `OFF_USER_AGENT` with a real contact (Open Food Facts asks for "AppName/Version (contact)"). Without the API URL the app still works with the bundled generic foods and says packaged search is not configured.

