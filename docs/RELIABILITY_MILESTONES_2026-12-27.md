# Reliability milestone candidate — 2026-12-27

## Changes on the isolated work branch

- `extension/background.js`: persist an active-tab checkpoint in local extension storage so a restarted Manifest V3 service worker can recover a short, bounded portion of the active session. Recovery is capped at 90 seconds; longer gaps are deliberately not guessed as active browsing.
- `extension/background.js`: split credited intervals at local hour boundaries and local calendar-day boundaries. Daily totals, per-site totals and hourly buckets now receive the same interval slices, including when an interval crosses midnight.
- `extension/background.js`: use the configured `idleSeconds` value when setting and querying the browser idle detector, and refresh the detector after settings updates or backup imports.
- `extension/popup.js`: clear and rebuild the theme select options on every render to prevent duplicate entries after an import-triggered refresh; check runtime messaging errors when loading the recap.

## Important limits

These are implementation changes on a non-production branch. JavaScript syntax checks passed for background.js and popup.js. Deterministic helper tests passed for hour-boundary splitting, midnight splitting, the 90-second recovery cap, and backup validation (including malformed schema/date/totals/hourly data/theme). The changes have not yet passed real Chromium/Edge acceptance, accessibility review, or low-resource device testing. No release ZIP was regenerated. No Cloudflare Pages deployment, GitHub release, or merge was performed.

The public repository currently has an important source/distribution mismatch: `extension/manifest.json` reports version `0.2.0`, while the README describes a separate v11.0 downloadable package. Before treating this branch as a release candidate, reconcile the exact v11.0 source package with the GitHub source and prove provenance using file hashes.

## Required test matrix

1. Time accounting: basic hour-boundary and local-midnight split tests passed; intervals entirely within an hour, month/year rollover, and DST spring-forward/fall-back remain to be tested.
2. Worker lifecycle: suspend and restart with same active tab; restart after more than 90 seconds; restart after active tab or focus changes; browser startup with stale checkpoint.
3. Focus and idle: window blur/focus; active-to-idle and idle-to-active; non-default idle threshold; settings update while running.
4. Tabs: switch tabs; navigate same tab to a new domain; close active tab; restore tabs; pinned and audible tabs in zombie count.
5. Data integrity: backup export/import round-trip; malformed schema/date/hourly arrays; negative/non-finite totals; unsupported theme; corrupted JSON; user cancellation.
6. UI: repeated import/reload does not duplicate theme options; messaging failures are announced; keyboard navigation and accessible labels.
7. Compatibility/performance: current Chromium and Edge; low-memory profile; no unnecessary polling or remote requests.

## Acceptance rule

Do not mark the milestone verified until deterministic tests and the Chromium matrix pass, the v11 source provenance is reconciled, and the generated package manifest/hash is read back. Do not merge or deploy without explicit promotion approval.
